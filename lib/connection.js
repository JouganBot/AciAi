const {
  default: makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const chalk = require('chalk');
const fs = require('fs-extra');
const path = require('path');
const config = require('../config');
const { usePairingCode } = require('../pairing');
const { setupLogger, logActivity } = require('./logger');

// Simple in-memory message cache
const messageCache = new Map();

/**
 * Save message to cache
 */
function saveMessageToCache(jid, msgId, message) {
  const key = `${jid}_${msgId}`;
  messageCache.set(key, message);
  
  if (messageCache.size > 100) {
    const firstKey = messageCache.keys().next().value;
    messageCache.delete(firstKey);
  }
}

/**
 * Get message from cache
 */
function getMessageFromCache(jid, msgId) {
  const key = `${jid}_${msgId}`;
  return messageCache.get(key);
}

/**
 * Inisialisasi koneksi WhatsApp
 */
async function connectToWhatsApp() {
  // Pastikan folder session ada
  await fs.ensureDir(config.session.folder);
  await fs.ensureDir(config.session.authFolder);

  const { state, saveCreds } = await useMultiFileAuthState(config.session.authFolder);
  const { version } = await fetchLatestBaileysVersion();

  console.log(chalk.cyan(`\n🔗 Menggunakan WA v${version.join('.')}`));

  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: ['AciAi Bot', 'Chrome', '121.0.0'],
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
    },
    generateHighQualityLinkPreview: true,
    syncFullHistory: false,
    markOnlineOnConnect: true,
    defaultQueryTimeoutMs: undefined,
    getMessage: async (key) => {
      const cached = getMessageFromCache(key.remoteJid, key.id);
      if (cached) return cached;
      return { conversation: '' };
    }
  });

  // Setup logger
  setupLogger(sock);

  // Cache incoming messages
  sock.ev.on('messages.upsert', ({ messages }) => {
    messages.forEach(msg => {
      if (msg.message) {
        saveMessageToCache(msg.key.remoteJid, msg.key.id, msg.message);
      }
    });
  });

  // Variable untuk tracking pairing
  let pairingInProgress = false;

  // Handle pairing code saat belum terautentikasi
  if (!state.creds.registered) {
    console.log(chalk.yellow('\n⚠️  Device belum terdaftar, memulai proses pairing...\n'));
    
    // Set flag
    pairingInProgress = true;
    
    // Tunggu socket ready
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Listen untuk connection update selama pairing
    const pairingListener = async (update) => {
      const { connection, lastDisconnect, isNewLogin } = update;
      
      if (connection === 'open' && pairingInProgress) {
        console.log(chalk.green('\n✅ Pairing berhasil! Device terhubung!'));
        pairingInProgress = false;
      }
    };
    
    sock.ev.on('connection.update', pairingListener);
    
    try {
      // Request pairing code dengan retry
      let attempts = 0;
      let maxAttempts = 3;
      let success = false;
      
      while (attempts < maxAttempts && !success) {
        try {
          console.log(chalk.cyan(`\n[Attempt ${attempts + 1}/${maxAttempts}] Meminta pairing code...\n`));
          await usePairingCode(sock);
          success = true;
        } catch (error) {
          attempts++;
          
          if (attempts < maxAttempts) {
            console.log(chalk.yellow(`\n⚠️  Gagal, mencoba lagi dalam 5 detik...\n`));
            await new Promise(resolve => setTimeout(resolve, 5000));
          } else {
            throw error;
          }
        }
      }
      
      if (!success) {
        throw new Error('Gagal request pairing code setelah 3 percobaan');
      }
      
      // Tunggu pairing selesai (max 2 menit)
      console.log(chalk.cyan('\n⏳ Menunggu Anda memasukkan kode di WhatsApp...'));
      console.log(chalk.gray('   (Timeout: 2 menit)\n'));
      
      const waitForPairing = new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Timeout menunggu pairing (2 menit)'));
        }, 120000); // 2 menit
        
        const checkPairing = (update) => {
          if (update.connection === 'open') {
            clearTimeout(timeout);
            sock.ev.off('connection.update', checkPairing);
            resolve(true);
          }
        };
        
        sock.ev.on('connection.update', checkPairing);
      });
      
      await waitForPairing;
      
    } catch (error) {
      console.error(chalk.red('\n❌ Proses pairing gagal!'));
      console.error(chalk.red('Error:', error.message));
      
      console.log(chalk.yellow('\n📝 Troubleshooting:'));
      console.log(chalk.white('   1. Pastikan WhatsApp sudah versi terbaru'));
      console.log(chalk.white('   2. Pastikan nomor yang diinput benar'));
      console.log(chalk.white('   3. Coba logout dari semua WhatsApp Web/Desktop'));
      console.log(chalk.white('   4. Restart WhatsApp di HP'));
      console.log(chalk.white('   5. Hapus session dan coba lagi: rm -rf session/ && npm start'));
      console.log(chalk.white('   6. Cek panduan lengkap di: PAIRING-GUIDE.md\n'));
      
      process.exit(1);
    }
  }

  // Handle connection updates
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr, isNewLogin } = update;

    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      
      console.log(chalk.red('\n❌ Koneksi terputus'));
      
      if (lastDisconnect?.error) {
        console.log(chalk.gray('Reason:', lastDisconnect.error.message || 'Unknown'));
      }
      
      if (shouldReconnect) {
        console.log(chalk.yellow('🔄 Mencoba reconnect dalam 3 detik...'));
        setTimeout(() => connectToWhatsApp(), 3000);
      } else {
        console.log(chalk.red('⚠️  Logged out dari WhatsApp'));
        console.log(chalk.yellow('💡 Hapus session dan restart: rm -rf session/ && npm start\n'));
        process.exit(0);
      }
    } else if (connection === 'open') {
      console.log(chalk.green('\n✅ Koneksi berhasil!'));
      console.log(chalk.cyan(`📱 Bot Number: ${sock.user.id.split(':')[0]}`));
      console.log(chalk.cyan(`👤 Bot Name: ${sock.user.name || config.botName}`));
      
      if (isNewLogin) {
        console.log(chalk.green('🎉 Login baru berhasil!'));
      }
      
      // Kirim notifikasi ke owner
      await sendStartupNotification(sock);
      
      // Log activity
      logActivity('BOT_STARTED', {
        botNumber: sock.user.id,
        timestamp: new Date().toISOString()
      });
    } else if (connection === 'connecting') {
      console.log(chalk.yellow('🔄 Menghubungkan ke WhatsApp...'));
    }
  });

  // Handle credentials update
  sock.ev.on('creds.update', saveCreds);

  // Handle messages
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    
    const msg = messages[0];
    if (!msg.message) return;
    
    // Log pesan masuk
    const from = msg.key.remoteJid;
    const isGroup = from.endsWith('@g.us');
    const sender = msg.key.participant || msg.key.remoteJid;
    const pushName = msg.pushName || 'Unknown';
    
    const messageType = Object.keys(msg.message)[0];
    const messageContent = msg.message.conversation || 
                          msg.message.extendedTextMessage?.text || 
                          `[${messageType}]`;
    
    console.log(chalk.blue('\n📨 PESAN MASUK'));
    console.log(chalk.gray('═'.repeat(50)));
    console.log(chalk.white(`👤 Dari: ${pushName}`));
    console.log(chalk.white(`📱 Nomor: ${sender.split('@')[0]}`));
    console.log(chalk.white(`📍 ${isGroup ? 'Grup' : 'Private'}: ${from.split('@')[0]}`));
    console.log(chalk.white(`💬 Pesan: ${messageContent.substring(0, 50)}${messageContent.length > 50 ? '...' : ''}`));
    console.log(chalk.gray('═'.repeat(50)));
    
    // Log activity
    logActivity('MESSAGE_RECEIVED', {
      from: sender,
      isGroup,
      messageType,
      timestamp: new Date().toISOString()
    });
  });

  // Handle group updates
  sock.ev.on('group-participants.update', async ({ id, participants, action }) => {
    console.log(chalk.magenta(`\n👥 Group Update: ${action}`));
    console.log(chalk.gray(`Grup: ${id}`));
    console.log(chalk.gray(`Participants: ${participants.join(', ')}`));
  });

  return sock;
}

