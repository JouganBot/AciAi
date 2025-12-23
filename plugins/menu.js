const config = require('../config');
const { runtime, getMemoryUsage, getPlatform } = require('../lib/functions');
const moment = require('moment-timezone');

// Waktu start bot
const startTime = Date.now();

async function handler(sock, msg) {
  const { from, sender, pushName, isGroup } = msg;

  // Info bot
  const uptime = runtime(startTime);
  const memory = getMemoryUsage();
  const platform = getPlatform();
  const time = moment().tz(config.timezone).format('HH:mm:ss');
  const date = moment().tz(config.timezone).format('DD/MM/YYYY');

  const menuText = `
╔══════════════════════════════════════╗
║          🤖 *${config.botName}* BOT          ║
╚══════════════════════════════════════╝

👋 Halo *${pushName}*!

📊 *INFO BOT*
├ ⏰ Waktu: ${time}
├ 📅 Tanggal: ${date}
├ 🚀 Uptime: ${uptime}
├ 💾 Memory: ${memory.heapUsed}
├ 🖥️ Platform: ${platform}
└ 👤 Owner: ${config.ownerName}

┌─────「 *MENU UTAMA* 」─────
│
├ 🎯 *DOWNLOADER*
│ ├ ${config.prefix}tiktok <url>
│ ├ ${config.prefix}youtube <url>
│ ├ ${config.prefix}facebook <url>
│ ├ ${config.prefix}instagram <url>
│ └ ${config.prefix}twitter <url>
│
├ 🤖 *AI FEATURES*
│ ├ ${config.prefix}ai <pertanyaan>
│ ├ ${config.prefix}gemini <pertanyaan>
│ ├ ${config.prefix}autogpt <on/off>
│ └ ${config.prefix}autogemini <on/off>
│
├ 🛠️ *TOOLS*
│ ├ ${config.prefix}sticker (reply foto)
│ ├ ${config.prefix}toimg (reply stiker)
│ ├ ${config.prefix}translate <kode> <teks>
│ ├ ${config.prefix}weather <kota>
│ ├ ${config.prefix}jadwalsholat <kota>
│ └ ${config.prefix}kalkulator <ekspresi>
│
├ 🎲 *FUN & RANDOM*
│ ├ ${config.prefix}quotes
│ ├ ${config.prefix}anime
│ ├ ${config.prefix}cat
│ ├ ${config.prefix}dog
│ └ ${config.prefix}meme
│
├ 👥 *GROUP MENU*
│ ├ ${config.prefix}hidetag <teks>
│ ├ ${config.prefix}tagall
│ ├ ${config.prefix}add <nomor>
│ ├ ${config.prefix}kick @user
│ └ ${config.prefix}promote @user
│
├ 👑 *OWNER MENU*
│ ├ ${config.prefix}broadcast <teks>
│ ├ ${config.prefix}backup
│ ├ ${config.prefix}restore
│ ├ ${config.prefix}listbackup
│ ├ ${config.prefix}setprefix <prefix>
│ └ ${config.prefix}restart
│
└ ℹ️ *INFO*
  ├ ${config.prefix}ping
  ├ ${config.prefix}runtime
  ├ ${config.prefix}owner
  └ ${config.prefix}donate

┌─────「 *KERANJANG* 」─────
│ Gunakan button di bawah untuk
│ navigasi cepat tanpa mengetik!
└──────────────────────────

💡 *Tips:* 
• Untuk chat AI, aktifkan auto mode
• Reply foto/video untuk diproses
• Gunakan prefix ${config.prefix} untuk command

🔗 *Source Code:*
github.com/yourusername/aciai-bot

© ${new Date().getFullYear()} ${config.botName} - by ${config.ownerName}
  `.trim();

  // Kirim menu dengan buttons (simulasi keranjang)
  const buttons = [
    { buttonId: `${config.prefix}downloader`, buttonText: { displayText: '📥 Downloader' }, type: 1 },
    { buttonId: `${config.prefix}ai-menu`, buttonText: { displayText: '🤖 AI Menu' }, type: 1 },
    { buttonId: `${config.prefix}tools-menu`, buttonText: { displayText: '🛠️ Tools' }, type: 1 }
  ];

  const buttonMessage = {
    text: menuText,
    footer: `${config.botName} v2.0.0`,
    buttons: buttons,
    headerType: 1
  };

  try {
    await sock.sendMessage(from, buttonMessage);
  } catch (error) {
    // Fallback jika buttons tidak support
    await msg.reply(menuText);
  }
}

// Sub-menu handlers
async function downloaderMenu(sock, msg) {
  const text = `
📥 *DOWNLOADER MENU*

Fitur download dari berbagai platform:

├ ${config.prefix}tiktok <url>
│  Download video TikTok tanpa watermark
│
├ ${config.prefix}youtube <url>
│  Download video/audio dari YouTube
│
├ ${config.prefix}facebook <url>
│  Download video dari Facebook
│
├ ${config.prefix}instagram <url>
│  Download foto/video Instagram
│
└ ${config.prefix}twitter <url>
   Download video dari Twitter

💡 *Cara Pakai:*
Ketik command + spasi + URL

*Contoh:*
${config.prefix}tiktok https://vt.tiktok.com/xxxxx
  `.trim();

  await msg.reply(text);
}

async function aiMenu(sock, msg) {
  const text = `
🤖 *AI FEATURES MENU*

Fitur kecerdasan buatan:

├ ${config.prefix}ai <pertanyaan>
│  Chat dengan AI (Gemini)
│
├ ${config.prefix}gemini <pertanyaan>
│  Chat dengan Google Gemini
│
├ ${config.prefix}autogpt <on/off>
│  Toggle auto-response AI
│
└ ${config.prefix}autogemini <on/off>
   Toggle auto Gemini mode

⚙️ *Auto Mode:*
Jika diaktifkan, semua chat akan
dijawab otomatis oleh AI tanpa perlu
menggunakan prefix command.

💡 *Tips:*
• Gunakan bahasa yang jelas
• AI dapat memahami konteks percakapan
• Auto mode tidak berlaku untuk command

*Status Auto AI:* ${config.features.autoAI ? '✅ ON' : '❌ OFF'}
  `.trim();

  await msg.reply(text);
}

async function toolsMenu(sock, msg) {
  const text = `
🛠️ *TOOLS MENU*

Berbagai tools berguna:

├ ${config.prefix}sticker
│  Buat sticker (reply foto/video)
│
├ ${config.prefix}toimg
│  Convert sticker ke foto
│
├ ${config.prefix}translate <kode> <teks>
│  Translate bahasa
│
├ ${config.prefix}weather <kota>
│  Cek cuaca realtime
│
├ ${config.prefix}jadwalsholat <kota>
│  Jadwal sholat realtime
│
└ ${config.prefix}kalkulator <ekspresi>
   Kalkulator matematika

💡 *Contoh:*
${config.prefix}weather Jakarta
${config.prefix}translate id Hello world
${config.prefix}kalkulator 5 * 8 + 10
  `.trim();

  await msg.reply(text);
}

module.exports = {
  handler,
  downloaderMenu,
  aiMenu,
  toolsMenu,
  commands: ['menu', 'help', 'start'],
  subCommands: {
    'downloader': downloaderMenu,
    'ai-menu': aiMenu,
    'tools-menu': toolsMenu
  }
};