# 📦 Panduan Instalasi AciAi Bot

Panduan lengkap instalasi bot di berbagai platform.

## 🔧 Persyaratan Sistem

- **Node.js**: Versi 16.x atau lebih baru
- **RAM**: Minimal 512MB (Recommended 1GB+)
- **Storage**: Minimal 500MB free space
- **Internet**: Koneksi stabil
- **WhatsApp**: Nomor WhatsApp aktif

## 📱 Instalasi di Termux (Android)

### Step 1: Update & Install Dependencies

```bash
# Update Termux
pkg update && pkg upgrade -y

# Install Node.js dan dependencies
pkg install nodejs git nano -y

# Install FFmpeg (untuk sticker & media)
pkg install ffmpeg -y

# Install ImageMagick (opsional, untuk image processing)
pkg install imagemagick -y

# Verifikasi instalasi
node -v
npm -v
```

### Step 2: Clone Repository

```bash
# Clone dari GitHub
git clone https://github.com/yourusername/aciai-bot.git

# Masuk ke folder
cd aciai-bot

# Atau download zip
curl -L -o aciai-bot.zip https://github.com/yourusername/aciai-bot/archive/main.zip
unzip aciai-bot.zip
cd aciai-bot-main
```

### Step 3: Install Node Modules

```bash
# Install semua dependencies
npm install

# Jika ada error, coba install satu per satu:
npm install @whiskeysockets/baileys
npm install @google/generative-ai
npm install axios
npm install chalk@4
npm install cheerio
npm install express
npm install figlet
npm install file-type@16
npm install fluent-ffmpeg
npm install form-data
npm install fs-extra
npm install human-readable
npm install jimp
npm install moment-timezone
npm install node-fetch@2
npm install node-webpmux
npm install openai
npm install pino
npm install qrcode-terminal
npm install yt-search
npm install ytdl-core

# Install dev dependencies (opsional)
npm install --save-dev nodemon
```

### Step 4: Konfigurasi

```bash
# Edit config.js
nano config.js

# Ubah:
# - ownerNumber: Nomor owner Anda
# - botNumber: Nomor bot Anda
# - API Keys (Gemini, Weather, dll)

# Simpan dengan Ctrl+X, Y, Enter
```

### Step 5: Jalankan Bot

```bash
# Jalankan bot
npm start

# Atau
node index.js

# Untuk auto-restart jika crash (install nodemon)
npm install -g nodemon
nodemon index.js
```

### Tips Termux:

**Agar Termux tidak tertutup:**
1. Install Termux:Boot (Play Store/F-Droid)
2. Atau gunakan: `termux-wake-lock`
3. Aktifkan battery optimization OFF untuk Termux

**Auto start saat boot:**
```bash
# Buat script startup
mkdir -p ~/.termux/boot
nano ~/.termux/boot/start-bot.sh

# Isi:
#!/data/data/com.termux/files/usr/bin/bash
cd ~/aciai-bot
node index.js

# Beri permission
chmod +x ~/.termux/boot/start-bot.sh
```

## 💻 Instalasi di VPS/PC Linux

### Ubuntu/Debian

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install dependencies
sudo apt install -y git nano ffmpeg imagemagick

# Clone repository
git clone https://github.com/yourusername/aciai-bot.git
cd aciai-bot

# Install npm packages
npm install

# Konfigurasi
nano config.js

# Jalankan
npm start
```

### CentOS/RHEL

```bash
# Install Node.js
sudo dnf module install nodejs:18

# Install dependencies
sudo dnf install -y git nano ffmpeg ImageMagick

# Clone dan install
git clone https://github.com/yourusername/aciai-bot.git
cd aciai-bot
npm install

# Konfigurasi dan jalankan
nano config.js
npm start
```

### Menggunakan PM2 (Recommended untuk VPS)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start bot dengan PM2
pm2 start index.js --name aciai-bot

# Monitor
pm2 monit

# Logs
pm2 logs aciai-bot

# Auto restart saat server reboot
pm2 startup
pm2 save

# Commands lain:
pm2 stop aciai-bot      # Stop bot
pm2 restart aciai-bot   # Restart bot
pm2 delete aciai-bot    # Delete dari PM2
```

## 🪟 Instalasi di Windows

### Method 1: Manual

