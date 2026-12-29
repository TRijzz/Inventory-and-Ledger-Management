const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

async function run() {
  const username = process.argv[2];
  const newPassword = process.argv[3];

  if (!username || !newPassword) {
    console.error('Usage: node src/scripts/reset-admin-password.js <username> <new-password>');
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/inventory';
  await mongoose.connect(uri);

  try {
    const user = await User.findOne({ username: username.trim().toLowerCase() }).select('+passwordHash');
    if (!user) {
      console.error(`User "${username}" not found.`);
      process.exit(1);
    }

    if (newPassword.length < 8) {
      console.error('Password must be at least 8 characters.');
      process.exit(1);
    }

    user.passwordHash = await User.hashPassword(newPassword);
    user.passwordChangedAt = new Date();
    await user.save();

    await AuditLog.create({
      action: 'backup_reset',
      username: user.username,
      ip: 'server-script',
      success: true,
    });

    console.log(`Password successfully reset for admin user "${user.username}".`);
  } catch (err) {
    console.error('Error resetting password:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

run();
