const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');
const moment = require('moment-timezone');
const config = require('../config');

/**
 * Fetch JSON dari URL
 */
async function fetchJson(url, options = {}) {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      ...options
    });
    return response.data;
  } catch (error) {
    throw new Error(`Fetch error: ${error.message}`);
  }
}

/**
 * Post request
 */
async function postJson(url, data, options = {}) {
  try {
    const response = await axios.post(url, data, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      ...options
    });
    return response.data;
  } catch (error) {
    throw new Error(`Post error: ${error.message}`);
  }
}

/**
 * Download file dari URL
 */
async function downloadFile(url, filepath) {
  try {
    const response = await axios({
      url,
      method: 'GET',
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    await fs.ensureDir(path.dirname(filepath));
    await fs.writeFile(filepath, response.data);
    
    return filepath;
  } catch (error) {
    throw new Error(`Download error: ${error.message}`);
  }
}

/**
 * Format waktu
 */
function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} hari ${hours % 24} jam`;
  if (hours > 0) return `${hours} jam ${minutes % 60} menit`;
  if (minutes > 0) return `${minutes} menit ${seconds % 60} detik`;
  return `${seconds} detik`;
}

/**
 * Format ukuran file
 */
function formatSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Sleep/delay
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Random dari array
 */
function random(array) {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Capitalize first letter
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Clean nomor telepon (untuk mention)
 */
function cleanNumber(number) {
  return number.replace(/[^0-9]/g, '');
}

/**
 * Format nomor ke WhatsApp JID
 */
function toJid(number) {
  const cleaned = cleanNumber(number);
  return cleaned + '@s.whatsapp.net';
}

/**
 * Check apakah URL valid
 */
function isUrl(str) {
  const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
  return urlRegex.test(str);
}

/**
 * Parse duration string (misal: "1h", "30m", "45s")
 */
function parseDuration(str) {
  const match = str.match(/^(\d+)([smhd])$/);
  if (!match) return 0;

  const value = parseInt(match[1]);
  const unit = match[2];

  const multipliers = {
    s: 1000,
    m: 60000,
    h: 3600000,
    d: 86400000
  };

  return value * (multipliers[unit] || 0);
}

/**
 * Get runtime bot
 */
function runtime(start) {
  const ms = Date.now() - start;
  return formatTime(ms);
}

/**
 * Generate random string
 */
function randomString(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Escape markdown
 */
function escapeMarkdown(text) {
  return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, '\\$&');
}

/**
 * Get current timestamp
 */
function timestamp() {
  return moment().tz(config.timezone).format('YYYY-MM-DD HH:mm:ss');
}

/**
 * Check platform
 */
function getPlatform() {
  const platform = process.platform;
  const platformMap = {
    'win32': 'Windows',
    'darwin': 'MacOS',
    'linux': 'Linux',
    'android': 'Android (Termux)'
  };
  return platformMap[platform] || platform;
}

/**
 * Get memory usage
 */
function getMemoryUsage() {
  const used = process.memoryUsage();
  return {
    rss: formatSize(used.rss),
    heapTotal: formatSize(used.heapTotal),
    heapUsed: formatSize(used.heapUsed),
    external: formatSize(used.external)
  };
}

/**
 * Clean temp folder
 */
async function cleanTemp() {
  const tempDir = path.join(__dirname, '../temp');
  try {
    const files = await fs.readdir(tempDir);
    const now = Date.now();
    
    for (const file of files) {
      const filepath = path.join(tempDir, file);
      const stats = await fs.stat(filepath);
      
      // Hapus file lebih dari 1 jam
      if (now - stats.mtimeMs > 3600000) {
        await fs.remove(filepath);
      }
    }
  } catch (error) {
    console.error('Error cleaning temp:', error.message);
  }
}

// Clean temp setiap 1 jam
setInterval(cleanTemp, 3600000);

module.exports = {
  fetchJson,
  postJson,
  downloadFile,
  formatTime,
  formatSize,
  sleep,
  random,
  capitalize,
  cleanNumber,
  toJid,
  isUrl,
  parseDuration,
  runtime,
  randomString,
  escapeMarkdown,
  timestamp,
  getPlatform,
  getMemoryUsage,
  cleanTemp
};