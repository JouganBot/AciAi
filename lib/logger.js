const chalk = require('chalk');
const fs = require('fs-extra');
const path = require('path');
const moment = require('moment-timezone');
const config = require('../config');

// Log file path
const LOG_DIR = './logs';
const LOG_FILE = path.join(LOG_DIR, `bot-${moment().format('YYYY-MM-DD')}.log`);

// Pastikan folder logs ada
fs.ensureDirSync(LOG_DIR);

/**
 * Write log ke file
 */
function writeLog(level, category, data) {
  const timestamp = moment().tz(config.timezone).format('YYYY-MM-DD HH:mm:ss');
  const logEntry = {
    timestamp,
    level,
    category,
    data
  };

  const logLine = JSON.stringify(logEntry) + '\n';
  
  try {
    fs.appendFileSync(LOG_FILE, logLine);
  } catch (error) {
    console.error(chalk.red('❌ Gagal menulis log:'), error.message);
  }
}

/**
 * Log aktivitas bot
 */
function logActivity(category, data) {
  writeLog('INFO', category, data);
}

/**
 * Log error
 */
function logError(category, error) {
  const errorData = {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  };
  
  writeLog('ERROR', category, errorData);
  
  console.error(chalk.red(`\n❌ ERROR [${category}]`));
  console.error(chalk.red(error.message));
  console.error(chalk.gray(error.stack));
}

/**
 * Setup logger untuk sock events
 */
function setupLogger(sock) {
  // Log saat mengirim pesan
  const originalSendMessage = sock.sendMessage;
  sock.sendMessage = async function(...args) {
    const [jid, content] = args;
    
    console.log(chalk.green('\n📤 MENGIRIM PESAN'));
    console.log(chalk.gray('═'.repeat(50)));
    console.log(chalk.white(`📍 Ke: ${jid.split('@')[0]}`));
    console.log(chalk.white(`📝 Type: ${Object.keys(content)[0]}`));
    console.log(chalk.gray('═'.repeat(50)));
    
    logActivity('MESSAGE_SENT', {
      to: jid,
      contentType: Object.keys(content)[0],
      timestamp: new Date().toISOString()
    });
    
    return originalSendMessage.apply(this, args);
  };
}

/**
 * Display startup banner
 */
function displayBanner() {
  console.clear();
  console.log(chalk.cyan(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║     █████╗  ██████╗██╗ █████╗ ██╗                          ║
║    ██╔══██╗██╔════╝██║██╔══██╗██║                          ║
║    ███████║██║     ██║███████║██║                          ║
║    ██╔══██║██║     ██║██╔══██║██║                          ║
║    ██║  ██║╚██████╗██║██║  ██║██║                          ║
║    ╚═╝  ╚═╝ ╚═════╝╚═╝╚═╝  ╚═╝╚═╝                          ║
║                                                              ║
║    WhatsApp Bot Multi-Device                                 ║
║    Version 2.0.0 - Pairing Code Edition                      ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
  `));
  
  console.log(chalk.yellow('👤 Owner: ') + chalk.white(config.ownerName));
  console.log(chalk.yellow('📱 Owner Number: ') + chalk.white(config.ownerNumber));
  console.log(chalk.yellow('🤖 Bot Name: ') + chalk.white(config.botName));
  console.log(chalk.yellow('📞 Bot Number: ') + chalk.white(config.botNumber));
  console.log(chalk.yellow('⏰ Timezone: ') + chalk.white(config.timezone));
  console.log(chalk.yellow('🌐 Prefix: ') + chalk.white(config.prefix));
  console.log('');
}

/**
 * Display system info
 */
function displaySystemInfo() {
  const used = process.memoryUsage();
  
  console.log(chalk.cyan('\n📊 SYSTEM INFO'));
  console.log(chalk.gray('═'.repeat(50)));
  console.log(chalk.white(`💾 Memory: ${Math.round(used.heapUsed / 1024 / 1024)} MB`));
  console.log(chalk.white(`⚡ Platform: ${process.platform}`));
  console.log(chalk.white(`📦 Node: ${process.version}`));
  console.log(chalk.gray('═'.repeat(50)));
}

/**
 * Clean old logs (hapus log lebih dari 7 hari)
 */
async function cleanOldLogs() {
  try {
    const files = await fs.readdir(LOG_DIR);
    const now = moment();
    
    for (const file of files) {
      if (!file.startsWith('bot-') || !file.endsWith('.log')) continue;
      
      const filePath = path.join(LOG_DIR, file);
      const stats = await fs.stat(filePath);
      const fileDate = moment(stats.mtime);
      const daysDiff = now.diff(fileDate, 'days');
      
      if (daysDiff > 7) {
        await fs.remove(filePath);
        console.log(chalk.yellow(`🗑️  Menghapus log lama: ${file}`));
      }
    }
  } catch (error) {
    console.error(chalk.red('❌ Error cleaning old logs:'), error.message);
  }
}

// Jalankan cleanup saat startup
cleanOldLogs();

module.exports = {
  logActivity,
  logError,
  setupLogger,
  displayBanner,
  displaySystemInfo,
  cleanOldLogs
};