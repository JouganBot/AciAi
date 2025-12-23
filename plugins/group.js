const config = require('../config');

/**
 * Check if user is group admin
 */
async function isAdmin(sock, groupId, userId) {
  try {
    const groupMetadata = await sock.groupMetadata(groupId);
    const admins = groupMetadata.participants
      .filter(p => p.admin === 'admin' || p.admin === 'superadmin')
      .map(p => p.id);
    
    return admins.includes(userId);
  } catch (error) {
    return false;
  }
}

/**
 * Check if bot is group admin
 */
async function isBotAdmin(sock, groupId) {
  try {
    const groupMetadata = await sock.groupMetadata(groupId);
    const botId = sock.user.id;
    const admins = groupMetadata.participants
      .filter(p => p.admin === 'admin' || p.admin === 'superadmin')
      .map(p => p.id);
    
    return admins.includes(botId);
  } catch (error) {
    return false;
  }
}

/**
 * Get group metadata
 */
async function getGroupData(sock, groupId) {
  try {
    const metadata = await sock.groupMetadata(groupId);
    return {
      id: metadata.id,
      subject: metadata.subject,
      owner: metadata.owner,
      participants: metadata.participants.length,
      desc: metadata.desc || 'Tidak ada deskripsi',
      creation: new Date(metadata.creation * 1000).toLocaleDateString('id-ID')
    };
  } catch (error) {
    throw new Error('Gagal mengambil data grup');
  }
}

/**
 * Handler untuk group commands
 */
