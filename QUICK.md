# 🔧 QUICKFIX - Solusi Cepat Error

Panduan troubleshooting untuk error yang sering terjadi.

## ❌ Error: "makeInMemoryStore is not a function"

**Penyebab:** Import Baileys yang tidak kompatibel

**Solusi:**
```bash
# Hapus node_modules dan reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install --legacy-peer-deps

# Jalankan ulang
npm start
```

**Sudah diperbaiki di:** `lib/connection.js` (menggunakan custom cache)

---

## ❌ Error: "ytdl-core" atau YouTube download gagal

**Penyebab:** ytdl-core sering bermasalah dengan YouTube API

**Solusi:**
✅ **Sudah diperbaiki!** Bot sekarang menggunakan API alternatif gratis untuk YouTube.

Jika masih error:
```bash
npm install youtubei.js@latest
```

---

## ❌ Error: "Cannot find module '@whiskeysockets/baileys'"

**Solusi:**
```bash
npm install @whiskeysockets/baileys@latest
```

---

## ❌ Error: "fluent-ffmpeg deprecated"

**Penyebab:** Package deprecated (warning saja, tidak critical)

**Solusi:**
```bash
# Install alternatif (opsional)
pkg install ffmpeg  # Termux
sudo apt install ffmpeg  # Linux

# Warning ini tidak akan mengganggu bot
```

---

## ❌ Bot tidak bisa connect / Pairing gagal

**Solusi:**
```bash
# 1. Hapus session lama
rm -rf session/

# 2. Pastikan nomor benar (62xxx atau 08xxx)
# 3. Cek koneksi internet
# 4. Pastikan WhatsApp tidak connect di device lain

# 5. Jalankan ulang
npm start
```

---

## ❌ Error: "ECONNREFUSED" atau "ETIMEDOUT"

**Penyebab:** Masalah koneksi internet atau API down

**Solusi:**
1. Cek koneksi internet
2. Tunggu beberapa menit (API mungkin down sementara)
3. Restart bot
4. Gunakan VPN jika terblokir

---

## ❌ Error: "MODULE_NOT_FOUND"

**Solusi:**
```bash
# Install semua dependencies
npm install --legacy-peer-deps

# Atau install spesifik
npm install [nama-module]
```

**Module yang wajib:**
```bash
npm install @whiskeysockets/baileys axios chalk pino moment-timezone fs-extra
```

---

## ❌ Bot crash / restart terus

**Diagnosis:**
```bash
# Cek log error
cat logs/bot-*.log

# Jalankan dengan debug
node index.js
```

**Penyebab umum:**
1. ❌ API key tidak valid → Set di `config.js`
2. ❌ RAM habis → Tutup app lain
3. ❌ Session corrupt → Hapus folder `session/`
4. ❌ Network unstable → Gunakan koneksi stabil

---

## ❌ Gemini AI tidak berfungsi

**Solusi:**
```bash
# 1. Pastikan API key sudah diset di config.js
nano config.js

# Cari:
apiKeys: {
  gemini: 'YOUR_GEMINI_API_KEY'  // ← Ganti ini
}

# 2. Dapatkan API key gratis:
# https://makersuite.google.com/app/apikey

# 3. Test:
# Ketik: !ai halo
```

---

## ❌ Downloader tidak berfungsi

**Penyebab:** API external down atau URL tidak valid

**Solusi:**
1. Pastikan URL valid dan lengkap
2. Coba beberapa kali (API bisa down sementara)
3. Coba platform lain (jika TikTok error, coba YouTube)

**Test download:**
```
!tiktok https://vt.tiktok.com/xxxxx
!youtube https://youtu.be/xxxxx
```

---

## ❌ Sticker gagal dibuat

**Solusi:**
```bash
# Install jimp
npm install jimp

# Install ffmpeg (untuk video)
pkg install ffmpeg  # Termux
sudo apt install ffmpeg  # Linux
```

**Cara pakai:**
1. Kirim foto/video ke bot
2. Reply foto/video dengan: `!sticker`

---

## ❌ Memory Error / RAM habis

**Solusi Termux:**
```bash
# Increase swap (jika ada microSD)
fallocate -l 1G /data/local/tmp/swapfile
chmod 600 /data/local/tmp/swapfile
mkswap /data/local/tmp/swapfile
swapon /data/local/tmp/swapfile
```

**Solusi VPS:**
```bash
# Increase Node memory
export NODE_OPTIONS="--max-old-space-size=2048"
npm start
```

---

## ❌ Permission denied (Termux)

**Solusi:**
```bash
# Grant storage permission
termux-setup-storage

# Fix permission
chmod +x start.sh
chmod 755 index.js
```

---

## ⚠️ Warning: "deprecated" packages

**Info:** Warning ini normal dan tidak mengganggu bot

Packages yang deprecated:
- `fluent-ffmpeg` → Masih berfungsi normal
- `node-domexception` → Tidak critical
- `phin` → Tidak digunakan bot ini

**Tidak perlu action**, bot tetap jalan normal.

---

## 🔄 Clean Install (Nuclear Option)

Jika semua solusi gagal:

```bash
# 1. Backup session (jika ada)
cp -r session session_backup

# 2. Hapus semua
rm -rf node_modules package-lock.json session database/chat-history

# 3. Clean npm cache
npm cache clean --force

# 4. Install ulang
npm install --legacy-peer-deps

# 5. Restore session (jika perlu)
cp -r session_backup session

# 6. Jalankan
npm start
```

---

## 📞 Masih Error?

Jika masih error setelah semua solusi di atas:

1. **Screenshot error** yang muncul di terminal
2. **Copy paste** error message lengkap
3. **Contact owner:**
   - WhatsApp: +6281538784520
   - GitHub Issues: [Link repo]/issues

**Info yang perlu disertakan:**
- Platform (Termux/VPS/PC)
- Node.js version (`node -v`)
- Error message lengkap
- Log file (`logs/bot-*.log`)

---

## ✅ Checklist Setelah Fix

- [ ] Bot bisa start tanpa error
- [ ] Pairing code berhasil
- [ ] Command `!menu` berfungsi
- [ ] AI chat (`!ai`) berfungsi (jika API key sudah diset)
- [ ] Download berfungsi minimal 1 platform
- [ ] Notifikasi ke owner terkirim
- [ ] Bot tidak crash dalam 5 menit

---

**Happy Botting! 🚀**