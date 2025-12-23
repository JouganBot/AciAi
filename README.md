# 🤖 AciAi WhatsApp Bot

Bot WhatsApp multi-device dengan fitur lengkap menggunakan Baileys dan Pairing Code.

## ✨ Fitur Utama

- ✅ **Pairing Code Authentication** - Tidak perlu scan QR code
- 🤖 **AI Chat** - Powered by Google Gemini (gratis)
- 📥 **Downloader** - TikTok, YouTube, Facebook, Instagram, Twitter
- 💾 **Auto Backup** - Backup otomatis setiap 10 menit
- 🔔 **Real-time Notification** - Deteksi aktivitas bot
- 📊 **Dashboard** - Monitor penggunaan bot
- 🛠️ **Tools** - Sticker, translate, cuaca, jadwal sholat, dll
- 👥 **Group Management** - Fitur admin grup
- 🚨 **Error Reporting** - Laporan error otomatis ke owner

## 📋 Persyaratan

- Node.js versi 16 atau lebih baru
- NPM atau Yarn
- Koneksi internet stabil
- Minimal 512MB RAM

## 🚀 Instalasi

### Instalasi di Termux (Android)

```bash
# Update dan upgrade Termux
pkg update && pkg upgrade -y

# Install Node.js dan Git
pkg install nodejs git -y

# Clone repository
git clone https://github.com/yourusername/aciai-bot.git
cd aciai-bot

# Install dependencies
npm install

# Konfigurasi (edit config.js)
nano config.js

# Jalankan bot
npm start
```

### Instalasi di VPS/PC (Linux/Windows/Mac)

```bash
# Clone repository
git clone https://github.com/yourusername/aciai-bot.git
cd aciai-bot

# Install dependencies
npm install

# Konfigurasi (edit config.js)
nano config.js  # atau gunakan text editor favorit

# Jalankan bot
npm start
```

### Instalasi via Railway/Heroku (Cloud Hosting)

1. Fork repository ini
2. Buat akun di Railway.app atau Heroku
3. Connect repository
4. Set environment variables (API keys)
5. Deploy!

## ⚙️ Konfigurasi

Edit file `config.js` untuk mengatur bot:

```javascript
module.exports = {
  // Informasi Bot
  botName: 'AciAi',
  botNumber: '6285768875864',
  
  // Informasi Owner
  ownerName: 'Aci',
  ownerNumber: '6281538784520',
  
  // API Keys (Gratis)
  apiKeys: {
    gemini: 'YOUR_GEMINI_API_KEY', // https://makersuite.google.com/app/apikey
    weather: 'YOUR_OPENWEATHER_API_KEY', // https://openweathermap.org/api
  }
}
```

### Mendapatkan API Keys (100% Gratis)

#### 1. Google Gemini AI (untuk AI Chat)
- Buka: https://makersuite.google.com/app/apikey
- Login dengan akun Google
- Klik "Create API Key"
- Copy dan paste ke `config.js`

#### 2. OpenWeatherMap (untuk Cuaca)
- Buka: https://openweathermap.org/api
- Sign up gratis
- Generate API key
- Copy dan paste ke `config.js`

> **Note:** Semua API yang digunakan adalah versi gratis/free tier!

## 📱 Cara Pairing

1. Jalankan bot: `npm start`
2. Akan muncul prompt: "Masukkan nomor WhatsApp"
3. Ketik nomor WhatsApp Anda (format: 62xxx atau 08xxx)
4. Bot akan generate **Pairing Code**
5. Buka WhatsApp di HP > **Linked Devices** > **Link a Device**
6. Pilih **"Link with phone number instead"**
7. Masukkan **Pairing Code** yang muncul di terminal
8. Selesai! Bot sudah terkoneksi

### Contoh Pairing:
```
📱 Masukkan nomor WhatsApp: 6281234567890
✅ Nomor terformat: 081234567890

╔══════════════════════════════════════╗
║         PAIRING CODE ANDA            ║
╠══════════════════════════════════════╣
║           ABCD-EFGH              ║
╚══════════════════════════════════════╝

📲 Masukkan kode di atas ke WhatsApp Anda
```

## 🎯 Command List

### Menu Utama
- `!menu` - Tampilkan menu utama
- `!help` - Bantuan command

### AI Commands
- `!ai <pertanyaan>` - Chat dengan AI
- `!gemini <pertanyaan>` - Chat dengan Gemini
- `!autogpt on/off` - Toggle auto AI response
- `!aiimage` - Analisa gambar (reply foto)
- `!clearai` - Hapus history chat AI

### Downloader
- `!tiktok <url>` - Download TikTok (no watermark)
- `!youtube <url/judul>` - Download YouTube
- `!instagram <url>` - Download Instagram
- `!facebook <url>` - Download Facebook
- `!twitter <url>` - Download Twitter

### Tools
- `!sticker` - Buat sticker (reply foto/video)
- `!toimg` - Convert sticker ke foto
- `!translate <kode> <teks>` - Translate bahasa
- `!weather <kota>` - Cek cuaca realtime
- `!jadwalsholat <kota>` - Jadwal sholat hari ini
- `!kalkulator <ekspresi>` - Kalkulator

