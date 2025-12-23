const { fetchJson } = require('../lib/functions');
const config = require('../config');
const moment = require('moment-timezone');

/**
 * Get prayer times (realtime dari API)
 */
async function getPrayerTimes(city) {
  try {
    // Gunakan API Aladhan (gratis, no API key needed)
    const url = `${config.apiKeys.prayerTimes}/timingsByCity?city=${encodeURIComponent(city)}&country=Indonesia&method=20`;

    const response = await fetchJson(url);

    if (response.code !== 200 || !response.data) {
      throw new Error('Kota tidak ditemukan');
    }

    const data = response.data;
    const timings = data.timings;
    const date = data.date;

    return {
      city: city,
      date: {
        readable: date.readable,
        gregorian: date.gregorian.date,
        hijri: `${date.hijri.day} ${date.hijri.month.en} ${date.hijri.year}`,
        hijriMonth: date.hijri.month.id
      },
      timings: {
        Fajr: timings.Fajr,
        Sunrise: timings.Sunrise,
        Dhuhr: timings.Dhuhr,
        Asr: timings.Asr,
        Maghrib: timings.Maghrib,
        Isha: timings.Isha
      },
      timestamp: moment().tz(config.timezone).format('HH:mm:ss DD/MM/YYYY')
    };
  } catch (error) {
    throw new Error(`Prayer times error: ${error.message}`);
  }
}

/**
 * Get next prayer
 */
function getNextPrayer(timings) {
  const now = moment().tz(config.timezone);
  const prayers = [
    { name: 'Fajr', time: timings.Fajr },
    { name: 'Dhuhr', time: timings.Dhuhr },
    { name: 'Asr', time: timings.Asr },
    { name: 'Maghrib', time: timings.Maghrib },
    { name: 'Isha', time: timings.Isha }
  ];

  for (const prayer of prayers) {
    const prayerTime = moment.tz(prayer.time, 'HH:mm', config.timezone);
    
    if (prayerTime.isAfter(now)) {
      const duration = moment.duration(prayerTime.diff(now));
      const hours = duration.hours();
      const minutes = duration.minutes();

      return {
        name: prayer.name,
        time: prayer.time,
        remaining: `${hours}j ${minutes}m`
      };
    }
  }

  // Jika sudah lewat Isya, next prayer adalah Fajr besok
  const fajrTime = moment.tz(timings.Fajr, 'HH:mm', config.timezone).add(1, 'day');
  const duration = moment.duration(fajrTime.diff(now));
  const hours = duration.hours();
  const minutes = duration.minutes();

  return {
    name: 'Fajr',
    time: timings.Fajr,
    remaining: `${hours}j ${minutes}m (besok)`
  };
}

/**
 * Get Al-Quran random ayat
 */
async function getRandomAyat() {
  try {
    const url = 'https://api.alquran.cloud/v1/ayah/random/id.indonesian';
    const response = await fetchJson(url);

    if (response.code !== 200) {
      throw new Error('Gagal mengambil ayat');
    }

    const data = response.data;

    return {
      text: data.text,
      surah: data.surah.englishName,
      surahArabic: data.surah.name,
      ayah: data.numberInSurah,
      juz: data.juz
    };
  } catch (error) {
    throw new Error(`Quran API error: ${error.message}`);
  }
}

/**
 * Handler untuk Islamic commands
 */
async function handler(sock, msg) {
  const { command, text, reply, react } = msg;

  // Jadwal Sholat
  if (command === 'jadwalsholat' || command === 'sholat' || command === 'salat') {
    if (!text) {
      return reply(`Gunakan: ${config.prefix}jadwalsholat <nama_kota>\n\nContoh:\n${config.prefix}jadwalsholat Jakarta\n${config.prefix}jadwalsholat Bandung\n${config.prefix}jadwalsholat Surabaya`);
    }

    try {
      await react('🕌');
      await reply('🔍 Mencari jadwal sholat...');

      const prayer = await getPrayerTimes(text);
      const nextPrayer = getNextPrayer(prayer.timings);

      const prayerText = `
🕌 *JADWAL SHOLAT ${prayer.city.toUpperCase()}*

📅 Tanggal: ${prayer.date.readable}
📆 Hijriah: ${prayer.date.hijri}

⏰ *WAKTU SHOLAT*
├ 🌙 Subuh: ${prayer.timings.Fajr}
├ 🌅 Terbit: ${prayer.timings.Sunrise}
├ ☀️ Dzuhur: ${prayer.timings.Dhuhr}
├ 🌤️ Ashar: ${prayer.timings.Asr}
├ 🌆 Maghrib: ${prayer.timings.Maghrib}
└ 🌃 Isya: ${prayer.timings.Isha}

⏳ *Sholat Berikutnya:*
${nextPrayer.name} - ${nextPrayer.time}
(${nextPrayer.remaining} lagi)

🕐 Update: ${prayer.timestamp}

_Jangan lupa sholat tepat waktu!_
      `.trim();

      await reply(prayerText);
      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`❌ ${error.message}\n\nPastikan nama kota benar dan merupakan kota di Indonesia.`);
    }
  }

  // Random Ayat Al-Quran
  if (command === 'quran' || command === 'ayat' || command === 'alquran') {
    try {
      await react('📖');

      const ayat = await getRandomAyat();

      const ayatText = `
📖 *AL-QURAN*

*${ayat.surahArabic}* - ${ayat.surah}
Ayat ${ayat.ayah}, Juz ${ayat.juz}

${ayat.text}

_Semoga bermanfaat_
      `.trim();

      await reply(ayatText);
      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`❌ ${error.message}`);
    }
  }

  // Asmaul Husna
  if (command === 'asmaulhusna' || command === 'asmaul') {
    try {
      await react('🤲');

      const url = 'https://api.aladhan.com/v1/asmaAlHusna';
      const response = await fetchJson(url);

      if (response.code !== 200) {
        throw new Error('Gagal mengambil data');
      }

      const asmaul = response.data;
      const random = asmaul[Math.floor(Math.random() * asmaul.length)];

      const asmaulText = `
🤲 *ASMAUL HUSNA*

${random.number}. *${random.name}*
اللّٰهُ ${random.name}

📖 Arti: ${random.transliteration}
📝 Makna: ${random.en.meaning}

_99 Nama-nama Allah yang Indah_
      `.trim();

      await reply(asmaulText);
      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`❌ ${error.message}`);
    }
  }

  // Doa Harian
  if (command === 'doa') {
    try {
      await react('🤲');

      const url = 'https://doa-doa-api-ahmadramadhan.fly.dev/api';
      const response = await fetchJson(url);

      if (!response || !response.length) {
        throw new Error('Gagal mengambil doa');
      }

      const doa = response[Math.floor(Math.random() * response.length)];

      const doaText = `
🤲 *DOA HARIAN*

📖 *${doa.doa}*

🕋 Arab:
${doa.ayat}

📝 Latin:
${doa.latin}

💭 Artinya:
${doa.artinya}

_Aamiin Ya Rabbal Alamin_
      `.trim();

      await reply(doaText);
      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`❌ ${error.message}`);
    }
  }
}

module.exports = {
  handler,
  getPrayerTimes,
  getNextPrayer,
  getRandomAyat,
  commands: ['jadwalsholat', 'sholat', 'salat', 'quran', 'ayat', 'alquran', 'asmaulhusna', 'asmaul', 'doa']
};