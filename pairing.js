const readline = require('readline');
const chalk = require('chalk');

/**
 * Format nomor telepon
 * Mengubah format 62xxx atau 08xxx menjadi format yang benar
 * @param {string} number - Nomor telepon
 * @returns {string} - Nomor yang sudah diformat
 */
function formatPhoneNumber(number) {
  // Hapus semua karakter non-digit
  let cleaned = number.replace(/\D/g, '');
  
  // Hapus leading zeros
  cleaned = cleaned.replace(/^0+/, '');
  
  // Jika dimulai dengan 62, biarkan
  // Jika tidak, tambahkan 62
  if (!cleaned.startsWith('62')) {
    cleaned = '62' + cleaned;
  }
  
  return cleaned;
}

/**
 * Validasi nomor telepon Indonesia
 * @param {string} number - Nomor telepon
 * @returns {boolean} - Valid atau tidak
 */
function isValidPhoneNumber(number) {
  const cleaned = number.replace(/\D/g, '');
  
  // Nomor Indonesia harus dimulai dengan 62 atau 0
  // Dan memiliki panjang 10-15 digit (termasuk kode negara)
  if (cleaned.startsWith('62')) {
    return cleaned.length >= 11 && cleaned.length <= 15;
  }
  
  if (cleaned.startsWith('0')) {
    return cleaned.length >= 10 && cleaned.length <= 14;
  }
  
  return false;
}

/**
 * Prompt user untuk memasukkan nomor telepon
 * @returns {Promise<string>} - Nomor telepon yang diformat
 */
async function promptPhoneNumber() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve, reject) => {
    console.log(chalk.cyan('\n╔══════════════════════════════════════════════════╗'));
    console.log(chalk.cyan('║       SISTEM PAIRING CODE - ACIAI BOT            ║'));
    console.log(chalk.cyan('╚══════════════════════════════════════════════════╝\n'));
    
    console.log(chalk.yellow('📱 Format nomor yang diterima:'));
    console.log(chalk.white('   • 62812345678 (dengan kode negara)'));
    console.log(chalk.white('   • 0812345678 (dengan 0 di depan)'));
    console.log(chalk.white('   • 812345678 (tanpa 0)\n'));
    
    const askNumber = () => {
      rl.question(chalk.green('Masukkan nomor WhatsApp: '), (answer) => {
        const trimmed = answer.trim();
        
        if (!trimmed) {
          console.log(chalk.red('❌ Nomor tidak boleh kosong!\n'));
          return askNumber();
        }
        
        if (!isValidPhoneNumber(trimmed)) {
          console.log(chalk.red('❌ Nomor tidak valid! Pastikan nomor Indonesia yang benar.\n'));
          return askNumber();
        }
        
        const formatted = formatPhoneNumber(trimmed);
        console.log(chalk.green(`\n✅ Nomor terformat: ${formatted}`));
        console.log(chalk.cyan('⏳ Mohon tunggu...\n'));
        
        rl.close();
        resolve(formatted);
      });
    };
    
    askNumber();
  });
}

/**
 * Sistem pairing dengan baileys - IMPROVED VERSION
 * @param {Object} sock - Socket Baileys
 * @returns {Promise<string>} - Pairing code
 */