async function handler(sock, msg) {
  const { command, text, reply, react, from, sender, isGroup } = msg;

  // Check if in group
  if (!isGroup && ['hidetag', 'tagall', 'add', 'kick', 'promote', 'demote', 'groupinfo'].includes(command)) {
    return reply('⚠️ Command ini hanya bisa digunakan di grup!');
  }

  // Hidetag
  if (command === 'hidetag' || command === 'ht') {
    const userAdmin = await isAdmin(sock, from, sender);
    
    if (!userAdmin && !msg.isOwner) {
      return reply('⚠️ Command ini hanya untuk admin grup!');
    }

    if (!text) {
      return reply(`Gunakan: ${config.prefix}hidetag <pesan>`);
    }

    try {
      const groupMetadata = await sock.groupMetadata(from);
      const participants = groupMetadata.participants.map(p => p.id);

      await sock.sendMessage(from, {
        text: text,
        mentions: participants
      });

      await react('✅');
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }

  // Tagall
  if (command === 'tagall') {
    const userAdmin = await isAdmin(sock, from, sender);
    
    if (!userAdmin && !msg.isOwner) {
      return reply('⚠️ Command ini hanya untuk admin grup!');
    }

    try {
      const groupMetadata = await sock.groupMetadata(from);
      const participants = groupMetadata.participants;

      let tagText = `*TAG ALL MEMBERS*\n\n${text || 'Perhatian!'}\n\n`;
      
      participants.forEach((p, i) => {
        tagText += `${i + 1}. @${p.id.split('@')[0]}\n`;
      });

      await sock.sendMessage(from, {
        text: tagText,
        mentions: participants.map(p => p.id)
      });

      await react('✅');
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }

  // Add member
  if (command === 'add') {
    const userAdmin = await isAdmin(sock, from, sender);
    const botAdmin = await isBotAdmin(sock, from);
    
    if (!userAdmin && !msg.isOwner) {
      return reply('⚠️ Command ini hanya untuk admin grup!');
    }

    if (!botAdmin) {
      return reply('⚠️ Bot harus menjadi admin untuk menggunakan command ini!');
    }

    if (!text) {
      return reply(`Gunakan: ${config.prefix}add <nomor>\n\nContoh: ${config.prefix}add 628123456789`);
    }

    try {
      const number = text.replace(/[^0-9]/g, '');
      
      if (!number.startsWith('62')) {
        return reply('⚠️ Nomor harus diawali dengan 62 (kode negara Indonesia)');
      }

      const jid = `${number}@s.whatsapp.net`;

      await sock.groupParticipantsUpdate(from, [jid], 'add');
      await reply(`✅ Berhasil menambahkan @${number} ke grup`, { mentions: [jid] });
      await react('✅');
    } catch (error) {
      await reply(`❌ Gagal menambahkan member: ${error.message}`);
    }
  }

  // Kick member
  if (command === 'kick') {
    const userAdmin = await isAdmin(sock, from, sender);
    const botAdmin = await isBotAdmin(sock, from);
    
    if (!userAdmin && !msg.isOwner) {
      return reply('⚠️ Command ini hanya untuk admin grup!');
    }

    if (!botAdmin) {
      return reply('⚠️ Bot harus menjadi admin untuk menggunakan command ini!');
    }

    if (!msg.quoted && !text.includes('@')) {
      return reply(`Gunakan: ${config.prefix}kick @user\n\nAtau reply pesan user yang ingin di-kick`);
    }

    try {
      let targetJid;

      if (msg.quoted) {
        targetJid = msg.quoted.sender;
      } else {
        const mention = text.match(/@(\d+)/);
        if (mention) {
          targetJid = mention[1] + '@s.whatsapp.net';
        } else {
          return reply('⚠️ User tidak ditemukan');
        }
      }

      await sock.groupParticipantsUpdate(from, [targetJid], 'remove');
      await reply(`✅ Berhasil mengeluarkan @${targetJid.split('@')[0]} dari grup`, { mentions: [targetJid] });
      await react('✅');
    } catch (error) {
      await reply(`❌ Gagal kick member: ${error.message}`);
    }
  }

  // Promote to admin
  if (command === 'promote') {
    const userAdmin = await isAdmin(sock, from, sender);
    const botAdmin = await isBotAdmin(sock, from);
    
    if (!userAdmin && !msg.isOwner) {
      return reply('⚠️ Command ini hanya untuk admin grup!');
    }

    if (!botAdmin) {
      return reply('⚠️ Bot harus menjadi admin untuk menggunakan command ini!');
    }

    if (!msg.quoted && !text.includes('@')) {
      return reply(`Gunakan: ${config.prefix}promote @user\n\nAtau reply pesan user yang ingin dijadikan admin`);
    }

    try {
      let targetJid;

      if (msg.quoted) {
        targetJid = msg.quoted.sender;
      } else {
        const mention = text.match(/@(\d+)/);
        if (mention) {
          targetJid = mention[1] + '@s.whatsapp.net';
        } else {
          return reply('⚠️ User tidak ditemukan');
        }
      }

      await sock.groupParticipantsUpdate(from, [targetJid], 'promote');
      await reply(`✅ Berhasil menjadikan @${targetJid.split('@')[0]} sebagai admin`, { mentions: [targetJid] });
      await react('✅');
    } catch (error) {
      await reply(`❌ Gagal promote: ${error.message}`);
    }
  }

  // Demote from admin
  if (command === 'demote') {
    const userAdmin = await isAdmin(sock, from, sender);
    const botAdmin = await isBotAdmin(sock, from);
    
    if (!userAdmin && !msg.isOwner) {
      return reply('⚠️ Command ini hanya untuk admin grup!');
    }

    if (!botAdmin) {
      return reply('⚠️ Bot harus menjadi admin untuk menggunakan command ini!');
    }

    if (!msg.quoted && !text.includes('@')) {
      return reply(`Gunakan: ${config.prefix}demote @user\n\nAtau reply pesan admin yang ingin di-demote`);
    }

    try {
      let targetJid;

      if (msg.quoted) {
        targetJid = msg.quoted.sender;
      } else {
        const mention = text.match(/@(\d+)/);
        if (mention) {
          targetJid = mention[1] + '@s.whatsapp.net';
        } else {
          return reply('⚠️ User tidak ditemukan');
        }
      }

      await sock.groupParticipantsUpdate(from, [targetJid], 'demote');
      await reply(`✅ Berhasil menurunkan @${targetJid.split('@')[0]} dari admin`, { mentions: [targetJid] });
      await react('✅');
    } catch (error) {
      await reply(`❌ Gagal demote: ${error.message}`);
    }
  }

  // Group Info
  if (command === 'groupinfo' || command === 'infogroup') {
    try {
      await react('ℹ️');

      const groupData = await getGroupData(sock, from);
      
      const infoText = `
ℹ️ *INFO GRUP*

📝 Nama: ${groupData.subject}
🆔 ID: ${groupData.id.split('@')[0]}
👑 Owner: @${groupData.owner.split('@')[0]}
👥 Members: ${groupData.participants}
📅 Dibuat: ${groupData.creation}

📖 Deskripsi:
${groupData.desc}
      `.trim();

      await sock.sendMessage(from, {
        text: infoText,
        mentions: [groupData.owner]
      });
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  }
}

module.exports = {
  handler,
  isAdmin,
  isBotAdmin,
  getGroupData,
  commands: ['hidetag', 'ht', 'tagall', 'add', 'kick', 'promote', 'demote', 'groupinfo', 'infogroup']
};