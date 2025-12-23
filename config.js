// ========================================
// KONFIGURASI BOT ACIAI
// ========================================

module.exports = {
  // Informasi Bot
  botName: 'AciAi',
  botNumber: '6285768875864',
  
  // Informasi Owner
  ownerName: 'Aci',
  ownerNumber: '6281538784520',
  
  // Prefix Command
  prefix: '.',
  
  // Timezone
  timezone: 'Asia/Jakarta',
  
  // Fitur Toggle
  features: {
    autoAI: false, // Default off, bisa diubah dengan command
    welcomeMsg: true,
    antilink: false,
    autoBackup: true
  },
  
  // Backup Settings
  backup: {
    interval: 10, // dalam menit
    maxFiles: 2 // maksimal file backup
  },
  
  // ========================================
  // API KEYS (Semua Gratis/Free Tier)
  // ========================================
  
  apiKeys: {
    // Google Gemini AI (Free) - Dapatkan di: https://makersuite.google.com/app/apikey
    gemini: 'AIzaSyAz8Pp0qJgD6iWm3GsODAMI7IYPuL3B5cM',
    
    // OpenWeatherMap (Free) - Dapatkan di: https://openweathermap.org/api
    weather: '157fb15313a419c1563dd735d5abf010',
    
    // Prayer Times (Tidak perlu API key, menggunakan API publik)
    prayerTimes: 'https://api.aladhan.com/v1',
    
    // YouTube Downloader (Tidak perlu API key)
    ytdl: 'no-key-needed'
  },
  
  // ========================================
  // API Endpoints (Free APIs)
  // ========================================
  
  apis: {
    // Downloader APIs (Free)
    tiktok: 'https://api.tiklydown.eu.org/api/download?url=',
    facebook: 'https://www.getfbstuff.com/api/video?url=',
    instagram: 'https://api.instagramsave.com/v1/download?url=',
    twitter: 'https://api.twittervid.com/download?url=',
    
    // AI Chat (Gemini akan digunakan)
    geminiEndpoint: 'https://generativelanguage.googleapis.com/v1beta',
    
    // Utilities
    catAPI: 'https://api.thecatapi.com/v1/images/search',
    dogAPI: 'https://dog.ceo/api/breeds/image/random',
    animeQuote: 'https://animechan.xyz/api/random',
    
    // Image Search
    unsplash: 'https://source.unsplash.com/1600x900/?'
  },
  
  // ========================================
  // Pesan Template
  // ========================================
  
  messages: {
    wait: '⏳ Tunggu sebentar...',
    success: '✅ Berhasil!',
    error: '❌ Terjadi kesalahan!',
    ownerOnly: '⚠️ Command ini hanya untuk owner!',
    groupOnly: '⚠️ Command ini hanya untuk grup!',
    privateOnly: '⚠️ Command ini hanya untuk chat pribadi!',
    botStarted: '🤖 Lapor AciAi telah aktif',
    needReply: '⚠️ Reply foto/video/media yang ingin diproses!',
    processing: '⚙️ Sedang memproses...'
  },
  
  // ========================================
  // Session Settings
  // ========================================
  
  session: {
    folder: './session',
    authFolder: './session/auth_info'
  },
  
  // ========================================
  // Baileys Configuration
  // ========================================
  
  baileys: {
    printQRInTerminal: false, // Menggunakan pairing code
    browser: ['AciAi Bot', 'Chrome', '121.0.0'],
    defaultQueryTimeoutMs: undefined,
    logger: require('pino')({ level: 'silent' }),
    auth: null // Will be set dynamically
  }
};