/**
 * Kirim notifikasi startup ke owner
 */
async function sendStartupNotification(sock) {
  try {
    const ownerJid = `${config.ownerNumber}@s.whatsapp.net`;
    const message = {
      text: `${config.messages.botStarted}\n\n` +
            `📱 Bot: ${config.botName}\n` +
            `⏰ Waktu: ${new Date().toLocaleString('id-ID', { timeZone: config.timezone })}\n` +
            `✅ Status: Online\n\n` +
            `_Bot siap menerima perintah_`
    };
    
    await sock.sendMessage(ownerJid, message);
    console.log(chalk.green('✅ Notifikasi startup terkirim ke owner'));
  } catch (error) {
    console.error(chalk.red('❌ Gagal kirim notifikasi startup:'), error.message);
  }
}

/**
 * Kirim error report ke owner
 */
async function sendErrorReport(sock, errorData) {
  try {
    const ownerJid = `${config.ownerNumber}@s.whatsapp.net`;
    const message = {
      text: `🚨 *ERROR REPORT*\n\n` +
            `⏰ Waktu: ${new Date().toLocaleString('id-ID', { timeZone: config.timezone })}\n` +
            `❌ Error: ${errorData.error}\n` +
            `📍 Location: ${errorData.location}\n` +
            `📝 Stack: ${errorData.stack?.substring(0, 200) || 'N/A'}\n\n` +
            `_Error telah dicatat dalam log_`
    };
    
    await sock.sendMessage(ownerJid, message);
    console.log(chalk.green('✅ Error report terkirim ke owner'));
  } catch (error) {
    console.error(chalk.red('❌ Gagal kirim error report:'), error.message);
  }
}

module.exports = {
  connectToWhatsApp,
  sendErrorReport,
  messageCache
};
