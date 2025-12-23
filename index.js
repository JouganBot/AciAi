/**
 * ACIAI BOT - WhatsApp Bot Multi-Device
 * Version 2.0.0
 * By: Aci
 */

const config = require('./config');
const { connectToWhatsApp, sendErrorReport } = require('./lib/connection');
const { serialize } = require('./lib/serialize');
const { displayBanner, displaySystemInfo, logError, logActivity } = require('./lib/logger');
const { setupAutoBackup } = require('./lib/backup');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

// Import plugins
const menuPlugin = require('./plugins/menu');
const aiChatPlugin = require('./plugins/ai-chat');
const downloaderPlugin = require('./plugins/downloader');
const toolsPlugin = require('./plugins/tools');
const weatherPlugin = require('./plugins/weather');
const islamicPlugin = require('./plugins/islamic');
const groupPlugin = require('./plugins/group');

// Pastikan semua folder ada
async function ensureFolders() {
  const folders = [
    './database',
    './session',
    './session/auth_info',
    './backups',
    './temp',
    './logs',
    './database/chat-history'
  ];

  for (const folder of folders) {
    await fs.ensureDir(folder);
  }
}

// Load database
function loadDatabase() {
  const dbPath = './database/database.json';
  const settingsPath = './database/settings.json';

  if (!fs.existsSync(dbPath)) {
    fs.writeJsonSync(dbPath, {
      users: {},
      groups: {},
      stats: {
        totalMessages: 0,
        totalCommands: 0,
        startTime: Date.now()
      }
    }, { spaces: 2 });
  }

  if (!fs.existsSync(settingsPath)) {
    fs.writeJsonSync(settingsPath, {
      autoAI: false,
      welcomeMsg: true,
      antilink: false
    }, { spaces: 2 });
  }

  return {
    db: fs.readJsonSync(dbPath),
    settings: fs.readJsonSync(settingsPath)
  };
}

// Save database
function saveDatabase(db) {
  const dbPath = './database/database.json';
  fs.writeJsonSync(dbPath, db, { spaces: 2 });
}

// Main function
async function main() {
  try {
    // Display banner
    displayBanner();

    // Ensure folders
    await ensureFolders();
    console.log(chalk.green('✅ Semua folder berhasil dibuat\n'));

    // Load database
    const { db, settings } = loadDatabase();
    console.log(chalk.green('✅ Database berhasil dimuat\n'));

    // Display system info
    displaySystemInfo();

    // Setup auto backup
    setupAutoBackup();

    // Connect to WhatsApp
    console.log(chalk.cyan('\n🔗 Menghubungkan ke WhatsApp...\n'));
    const sock = await connectToWhatsApp();

    // Message handler
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;

      const m = messages[0];
      if (!m.message) return;

      // Serialize message
      const msg = serialize(m, sock);

      try {
        // Update stats
        db.stats.totalMessages++;

        // Auto AI handler (jika enabled dan bukan command)
        if (config.features.autoAI && !msg.isCommand && msg.body) {
          await aiChatPlugin.autoResponseHandler(sock, msg);
          return;
        }

        // Command handler
        if (msg.isCommand) {
          db.stats.totalCommands++;
          
          console.log(chalk.yellow(`\n⚡ Command: ${msg.command}`));
          console.log(chalk.gray(`From: ${msg.sender.split('@')[0]}`));
          console.log(chalk.gray(`Args: ${msg.args.join(' ')}`));

          // Route ke plugin yang sesuai
          
          // Menu commands
          if (menuPlugin.commands.includes(msg.command)) {
            await menuPlugin.handler(sock, msg);
          }
          // Sub-menu commands
          else if (menuPlugin.subCommands[msg.command]) {
            await menuPlugin.subCommands[msg.command](sock, msg);
          }
          // AI commands
          else if (aiChatPlugin.commands.includes(msg.command)) {
            await aiChatPlugin.handler(sock, msg);
          }
          // Downloader commands
          else if (downloaderPlugin.commands.includes(msg.command)) {
            await downloaderPlugin.handler(sock, msg);
          }
          // Tools commands
          else if (toolsPlugin.commands.includes(msg.command)) {
            await toolsPlugin.handler(sock, msg);
          }
          // Weather commands
          else if (weatherPlugin.commands.includes(msg.command)) {
            await weatherPlugin.handler(sock, msg);
          }
          // Islamic commands
          else if (islamicPlugin.commands.includes(msg.command)) {
            await islamicPlugin.handler(sock, msg);
          }
          // Group commands
          else if (groupPlugin.commands.includes(msg.command)) {
            await groupPlugin.handler(sock, msg);
          }
          // Owner commands
          else if (['ping', 'runtime', 'info', 'owner'].includes(msg.command)) {
            await handleBasicCommands(sock, msg, db);
          }
          // Owner only commands
          else if (['backup', 'restart', 'broadcast', 'listbackup', 'restore', 'setprefix'].includes(msg.command)) {
            if (!msg.isOwner) {
              return msg.reply(config.messages.ownerOnly);
            }
            await handleOwnerCommands(sock, msg);
          }
          else {
            // Unknown command
            await msg.reply(`❌ Command tidak ditemukan!\n\nKetik ${config.prefix}menu untuk melihat daftar command.`);
          }
        }

        // Save database
        saveDatabase(db);

      } catch (error) {
        console.error(chalk.red('\n❌ Error handling message:'), error);
        logError('MESSAGE_HANDLER', error);

        // Send error report to owner
        await sendErrorReport(sock, {
          error: error.message,
          location: 'Message Handler',
          stack: error.stack
        });

        // Reply to user
        try {
          await msg.reply(`❌ Terjadi error:\n${error.message}\n\n_Error telah dilaporkan ke owner_`);
        } catch (e) {
          console.error('Error sending error message:', e);
        }
      }
    });

    console.log(chalk.green('\n✅ Bot berhasil dijalankan!'));
    console.log(chalk.cyan('📱 Menunggu pesan...\n'));

  } catch (error) {
    console.error(chalk.red('\n❌ Fatal Error:'), error);
    logError('MAIN', error);
    process.exit(1);
  }
}

