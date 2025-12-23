const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const moment = require('moment-timezone');
const config = require('../config');

const BACKUP_DIR = './backups';
const DATABASE_DIR = './database';

// Pastikan folder backup ada
fs.ensureDirSync(BACKUP_DIR);

/**
 * Buat backup database
 */
async function createBackup() {
  try {
    const timestamp = moment().format('YYYY-MM-DD_HH-mm-ss');
    const backupName = `backup_${timestamp}.zip`;
    const backupPath = path.join(BACKUP_DIR, backupName);

    console.log(chalk.cyan('\n💾 Memulai backup...'));

    // Copy database folder ke backup
    const tempBackupDir = path.join(BACKUP_DIR, `temp_${timestamp}`);
    await fs.ensureDir(tempBackupDir);

    // Backup database
    if (await fs.pathExists(DATABASE_DIR)) {
      await fs.copy(DATABASE_DIR, path.join(tempBackupDir, 'database'));
    }

    // Backup session (auth saja, tidak semua session)
    const authDir = config.session.authFolder;
    if (await fs.pathExists(authDir)) {
      await fs.copy(authDir, path.join(tempBackupDir, 'auth'));
    }

    // Buat file info backup
    const backupInfo = {
      timestamp: moment().tz(config.timezone).format(),
      files: await getBackupSize(tempBackupDir),
      version: '2.0.0'
    };

    await fs.writeJSON(path.join(tempBackupDir, 'backup-info.json'), backupInfo, { spaces: 2 });

    console.log(chalk.green(`✅ Backup berhasil dibuat: ${backupName}`));

    // Cleanup old backups
    await cleanupOldBackups();

    // Hapus temp directory (dalam implementasi nyata, compress ke zip)
    // Untuk sementara kita rename saja
    await fs.move(tempBackupDir, backupPath.replace('.zip', ''), { overwrite: true });

    return backupPath;
  } catch (error) {
    console.error(chalk.red('❌ Error saat backup:'), error.message);
    throw error;
  }
}

/**
 * Hitung ukuran backup
 */
async function getBackupSize(dir) {
  let size = 0;
  let fileCount = 0;

  async function calculateSize(directory) {
    const items = await fs.readdir(directory);

    for (const item of items) {
      const itemPath = path.join(directory, item);
      const stats = await fs.stat(itemPath);

      if (stats.isDirectory()) {
        await calculateSize(itemPath);
      } else {
        size += stats.size;
        fileCount++;
      }
    }
  }

  await calculateSize(dir);

  return {
    bytes: size,
    readable: formatBytes(size),
    fileCount
  };
}

/**
 * Format bytes ke readable string
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Hapus backup lama (keep only latest 2)
 */
async function cleanupOldBackups() {
  try {
    const backups = await fs.readdir(BACKUP_DIR);
    const backupFiles = backups
      .filter(file => file.startsWith('backup_'))
      .map(file => ({
        name: file,
        path: path.join(BACKUP_DIR, file),
        time: fs.statSync(path.join(BACKUP_DIR, file)).mtime.getTime()
      }))
      .sort((a, b) => b.time - a.time);

    // Hapus semua kecuali 2 terbaru
    if (backupFiles.length > config.backup.maxFiles) {
      const toDelete = backupFiles.slice(config.backup.maxFiles);

      for (const backup of toDelete) {
        await fs.remove(backup.path);
        console.log(chalk.yellow(`🗑️  Menghapus backup lama: ${backup.name}`));
      }
    }
  } catch (error) {
    console.error(chalk.red('❌ Error cleanup backups:'), error.message);
  }
}

/**
 * Restore backup
 */
async function restoreBackup(backupName) {
  try {
    const backupPath = path.join(BACKUP_DIR, backupName);

    if (!await fs.pathExists(backupPath)) {
      throw new Error('Backup tidak ditemukan');
    }

    console.log(chalk.cyan(`\n📥 Restoring backup: ${backupName}`));

    // Restore database
    const dbBackupPath = path.join(backupPath, 'database');
    if (await fs.pathExists(dbBackupPath)) {
      await fs.copy(dbBackupPath, DATABASE_DIR, { overwrite: true });
      console.log(chalk.green('✅ Database restored'));
    }

    // Restore auth
    const authBackupPath = path.join(backupPath, 'auth');
    if (await fs.pathExists(authBackupPath)) {
      await fs.copy(authBackupPath, config.session.authFolder, { overwrite: true });
      console.log(chalk.green('✅ Auth restored'));
    }

    console.log(chalk.green('✅ Restore selesai!'));
  } catch (error) {
    console.error(chalk.red('❌ Error restore backup:'), error.message);
    throw error;
  }
}

/**
 * List semua backup
 */
async function listBackups() {
  try {
    const backups = await fs.readdir(BACKUP_DIR);
    const backupFiles = [];

    for (const file of backups) {
      if (!file.startsWith('backup_')) continue;

      const filePath = path.join(BACKUP_DIR, file);
      const stats = await fs.stat(filePath);

      backupFiles.push({
        name: file,
        size: formatBytes(stats.size),
        date: moment(stats.mtime).format('YYYY-MM-DD HH:mm:ss')
      });
    }

    return backupFiles.sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    console.error(chalk.red('❌ Error list backups:'), error.message);
    return [];
  }
}

/**
 * Setup auto backup
 */
function setupAutoBackup() {
  if (!config.features.autoBackup) {
    console.log(chalk.yellow('⚠️  Auto backup disabled'));
    return;
  }

  const intervalMs = config.backup.interval * 60 * 1000; // convert to milliseconds

  console.log(chalk.cyan(`⏰ Auto backup setiap ${config.backup.interval} menit`));

  setInterval(async () => {
    console.log(chalk.cyan('\n⏰ Auto backup dimulai...'));
    try {
      await createBackup();
    } catch (error) {
      console.error(chalk.red('❌ Auto backup gagal:'), error.message);
    }
  }, intervalMs);

  // Buat backup pertama setelah 1 menit
  setTimeout(async () => {
    console.log(chalk.cyan('\n⏰ Initial backup...'));
    await createBackup();
  }, 60000);
}

module.exports = {
  createBackup,
  restoreBackup,
  listBackups,
  setupAutoBackup,
  cleanupOldBackups
};