```powershell
# Download dan install Node.js dari:
# https://nodejs.org/

# Download Git dari:
# https://git-scm.com/download/win

# Buka Command Prompt atau PowerShell

# Clone repository
git clone https://github.com/yourusername/aciai-bot.git
cd aciai-bot

# Install dependencies
npm install

# Edit config.js dengan Notepad
notepad config.js

# Jalankan
npm start
```

### Method 2: Windows Subsystem for Linux (WSL)

```bash
# Install WSL terlebih dahulu
# https://docs.microsoft.com/en-us/windows/wsl/install

# Setelah WSL aktif, ikuti panduan Ubuntu di atas
```

## 🍎 Instalasi di macOS

```bash
# Install Homebrew jika belum ada
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js dan dependencies
brew install node git ffmpeg imagemagick

# Clone repository
git clone https://github.com/yourusername/aciai-bot.git
cd aciai-bot

# Install packages
npm install

# Konfigurasi
nano config.js

# Jalankan
npm start
```

## ☁️ Deploy ke Cloud

### Railway.app (Gratis)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
railway init
railway up

# Set environment variables di dashboard
```

### Heroku

```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create aciai-bot

# Add buildpack
heroku buildpacks:add --index 1 heroku/nodejs

# Deploy
git push heroku main

# Set config vars
heroku config:set GEMINI_API_KEY=your_key
```

### Render.com

1. Fork repository
2. Sign up di Render.com
3. New Web Service
4. Connect GitHub repository
5. Set build command: `npm install`
6. Set start command: `npm start`
7. Deploy!

## 🔑 Mendapatkan API Keys

### Google Gemini AI (GRATIS)

1. Buka: https://makersuite.google.com/app/apikey
2. Login dengan Google
3. Klik "Create API Key"
4. Copy API key
5. Paste ke `config.js` → `apiKeys.gemini`

**Quota Gratis:**
- 60 requests per menit
- 1,500 requests per hari
- Cukup untuk penggunaan personal

### OpenWeatherMap (GRATIS)

1. Buka: https://openweathermap.org/api
2. Sign up gratis
3. Verify email
4. Dashboard → API Keys → Generate
5. Copy API key
6. Paste ke `config.js` → `apiKeys.weather`

**Quota Gratis:**
- 1,000 calls per hari
- Update setiap 2 jam

## ❗ Troubleshooting

### Error: Cannot find module

```bash
# Hapus node_modules dan install ulang
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Error: Permission denied

```bash
# Termux/Linux
chmod +x index.js
npm start

# Windows: Run as Administrator
```

### Error: FFmpeg not found

```bash
# Termux
pkg install ffmpeg

# Ubuntu/Debian
sudo apt install ffmpeg

# macOS
brew install ffmpeg

# Windows: Download dari https://ffmpeg.org/
```

### Bot tidak bisa connect

```bash
# Hapus session lama
rm -rf session/

# Pastikan nomor format benar
# Coba pairing ulang
npm start
```

### Memory Error (FATAL ERROR: CALL_AND_RETRY_LAST)

```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm start

# Atau tambahkan di package.json scripts:
"start": "node --max-old-space-size=4096 index.js"
```

### Bot crash terus

```bash
# Check logs
cat logs/bot-*.log

# Check error di terminal
# Biasanya karena:
# 1. API key tidak valid
# 2. Network issue
# 3. Module tidak terinstall

# Solusi:
npm install    # Install ulang modules
nano config.js # Cek konfigurasi
```

### Download failed

```bash
# Update ytdl-core ke versi terbaru
npm install ytdl-core@latest

# Atau gunakan alternatif downloader
```

## 🎯 Checklist Sebelum Menjalankan

- [ ] Node.js terinstall (cek: `node -v`)
- [ ] Git terinstall (cek: `git --version`)
- [ ] Repository sudah di-clone
- [ ] Dependencies terinstall (`npm install`)
- [ ] Config.js sudah diisi (owner number, bot number, API keys)
- [ ] FFmpeg terinstall (untuk sticker & media)
- [ ] Nomor WhatsApp siap untuk pairing
- [ ] Koneksi internet stabil

## 📞 Butuh Bantuan?

- **WhatsApp**: +6281538784520
- **GitHub Issues**: [Link Issues]
- **Dokumentasi**: README.md

## 🚀 Quick Start Commands

```bash
# Clone
git clone https://github.com/yourusername/aciai-bot.git
cd aciai-bot

# Install
npm install

# Configure
nano config.js  # Edit API keys

# Run
npm start
```

---

**Selamat! Bot Anda siap digunakan! 🎉**

Jangan lupa star repository jika membantu! ⭐