/**
 * Handle basic commands
 */
async function handleBasicCommands(sock, msg, db) {
  const { command, reply } = msg;

  if (command === 'ping') {
    const start = Date.now();
    const m = await reply('Pinging...');
    const ping = Date.now() - start;
    
    await sock.sendMessage(msg.from, {
      text: `🏓 Pong!\n⚡ Speed: ${ping}ms`,
      edit: m.key
    });
  }

  if (command === 'runtime' || command === 'uptime') {
    const { runtime, getMemoryUsage } = require('./lib/functions');
    const uptime = runtime(db.stats.startTime);
    const memory = getMemoryUsage();

    const text = `
🤖 *BOT STATUS*

⏰ Uptime: ${uptime}
💾 Memory: ${memory.heapUsed}
📊 Total Pesan: ${db.stats.totalMessages}
⚡ Total Command: ${db.stats.totalCommands}
👤 Owner: ${config.ownerName}
    `.trim();

    await reply(text);
  }

  if (command === 'info') {
    const { getPlatform, getMemoryUsage } = require('./lib/functions');
    const platform = getPlatform();
    const memory = getMemoryUsage();

    const text = `
ℹ️ *INFO BOT*

🤖 Nama: ${config.botName}
📱 Nomor: ${config.botNumber}
👤 Owner: ${config.ownerName}
📞 Owner Number: ${config.ownerNumber}
🔰 Prefix: ${config.prefix}
🖥️ Platform: ${platform}
💾 Memory: ${memory.heapUsed}
📦 Node: ${process.version}

🌐 *Features*
✅ Multi-device support
✅ Pairing code authentication
✅ AI Chat (Gemini)
✅ Auto backup
✅ Downloader (TikTok, YT, dll)
✅ Real-time API
✅ Error reporting

© ${new Date().getFullYear()} ${config.botName}
    `.trim();

    await reply(text);
  }

  if (command === 'owner') {
    const ownerJid = `${config.ownerNumber}@s.whatsapp.net`;
    
    await sock.sendMessage(msg.from, {
      contacts: {
        displayName: config.ownerName,
        contacts: [{
          vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${config.ownerName}\nTEL;type=CELL;type=VOICE;waid=${config.ownerNumber}:+${config.ownerNumber}\nEND:VCARD`
        }]
      }
    });
  }
}

/**
 * Handle owner commands
 */
async function handleOwnerCommands(sock, msg) {
  const { command, text, reply, react } = msg;
  const { createBackup, restoreBackup, listBackups } = require('./lib/backup');

  if (command === 'backup') {
    await react('💾');
    await reply('🔄 Membuat backup...');

    try {
      const backupPath = await createBackup();
      await reply(`✅ Backup berhasil dibuat!\n\n📦 File: ${path.basename(backupPath)}`);
    } catch (error) {
      await reply(`❌ Backup gagal: ${error.message}`);
    }
  }

  if (command === 'listbackup') {
    const backups = await listBackups();

    if (backups.length === 0) {
      return reply('📦 Belum ada backup');
    }

    let text = '*DAFTAR BACKUP*\n\n';
    backups.forEach((backup, i) => {
      text += `${i + 1}. ${backup.name}\n`;
      text += `   📅 ${backup.date}\n`;
      text += `   💾 ${backup.size}\n\n`;
    });

    await reply(text);
  }

  if (command === 'restore') {
    if (!text) {
      return reply(`Gunakan: ${config.prefix}restore <nama_backup>\n\nGunakan ${config.prefix}listbackup untuk melihat daftar backup`);
    }

    await react('📥');
    await reply('🔄 Restoring backup...');

    try {
      await restoreBackup(text);
      await reply('✅ Backup berhasil di-restore!\n\n⚠️ Restart bot untuk menerapkan perubahan.');
    } catch (error) {
      await reply(`❌ Restore gagal: ${error.message}`);
    }
  }

  if (command === 'restart') {
    await reply('🔄 Restarting bot...');
    process.exit(0);
  }

  if (command === 'broadcast') {
    if (!text) {
      return reply(`Gunakan: ${config.prefix}broadcast <pesan>`);
    }

    await react('📢');
    await reply(`⚠️ Fitur broadcast memerlukan list chat.\n\nUntuk saat ini, kirim broadcast secara manual atau gunakan fitur WhatsApp Business.`);
  }
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error(chalk.red('\n❌ Uncaught Exception:'), error);
  logError('UNCAUGHT_EXCEPTION', error);
});

process.on('unhandledRejection', (error) => {
  console.error(chalk.red('\n❌ Unhandled Rejection:'), error);
  logError('UNHANDLED_REJECTION', error);
});

// Start bot
main().catch((error) => {
  console.error(chalk.red('❌ Failed to start bot:'), error);
  process.exit(1);
});