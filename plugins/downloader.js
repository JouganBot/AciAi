const { fetchJson, downloadFile, isUrl, formatSize } = require('../lib/functions');
const config = require('../config');
const yts = require('yt-search');
const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');

/**
 * Download TikTok (no watermark)
 */
async function tiktokDl(url) {
  try {
    // Menggunakan API gratis
    const apiUrl = `https://api.tiklydown.eu.org/api/download?url=${encodeURIComponent(url)}`;
    const response = await fetchJson(apiUrl);

    if (response.video && response.video.noWatermark) {
      return {
        success: true,
        title: response.title || 'TikTok Video',
        thumbnail: response.thumbnail,
        video: response.video.noWatermark,
        author: response.author?.nickname || 'Unknown'
      };
    }

    throw new Error('Gagal mengambil video');
  } catch (error) {
    // Fallback ke API alternatif
    try {
      const api2 = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`;
      const res = await fetchJson(api2);

      if (res.data && res.data.play) {
        return {
          success: true,
          title: res.data.title || 'TikTok Video',
          thumbnail: res.data.cover,
          video: res.data.play,
          author: res.data.author?.nickname || 'Unknown'
        };
      }
    } catch (e) {
      console.error('TikTok fallback error:', e);
    }

    throw new Error('Semua API TikTok gagal');
  }
}

/**
 * Download YouTube (menggunakan API gratis)
 */
async function youtubeDl(url) {
  try {
    // Menggunakan API gratis untuk YouTube download
    const apiUrl = `https://api.cobalt.tools/api/json`;
    
    const response = await axios.post(apiUrl, {
      url: url,
      vCodec: 'h264',
      vQuality: '720',
      aFormat: 'mp3',
      isAudioOnly: false
    }, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    const data = response.data;

    if (data.status === 'success' || data.status === 'redirect') {
      // Get video info from yt-search
      const searchResult = await yts({ videoId: url.split('v=')[1]?.split('&')[0] });
      const video = searchResult.videos[0] || searchResult;

      return {
        success: true,
        title: video.title || 'YouTube Video',
        thumbnail: video.thumbnail || video.image,
        duration: video.duration?.seconds || 0,
        author: video.author?.name || 'Unknown',
        url: data.url,
        filesize: 0 // Unknown from API
      };
    }

    // Fallback: hanya return info video
    const searchResult = await yts({ videoId: url.split('v=')[1]?.split('&')[0] });
    const video = searchResult.videos[0] || searchResult;

    return {
      success: true,
      title: video.title,
      thumbnail: video.thumbnail,
      duration: video.duration?.seconds || 0,
      author: video.author?.name || 'Unknown',
      url: video.url,
      filesize: 0,
      error: 'Download API unavailable, showing video info only'
    };
  } catch (error) {
    throw new Error(`YouTube error: ${error.message}`);
  }
}

/**
 * Search YouTube
 */
async function youtubeSearch(query) {
  try {
    const results = await yts(query);
    const videos = results.videos.slice(0, 5);

    return videos.map(v => ({
      title: v.title,
      url: v.url,
      thumbnail: v.thumbnail,
      duration: v.timestamp,
      author: v.author.name,
      views: v.views
    }));
  } catch (error) {
    throw new Error(`Search error: ${error.message}`);
  }
}

/**
 * Download Instagram
 */
async function instagramDl(url) {
  try {
    const apiUrl = `https://api.instagramsave.com/download?url=${encodeURIComponent(url)}`;
    
    const response = await axios.post(apiUrl, {}, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0'
      }
    });

    const data = response.data;

    if (data && data.url) {
      return {
        success: true,
        url: data.url[0],
        thumbnail: data.thumbnail
      };
    }

    throw new Error('Gagal download');
  } catch (error) {
    // Fallback API
    try {
      const api2 = `https://downloadgram.org/download?url=${encodeURIComponent(url)}`;
      const html = await axios.get(api2);
      
      // Parse HTML untuk get download link (simplified)
      // Dalam implementasi nyata, gunakan cheerio untuk parse HTML
      
      throw new Error('Instagram download butuh parsing HTML');
    } catch (e) {
      throw new Error('Instagram download gagal');
    }
  }
}

/**
 * Download Facebook
 */
