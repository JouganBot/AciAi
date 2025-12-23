const { proto, downloadContentFromMessage } = require('@whiskeysockets/baileys');
const { writeFile } = require('fs/promises');
const path = require('path');
const config = require('../config');

/**
 * Serialize message untuk memudahkan handling
 */
function serialize(msg, sock) {
  if (!msg.message) return msg;

  // Extract message info
  msg.type = Object.keys(msg.message)[0];
  msg.body = 
    msg.message.conversation ||
    msg.message.extendedTextMessage?.text ||
    msg.message.imageMessage?.caption ||
    msg.message.videoMessage?.caption ||
    msg.message.documentMessage?.caption ||
    '';

  // Extract quoted message
  const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
  if (quoted) {
    msg.quoted = {
      type: Object.keys(quoted)[0],
      message: quoted,
      text: quoted.conversation || quoted.extendedTextMessage?.text || '',
      key: msg.message.extendedTextMessage.contextInfo.stanzaId,
      participant: msg.message.extendedTextMessage.contextInfo.participant
    };
  }

  // Helper functions
  msg.isGroup = msg.key.remoteJid.endsWith('@g.us');
  msg.sender = msg.key.participant || msg.key.remoteJid;
  msg.from = msg.key.remoteJid;
  msg.isOwner = msg.sender.split('@')[0] === config.ownerNumber;

  // Command parsing
  if (msg.body && msg.body.startsWith(config.prefix)) {
    const parts = msg.body.slice(config.prefix.length).trim().split(/ +/);
    msg.command = parts.shift().toLowerCase();
    msg.args = parts;
    msg.text = parts.join(' ');
    msg.isCommand = true;
  } else {
    msg.isCommand = false;
  }

  // Reply function
  msg.reply = async (text) => {
    return sock.sendMessage(msg.from, { text }, { quoted: msg });
  };

  // React function
  msg.react = async (emoji) => {
    return sock.sendMessage(msg.from, {
      react: {
        text: emoji,
        key: msg.key
      }
    });
  };

  // Download media function
  msg.downloadMedia = async () => {
    const type = msg.type;
    let buffer;

    try {
      if (type === 'imageMessage') {
        buffer = await downloadContentFromMessage(msg.message.imageMessage, 'image');
      } else if (type === 'videoMessage') {
        buffer = await downloadContentFromMessage(msg.message.videoMessage, 'video');
      } else if (type === 'audioMessage') {
        buffer = await downloadContentFromMessage(msg.message.audioMessage, 'audio');
      } else if (type === 'documentMessage') {
        buffer = await downloadContentFromMessage(msg.message.documentMessage, 'document');
      } else if (type === 'stickerMessage') {
        buffer = await downloadContentFromMessage(msg.message.stickerMessage, 'sticker');
      } else {
        throw new Error('Tipe media tidak didukung');
      }

      // Collect chunks
      const chunks = [];
      for await (const chunk of buffer) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    } catch (error) {
      console.error('Error downloading media:', error);
      throw error;
    }
  };

  // Download quoted media
  msg.downloadQuotedMedia = async () => {
    if (!msg.quoted) throw new Error('Tidak ada pesan yang di-reply');

    const type = msg.quoted.type;
    let buffer;

    try {
      if (type === 'imageMessage') {
        buffer = await downloadContentFromMessage(msg.quoted.message.imageMessage, 'image');
      } else if (type === 'videoMessage') {
        buffer = await downloadContentFromMessage(msg.quoted.message.videoMessage, 'video');
      } else if (type === 'audioMessage') {
        buffer = await downloadContentFromMessage(msg.quoted.message.audioMessage, 'audio');
      } else if (type === 'documentMessage') {
        buffer = await downloadContentFromMessage(msg.quoted.message.documentMessage, 'document');
      } else if (type === 'stickerMessage') {
        buffer = await downloadContentFromMessage(msg.quoted.message.stickerMessage, 'sticker');
      } else {
        throw new Error('Tipe media tidak didukung');
      }

      const chunks = [];
      for await (const chunk of buffer) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    } catch (error) {
      console.error('Error downloading quoted media:', error);
      throw error;
    }
  };

  // Get media info
  msg.getMediaInfo = () => {
    const message = msg.message[msg.type];
    
    return {
      mimetype: message?.mimetype || '',
      fileLength: message?.fileLength || 0,
      seconds: message?.seconds || 0,
      width: message?.width || 0,
      height: message?.height || 0,
      caption: message?.caption || ''
    };
  };

  // Check if message contains media
  msg.hasMedia = () => {
    return ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage'].includes(msg.type);
  };

  // Check if quoted message contains media
  msg.quotedHasMedia = () => {
    if (!msg.quoted) return false;
    return ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage'].includes(msg.quoted.type);
  };

  return msg;
}

/**
 * Save media to temp folder
 */
async function saveMedia(buffer, filename) {
  const tempDir = path.join(__dirname, '../temp');
  const fs = require('fs-extra');
  
  await fs.ensureDir(tempDir);
  
  const filepath = path.join(tempDir, filename);
  await writeFile(filepath, buffer);
  
  return filepath;
}

/**
 * Get file extension from mimetype
 */
function getExtension(mimetype) {
  const mimeMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'video/mp4': 'mp4',
    'video/3gpp': '3gp',
    'audio/mpeg': 'mp3',
    'audio/ogg': 'ogg',
    'application/pdf': 'pdf',
    'application/zip': 'zip'
  };

  return mimeMap[mimetype] || 'bin';
}

module.exports = {
  serialize,
  saveMedia,
  getExtension
};