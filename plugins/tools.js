const { fetchJson, downloadFile } = require('../lib/functions');
const { saveMedia, getExtension } = require('../lib/serialize');
const config = require('../config');
const Jimp = require('jimp');
const { writeFile } = require('fs/promises');
const path = require('path');
const axios = require('axios');

/**
 * Buat Sticker dari foto/video (simplified version)
 */
async function createSticker(buffer) {
  try {
    // Menggunakan Jimp untuk resize ke 512x512 (ukuran sticker WhatsApp)
    const image = await Jimp.read(buffer);
    image.resize(512, 512);
    return await image.getBufferAsync(Jimp.MIME_PNG);
  } catch (error) {
    throw new Error('Gagal membuat sticker');
  }
}

/**
 * Convert sticker ke image (simplified)
 */
async function stickerToImage(buffer) {
  try {
    // Untuk sticker WebP, kita langsung return buffer
    // WhatsApp akan otomatis handle conversion
    return buffer;
  } catch (error) {
    throw new Error('Gagal convert sticker');
  }
}

/**
 * Translate text
 */
async function translate(text, to = 'id') {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetchJson(url);

    if (response && response[0]) {
      return response[0].map(item => item[0]).join('');
    }

    throw new Error('Gagal translate');
  } catch (error) {
    throw new Error(`Translate error: ${error.message}`);
  }
}

/**
 * Kalkulator
 */
function calculate(expression) {
  try {
    // Validasi expression (hanya allow angka, operator, spasi, titik)
    if (!/^[0-9+\-*/(). ]+$/.test(expression)) {
      throw new Error('Expression tidak valid');
    }

    // Evaluate menggunakan Function (lebih aman dari eval)
    const result = Function(`'use strict'; return (${expression})`)();

    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error('Hasil tidak valid');
    }

    return result;
  } catch (error) {
    throw new Error('Error perhitungan');
  }
}

/**
 * Handler untuk tool commands
 */
async function handler(sock, msg) {
  const { command, text, reply, react, from, quoted, quotedHasMedia } = msg;

  // Sticker
  if (command === 'sticker' || command === 's') {
    if (!quoted || !quotedHasMedia()) {
      return reply('Reply foto/video untuk dijadikan sticker!');
    }

    try {
      await react('⏳');

      const buffer = await msg.downloadQuotedMedia();
      const stickerBuff = await createSticker(buffer);

      await sock.sendMessage(from, {
        sticker: stickerBuff
      });

      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`Error: ${error.message}`);
    }
  }

  // Sticker to Image
  if (command === 'toimg' || command === 'toimage') {
    if (!quoted || msg.quoted.type !== 'stickerMessage') {
      return reply('Reply sticker yang ingin diconvert ke foto!');
    }

    try {
      await react('⏳');

      const buffer = await msg.downloadQuotedMedia();

      await sock.sendMessage(from, {
        image: buffer,
        caption: `_Converted by ${config.botName}_`
      });

      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`Error: ${error.message}`);
    }
  }

  // Translate
  if (command === 'translate' || command === 'tr') {
    const args = text.split(' ');

    if (args.length < 2) {
      return reply(`Gunakan: ${config.prefix}translate <kode_bahasa> <teks>\n\nContoh:\n${config.prefix}translate id Hello world\n${config.prefix}translate en Halo dunia\n\nKode bahasa: id, en, ja, ko, zh, ar, dll`);
    }

    const targetLang = args[0];
    const textToTranslate = args.slice(1).join(' ');

    try {
      await react('🌐');

      const result = await translate(textToTranslate, targetLang);

      await reply(`*TRANSLATE*\n\n🔤 Original: ${textToTranslate}\n\n🔡 Result (${targetLang}): ${result}`);
      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`Error: ${error.message}`);
    }
  }

  // Kalkulator
  if (command === 'kalkulator' || command === 'calc' || command === 'hitung') {
    if (!text) {
      return reply(`Gunakan: ${config.prefix}calc <ekspresi>\n\nContoh:\n${config.prefix}calc 5 + 3 * 2\n${config.prefix}calc (10 + 5) / 3\n${config.prefix}calc 2 ** 8`);
    }

    try {
      const result = calculate(text);
      await reply(`🔢 *KALKULATOR*\n\n📝 Ekspresi: ${text}\n💡 Hasil: ${result}`);
    } catch (error) {
      await reply(`❌ Error: ${error.message}\n\nPastikan ekspresi matematika valid!`);
    }
  }

  // Random Cat
  if (command === 'cat' || command === 'kucing') {
    try {
      await react('🐱');

      const data = await fetchJson(config.apis.catAPI);
      const imageUrl = data[0].url;

      await sock.sendMessage(from, {
        image: { url: imageUrl },
        caption: '🐱 Random Cat'
      });
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }

  // Random Dog
  if (command === 'dog' || command === 'anjing') {
    try {
      await react('🐶');

      const data = await fetchJson(config.apis.dogAPI);
      const imageUrl = data.message;

      await sock.sendMessage(from, {
        image: { url: imageUrl },
        caption: '🐶 Random Dog'
      });
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }

  // Random Anime Quote
  if (command === 'anime' || command === 'animequote') {
    try {
      await react('🎌');

      const data = await fetchJson(config.apis.animeQuote);

      const text = `*ANIME QUOTE*\n\n` +
                   `💬 "${data.quote}"\n\n` +
                   `👤 Character: ${data.character}\n` +
                   `📺 Anime: ${data.anime}`;

      await reply(text);
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }

  // Random Quote
  if (command === 'quotes' || command === 'quote') {
    try {
      await react('💭');

      const data = await fetchJson('https://api.quotable.io/random');

      const text = `*QUOTES*\n\n` +
                   `💬 "${data.content}"\n\n` +
                   `👤 - ${data.author}`;

      await reply(text);
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }

  // Search Image
  if (command === 'image' || command === 'searchimage') {
    if (!text) {
      return reply(`Gunakan: ${config.prefix}image <query>\n\nContoh: ${config.prefix}image sunset`);
    }

    try {
      await react('🖼️');

      const imageUrl = config.apis.unsplash + encodeURIComponent(text);

      await sock.sendMessage(from, {
        image: { url: imageUrl },
        caption: `🖼️ Image: ${text}`
      });
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }

  // Get Profile Picture
  if (command === 'getpp' || command === 'pp') {
    try {
      await react('🖼️');

      let targetJid;
      
      if (msg.quoted) {
        targetJid = msg.quoted.sender;
      } else if (msg.args[0] && msg.args[0].includes('@')) {
        targetJid = msg.args[0].replace('@', '') + '@s.whatsapp.net';
      } else {
        targetJid = msg.sender;
      }

      try {
        const ppUrl = await sock.profilePictureUrl(targetJid, 'image');

        await sock.sendMessage(from, {
          image: { url: ppUrl },
          caption: `Profile Picture`
        });
      } catch (error) {
        await reply('User tidak memiliki foto profil');
      }
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }
}

module.exports = {
  handler,
  createSticker,
  stickerToImage,
  translate,
  calculate,
  commands: ['sticker', 's', 'toimg', 'toimage', 'translate', 'tr', 'kalkulator', 'calc', 'hitung', 'cat', 'kucing', 'dog', 'anjing', 'anime', 'animequote', 'quotes', 'quote', 'image', 'searchimage', 'getpp', 'pp']
};