async function facebookDl(url) {
  try {
    const apiUrl = `https://api.fdownloader.net/api/facebook?url=${encodeURIComponent(url)}`;
    
    const response = await axios.get(apiUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    const data = response.data;

    if (data && data.url) {
      return {
        success: true,
        title: data.title || 'Facebook Video',
        thumbnail: data.thumbnail,
        url: data.url
      };
    }

    throw new Error('Gagal download Facebook video');
  } catch (error) {
    throw new Error(`Facebook error: ${error.message}`);
  }
}

/**
 * Download Twitter/X
 */
async function twitterDl(url) {
  try {
    const apiUrl = `https://api.twittervideodownloader.com/api/twitter?url=${encodeURIComponent(url)}`;
    
    const response = await fetchJson(apiUrl);

    if (response && response.media) {
      return {
        success: true,
        title: response.text || 'Twitter Video',
        thumbnail: response.thumbnail,
        videos: response.media
      };
    }

    throw new Error('Gagal download Twitter video');
  } catch (error) {
    throw new Error(`Twitter error: ${error.message}`);
  }
}

/**
 * Handler untuk semua command downloader
 */
async function handler(sock, msg) {
  const { command, text, reply, react, from } = msg;

  // TikTok Downloader
  if (command === 'tiktok' || command === 'tt') {
    if (!text || !isUrl(text)) {
      return reply(`Gunakan: ${config.prefix}tiktok <url>\n\nContoh: ${config.prefix}tiktok https://vt.tiktok.com/xxxxx`);
    }

    await react('⏳');
    await reply(config.messages.wait);

    try {
      const result = await tiktokDl(text);

      await sock.sendMessage(from, {
        video: { url: result.video },
        caption: `*${result.title}*\n\n👤 Author: ${result.author}\n\n_Downloaded by ${config.botName}_`,
        mimetype: 'video/mp4'
      });

      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`Error: ${error.message}`);
    }
  }

  // YouTube Downloader
  if (command === 'youtube' || command === 'yt') {
    if (!text) {
      return reply(`Gunakan: ${config.prefix}youtube <url atau judul>\n\nContoh:\n${config.prefix}youtube https://youtu.be/xxxxx\n${config.prefix}youtube despacito`);
    }

    await react('⏳');
    await reply(config.messages.processing);

    try {
      let url = text;

      // Jika bukan URL, search dulu
      if (!isUrl(text)) {
        const searchResults = await youtubeSearch(text);
        
        if (searchResults.length === 0) {
          return reply('❌ Tidak ditemukan hasil pencarian');
        }

        // Ambil hasil pertama
        url = searchResults[0].url;

        // Kirim hasil pencarian
        let searchText = '*HASIL PENCARIAN YOUTUBE*\n\n';
        searchResults.forEach((v, i) => {
          searchText += `${i + 1}. *${v.title}*\n`;
          searchText += `   ⏱️ ${v.duration} | 👁️ ${v.views}\n`;
          searchText += `   🔗 ${v.url}\n\n`;
        });
        searchText += `_Downloading video pertama..._`;

        await reply(searchText);
      }

      const result = await youtubeDl(url);

      // Check if download URL available
      if (result.error) {
        return reply(`ℹ️ *${result.title}*\n\n` +
                    `👤 ${result.author}\n` +
                    `⏱️ ${result.duration}s\n` +
                    `🔗 ${url}\n\n` +
                    `⚠️ ${result.error}\n\n` +
                    `_Silakan download manual dari link di atas_`);
      }

      // Check filesize if available
      if (result.filesize > 0) {
        const filesizeMB = result.filesize / (1024 * 1024);
        if (filesizeMB > 50) {
          return reply(`❌ File terlalu besar (${formatSize(result.filesize)})\n\nMaksimal 50MB`);
        }
      }

      await sock.sendMessage(from, {
        video: { url: result.url },
        caption: `*${result.title}*\n\n` +
                 `👤 Channel: ${result.author}\n` +
                 `⏱️ Duration: ${result.duration}s\n` +
                 (result.filesize ? `📦 Size: ${formatSize(result.filesize)}\n` : '') +
                 `\n_Downloaded by ${config.botName}_`,
        mimetype: 'video/mp4'
      });

      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`Error: ${error.message}`);
    }
  }

  // Instagram Downloader
  if (command === 'instagram' || command === 'ig') {
    if (!text || !isUrl(text)) {
      return reply(`Gunakan: ${config.prefix}instagram <url>\n\nContoh: ${config.prefix}instagram https://www.instagram.com/p/xxxxx`);
    }

    await react('⏳');
    await reply(config.messages.wait);

    try {
      const result = await instagramDl(text);

      await sock.sendMessage(from, {
        video: { url: result.url },
        caption: `_Downloaded by ${config.botName}_`,
        mimetype: 'video/mp4'
      });

      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`Error: ${error.message}\n\n⚠️ Instagram downloader masih dalam pengembangan.`);
    }
  }

  // Facebook Downloader
  if (command === 'facebook' || command === 'fb') {
    if (!text || !isUrl(text)) {
      return reply(`Gunakan: ${config.prefix}facebook <url>\n\nContoh: ${config.prefix}facebook https://www.facebook.com/xxxxx`);
    }

    await react('⏳');
    await reply(config.messages.wait);

    try {
      const result = await facebookDl(text);

      await sock.sendMessage(from, {
        video: { url: result.url },
        caption: `*${result.title}*\n\n_Downloaded by ${config.botName}_`,
        mimetype: 'video/mp4'
      });

      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`Error: ${error.message}`);
    }
  }

  // Twitter Downloader
  if (command === 'twitter' || command === 'tw') {
    if (!text || !isUrl(text)) {
      return reply(`Gunakan: ${config.prefix}twitter <url>\n\nContoh: ${config.prefix}twitter https://twitter.com/xxxxx`);
    }

    await react('⏳');
    await reply(config.messages.wait);

    try {
      const result = await twitterDl(text);

      // Kirim video kualitas terbaik
      const bestVideo = result.videos[0];

      await sock.sendMessage(from, {
        video: { url: bestVideo.url },
        caption: `*${result.title}*\n\n_Downloaded by ${config.botName}_`,
        mimetype: 'video/mp4'
      });

      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`Error: ${error.message}`);
    }
  }
}

module.exports = {
  handler,
  tiktokDl,
  youtubeDl,
  youtubeSearch,
  instagramDl,
  facebookDl,
  twitterDl,
  commands: ['tiktok', 'tt', 'youtube', 'yt', 'instagram', 'ig', 'facebook', 'fb', 'twitter', 'tw']
};