async function usePairingCode(sock) {
  try {
    const phoneNumber = await promptPhoneNumber();
    
    console.log(chalk.cyan('📞 Nomor yang akan dipasangkan: ' + phoneNumber));
    console.log(chalk.cyan('🔄 Mengirim request pairing ke WhatsApp...\n'));
    
    // Delay untuk stabilitas
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Request pairing code
    let code;
    try {
      // Pastikan socket dalam kondisi ready
      if (sock.ws.readyState !== 1) {
        console.log(chalk.yellow('⏳ Menunggu koneksi socket...'));
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
      
      code = await sock.requestPairingCode(phoneNumber);
      
      if (!code) {
        throw new Error('Server tidak mengembalikan pairing code');
      }
      
    } catch (error) {
      console.error(chalk.red('\n❌ Error saat request pairing code:'));
      console.error(chalk.red(error.message));
      
      // Analisa error
      if (error.message.includes('not-authorized') || error.message.includes('401')) {
        console.log(chalk.yellow('\n⚠️  Error: Not Authorized'));
        console.log(chalk.white('   Kemungkinan penyebab:'));
        console.log(chalk.white('   • Nomor sudah terhubung di device lain'));
        console.log(chalk.white('   • Session corrupt'));
        console.log(chalk.white('\n   Solusi:'));
        console.log(chalk.white('   1. Buka WhatsApp > Linked Devices'));
        console.log(chalk.white('   2. Logout dari semua device'));
        console.log(chalk.white('   3. Hapus session: rm -rf session/'));
        console.log(chalk.white('   4. Jalankan ulang bot\n'));
      } else if (error.message.includes('timeout') || error.message.includes('ETIMEDOUT')) {
        console.log(chalk.yellow('\n⚠️  Error: Connection Timeout'));
        console.log(chalk.white('   Koneksi ke WhatsApp timeout'));
        console.log(chalk.white('\n   Solusi:'));
        console.log(chalk.white('   • Cek koneksi internet'));
        console.log(chalk.white('   • Gunakan koneksi yang lebih stabil'));
        console.log(chalk.white('   • Coba lagi\n'));
      } else if (error.message.includes('conflict') || error.message.includes('409')) {
        console.log(chalk.yellow('\n⚠️  Error: Conflict'));
        console.log(chalk.white('   Device conflict detected'));
        console.log(chalk.white('\n   Solusi:'));
        console.log(chalk.white('   • rm -rf session/'));
        console.log(chalk.white('   • npm start\n'));
      } else {
        console.log(chalk.yellow('\n⚠️  Error Tidak Dikenal'));
        console.log(chalk.white('   Detail: ' + error.message));
        console.log(chalk.white('\n   Solusi umum:'));
        console.log(chalk.white('   • rm -rf session/'));
        console.log(chalk.white('   • npm install @whiskeysockets/baileys@latest'));
        console.log(chalk.white('   • npm start\n'));
      }
      
      throw error;
    }
    
    // Format pairing code
    const formattedCode = code.match(/.{1,4}/g)?.join('-') || code;
    const plainCode = code.replace(/[^A-Z0-9]/gi, '');
    
    // Display pairing code dengan instruksi yang lebih jelas
    console.log(chalk.green('╔══════════════════════════════════════════════════════╗'));
    console.log(chalk.green('║                                                      ║'));
    console.log(chalk.green('║            ✅ PAIRING CODE BERHASIL!                 ║'));
    console.log(chalk.green('║                                                      ║'));
    console.log(chalk.green('╠══════════════════════════════════════════════════════╣'));
    console.log(chalk.green('║                                                      ║'));
    console.log(chalk.green(`║              ${chalk.bold.white(formattedCode)}                           ║`));
    console.log(chalk.green('║                                                      ║'));
    console.log(chalk.green('╚══════════════════════════════════════════════════════╝\n'));
    
    console.log(chalk.yellow.bold('📲 LANGKAH MEMASUKKAN KODE (IKUTI DENGAN TELITI!):\n'));
    
    console.log(chalk.white.bold('1. Buka WhatsApp di HP Anda'));
    console.log(chalk.white('   └─ Pastikan WhatsApp versi terbaru\n'));
    
    console.log(chalk.white.bold('2. Buka Menu Settings'));
    console.log(chalk.white('   └─ Tap tombol titik tiga (⋮) atau Settings (⚙️)\n'));
    
    console.log(chalk.white.bold('3. Pilih "Linked Devices" / "Perangkat Tertaut"'));
    console.log(chalk.white('   └─ Biasanya ada icon komputer 💻\n'));
    
    console.log(chalk.white.bold('4. Tap "Link a Device" / "Tautkan Perangkat"'));
    console.log(chalk.white('   └─ Tombol hijau dengan icon +\n'));
    
    console.log(chalk.white.bold('5. PENTING: Jangan Scan QR Code!'));
    console.log(chalk.white('   └─ Cari & tap text kecil "Link with phone number instead"'));
    console.log(chalk.white('   └─ Biasanya di bagian bawah layar\n'));
    
    console.log(chalk.white.bold('6. Input nomor yang sama:'));
    console.log(chalk.cyan(`   └─ ${phoneNumber}\n`));
    
    console.log(chalk.white.bold('7. Masukkan Pairing Code:'));
    console.log(chalk.cyan(`   └─ ${plainCode}`));
    console.log(chalk.gray('   └─ (Input tanpa strip, tanpa spasi)\n'));
    
    console.log(chalk.white.bold('8. Tap "Next" / "Lanjutkan"\n'));
    
    console.log(chalk.red.bold('⏰ PENTING: Kode berlaku 60 detik!'));
    console.log(chalk.yellow('   Input segera sebelum kode expired!\n'));
    
    console.log(chalk.gray('─'.repeat(54)));
    console.log(chalk.cyan('⏳ Menunggu Anda memasukkan kode di WhatsApp...'));
    console.log(chalk.gray('   Bot akan otomatis terkoneksi setelah kode diinput'));
    console.log(chalk.gray('─'.repeat(54)) + '\n');
    
    return code;
  } catch (error) {
    console.error(chalk.red('\n' + '═'.repeat(54)));
    console.error(chalk.red.bold('❌ PAIRING GAGAL!'));
    console.error(chalk.red('═'.repeat(54)));
    console.error(chalk.red('Error:', error.message));
    
    console.log(chalk.yellow('\n💡 SOLUSI CEPAT:\n'));
    console.log(chalk.white('1. Pastikan WhatsApp Anda sudah versi TERBARU'));
    console.log(chalk.white('   └─ Update dari Play Store / App Store\n'));
    
    console.log(chalk.white('2. Logout dari semua Linked Devices:'));
    console.log(chalk.white('   └─ WhatsApp > Linked Devices'));
    console.log(chalk.white('   └─ Logout All\n'));
    
    console.log(chalk.white('3. Reset Session Bot:'));
    console.log(chalk.cyan('   └─ rm -rf session/'));
    console.log(chalk.cyan('   └─ npm start\n'));
    
    console.log(chalk.white('4. Cek koneksi internet Anda'));
    console.log(chalk.white('   └─ Gunakan WiFi atau 4G yang stabil\n'));
    
    console.log(chalk.white('5. Baca panduan lengkap:'));
    console.log(chalk.cyan('   └─ cat PAIRING-GUIDE.md\n'));
    
    console.log(chalk.gray('═'.repeat(54)) + '\n');
    
    throw error;
  }
}

/**
 * Wait for connection dengan timeout
 */
async function waitForConnection(sock, timeoutMs = 60000) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Timeout menunggu koneksi'));
    }, timeoutMs);

    const checkConnection = (update) => {
      if (update.connection === 'open') {
        clearTimeout(timeout);
        sock.ev.off('connection.update', checkConnection);
        resolve(true);
      }
    };

    sock.ev.on('connection.update', checkConnection);
  });
}

module.exports = {
  formatPhoneNumber,
  isValidPhoneNumber,
  promptPhoneNumber,
  usePairingCode,
  waitForConnection
};
