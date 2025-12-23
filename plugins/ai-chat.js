const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');
const fs = require('fs-extra');
const path = require('path');

// Database untuk menyimpan history chat per user
const CHAT_HISTORY_DIR = './database/chat-history';
fs.ensureDirSync(CHAT_HISTORY_DIR);

// Initialize Gemini AI
let genAI = null;
let model = null;

try {
  if (config.apiKeys.gemini && config.apiKeys.gemini !== 'YOUR_GEMINI_API_KEY') {
    genAI = new GoogleGenerativeAI(config.apiKeys.gemini);
    model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    console.log('✅ Gemini AI initialized');
  } else {
    console.log('⚠️  Gemini API key belum diset. AI chat tidak akan berfungsi.');
    console.log('📝 Dapatkan API key gratis di: https://makersuite.google.com/app/apikey');
  }
} catch (error) {
  console.error('❌ Error initializing Gemini:', error.message);
}

/**
 * Get chat history untuk user
 */
function getChatHistory(userId) {
  const historyFile = path.join(CHAT_HISTORY_DIR, `${userId}.json`);
  
  try {
    if (fs.existsSync(historyFile)) {
      return fs.readJsonSync(historyFile);
    }
  } catch (error) {
    console.error('Error reading chat history:', error.message);
  }
  
  return [];
}

/**
 * Save chat history
 */
function saveChatHistory(userId, history) {
  const historyFile = path.join(CHAT_HISTORY_DIR, `${userId}.json`);
  
  try {
    // Keep only last 20 messages untuk hemat storage
    const limitedHistory = history.slice(-20);
    fs.writeJsonSync(historyFile, limitedHistory, { spaces: 2 });
  } catch (error) {
    console.error('Error saving chat history:', error.message);
  }
}

/**
 * Clear chat history
 */
function clearChatHistory(userId) {
  const historyFile = path.join(CHAT_HISTORY_DIR, `${userId}.json`);
  
  try {
    if (fs.existsSync(historyFile)) {
      fs.removeSync(historyFile);
      return true;
    }
  } catch (error) {
    console.error('Error clearing chat history:', error.message);
  }
  
  return false;
}

/**
 * Chat dengan Gemini AI
 */
async function chatWithGemini(userId, message) {
  if (!model) {
    return 'Maaf, AI chat belum dikonfigurasi. Silakan set API key Gemini di config.js';
  }

  try {
    // Get history
    const history = getChatHistory(userId);

    // Build context dari history
    let contextPrompt = '';
    if (history.length > 0) {
      contextPrompt = 'Riwayat percakapan sebelumnya:\n';
      history.forEach(msg => {
        contextPrompt += `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}\n`;
      });
      contextPrompt += '\nPertanyaan baru:\n';
    }

    // Generate response
    const prompt = contextPrompt + message;
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Save to history
    history.push({ role: 'user', content: message, timestamp: Date.now() });
    history.push({ role: 'assistant', content: response, timestamp: Date.now() });
    saveChatHistory(userId, history);

    return response;
  } catch (error) {
    console.error('Error chatting with Gemini:', error);
    
    if (error.message.includes('API key')) {
      return 'API key tidak valid atau quota habis. Silakan cek di Google AI Studio.';
    }
    
    return `Maaf, terjadi error: ${error.message}`;
  }
}

/**
 * Process gambar dengan Gemini Vision
 */
async function analyzeImage(imageBuffer, prompt = 'Jelaskan apa yang ada di gambar ini') {
  if (!genAI) {
    return 'Maaf, AI vision belum dikonfigurasi.';
  }

  try {
    const visionModel = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });
    
    const imagePart = {
      inlineData: {
        data: imageBuffer.toString('base64'),
        mimeType: 'image/jpeg'
      }
    };

    const result = await visionModel.generateContent([prompt, imagePart]);
    const response = result.response.text();

    return response;
  } catch (error) {
    console.error('Error analyzing image:', error);
    return `Maaf, gagal menganalisa gambar: ${error.message}`;
  }
}

/**
 * Handler untuk command AI
 */
async function handler(sock, msg) {
  const { command, text, sender, reply, react } = msg;

  // Command: !ai <pertanyaan>
  if (command === 'ai' || command === 'gemini') {
    if (!text) {
      return reply(`Gunakan: ${config.prefix}${command} <pertanyaan>\n\nContoh: ${config.prefix}${command} Apa itu JavaScript?`);
    }

    await react('🤖');

    const userId = sender.split('@')[0];
    const response = await chatWithGemini(userId, text);

    await reply(response);
  }

  // Command: !clearai - Clear history
  if (command === 'clearai') {
    const userId = sender.split('@')[0];
    const cleared = clearChatHistory(userId);

    if (cleared) {
      return reply('✅ History chat AI telah dihapus!');
    } else {
      return reply('⚠️ Tidak ada history yang perlu dihapus.');
    }
  }

  // Command: !autogpt on/off
  if (command === 'autogpt' || command === 'autogemini') {
    if (!msg.isOwner) {
      return reply(config.messages.ownerOnly);
    }

    const action = text.toLowerCase();

    if (action === 'on') {
      config.features.autoAI = true;
      return reply('✅ Auto AI diaktifkan! Semua pesan akan dijawab oleh AI.');
    } else if (action === 'off') {
      config.features.autoAI = false;
      return reply('❌ Auto AI dimatikan.');
    } else {
      return reply(`Status Auto AI: ${config.features.autoAI ? '✅ ON' : '❌ OFF'}\n\nGunakan: ${config.prefix}${command} on/off`);
    }
  }

  // Command: !aiimage - Analisa gambar
  if (command === 'aiimage' || command === 'visi') {
    if (!msg.quoted || !msg.quotedHasMedia()) {
      return reply('Reply foto yang ingin dianalisa!\n\nGunakan: Reply foto + !aiimage');
    }

    try {
      await react('👁️');

      const buffer = await msg.downloadQuotedMedia();
      const response = await analyzeImage(buffer, text || 'Jelaskan apa yang ada di gambar ini secara detail');

      await reply(response);
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }
}

/**
 * Auto response handler (dipanggil dari index.js)
 */
async function autoResponseHandler(sock, msg) {
  // Skip jika command atau dari grup (opsional)
  if (msg.isCommand || msg.isGroup) return;

  // Skip jika auto AI off
  if (!config.features.autoAI) return;

  // Skip jika pesan kosong
  if (!msg.body || msg.body.trim() === '') return;

  try {
    await msg.react('🤔');

    const userId = msg.sender.split('@')[0];
    const response = await chatWithGemini(userId, msg.body);

    await msg.reply(response);
  } catch (error) {
    console.error('Error in auto response:', error);
  }
}

module.exports = {
  handler,
  autoResponseHandler,
  chatWithGemini,
  analyzeImage,
  clearChatHistory,
  commands: ['ai', 'gemini', 'clearai', 'autogpt', 'autogemini', 'aiimage', 'visi']
};