### Fun & Random
- `!quotes` - Quote random
- `!anime` - Anime quote
- `!cat` - Foto kucing random
- `!dog` - Foto anjing random
- `!meme` - Meme random

### Group Commands (Admin Only)
- `!hidetag <teks>` - Tag semua member tersembunyi
- `!tagall` - Tag semua member
- `!add <nomor>` - Tambah member
- `!kick @user` - Kick member
- `!promote @user` - Jadikan admin
- `!demote @user` - Turunkan admin

### Owner Commands
- `!broadcast <teks>` - Broadcast pesan ke semua chat
- `!backup` - Buat backup manual
- `!restore <nama>` - Restore backup
- `!listbackup` - Lihat daftar backup
- `!restart` - Restart bot
- `!ping` - Cek kecepatan bot
- `!runtime` - Lihat uptime bot

## 🔧 Troubleshooting

### Bot tidak bisa connect?
```bash
# Hapus session lama
rm -rf session/

# Install ulang dependencies
rm -rf node_modules package-lock.json
npm install

# Jalankan ulang
npm start
```

### Error "Cannot find module"?
```bash
# Install dependencies yang hilang
npm install

# Atau install satu per satu
npm install @whiskeysockets/baileys
npm install axios
# dst...
```

### Pairing code tidak muncul?
- Pastikan nomor diformat dengan benar (62xxx atau 08xxx)
- Cek koneksi internet
- Pastikan WhatsApp tidak sedang terkoneksi di device lain
- Hapus folder `session/` dan coba lagi

### Bot crash saat running?
- Cek log error di folder `logs/`
- Error akan otomatis dikirim ke nomor owner
- Pastikan semua API key sudah diisi dengan benar
- Update Node.js ke versi terbaru

### Download gagal?
- Pastikan URL valid dan bisa diakses
- Beberapa API mungkin down sementara
- Coba beberapa kali
- Ukuran file max 50MB

## 📁 Struktur Folder

```
AciAi-Bot/
├── config.js              # Konfigurasi bot
├── index.js               # File utama
├── pairing.js            # Sistem pairing
├── package.json          # Dependencies
├── README.md             # Dokumentasi
│
├── lib/                  # Library
│   ├── connection.js    # Koneksi WA
│   ├── serialize.js     # Serialize pesan
│   ├── functions.js     # Helper functions
│   ├── backup.js        # Auto backup
│   └── logger.js        # Logger
│
├── plugins/             # Plugin commands
│   ├── menu.js         # Menu
│   ├── ai-chat.js      # AI Chat
│   ├── downloader.js   # Downloader
│   ├── tools.js        # Tools
│   ├── owner.js        # Owner commands
│   └── group.js        # Group management
│
├── database/           # Database
│   ├── database.json  # Main database
│   ├── settings.json  # Settings
│   └── chat-history/  # AI chat history
│
├── session/           # WhatsApp session
│   └── auth_info/    # Auth credentials
│
├── backups/          # Auto backups
├── temp/             # Temporary files
└── logs/             # Log files
```

## 🔐 Keamanan

- ✅ Session di-encrypt otomatis
- ✅ API keys terpisah di config
- ✅ Auto backup database
- ✅ Error logging
- ✅ No password di code

## 🚀 Deploy ke Cloud

### Railway.app (Recommended)
1. Fork repo ini
2. Sign up di Railway.app
3. New Project > Deploy from GitHub
4. Set environment variables
5. Deploy!

### Heroku
1. Install Heroku CLI
2. `heroku create nama-bot`
3. `git push heroku main`
4. `heroku logs --tail`

### VPS
```bash
# Install PM2
npm install -g pm2

# Jalankan bot dengan PM2
pm2 start index.js --name aciai-bot

# Auto restart saat boot
pm2 startup
pm2 save
```

## 📊 Monitoring

Bot memiliki sistem monitoring built-in:

- 📝 **Log File** - Semua aktivitas tercatat di `logs/`
- 📊 **Dashboard** - Command `!runtime` untuk statistik
- 🚨 **Error Report** - Error otomatis dikirim ke owner
- 💾 **Auto Backup** - Backup setiap 10 menit

## 🤝 Kontribusi

Kontribusi selalu diterima! Silakan:

1. Fork repository
2. Buat branch baru (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## ⚠️ Disclaimer

Bot ini dibuat untuk tujuan edukasi dan personal use. Pengguna bertanggung jawab penuh atas penggunaan bot ini. Pengembang tidak bertanggung jawab atas penyalahgunaan bot.

## 📜 License

MIT License - lihat file [LICENSE](LICENSE)

## 👤 Author

**Aci**
- WhatsApp: +6281538784520
- Bot Number: +6285768875864

## 🙏 Credits

- [Baileys](https://github.com/WhiskeySockets/Baileys) - WhatsApp library
- [Google Gemini](https://ai.google.dev/) - AI Chat
- Dan semua kontributor open source lainnya

## 📞 Support

Jika ada pertanyaan atau butuh bantuan:

- WhatsApp: +6281538784520
- Issues: [GitHub Issues](https://github.com/yourusername/aciai-bot/issues)
- Discussion: [GitHub Discussions](https://github.com/yourusername/aciai-bot/discussions)

---

⭐ **Jika project ini membantu, jangan lupa beri star!** ⭐

Made with ❤️ by Aci