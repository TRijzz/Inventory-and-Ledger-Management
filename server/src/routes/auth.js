const express = require('express');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { COOKIE_NAME, signToken, cookieOptions, requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in a few minutes.' },
});

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many recovery attempts. Try again in 15 minutes.' },
});

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L

function generateRecoveryCode() {
  let code = '';
  const bytes = crypto.randomBytes(12);
  for (let i = 0; i < 12; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}`;
}

async function createAndHashCodes() {
  const plainCodes = [];
  const hashedCodes = [];
  for (let i = 0; i < 10; i++) {
    const code = generateRecoveryCode();
    plainCodes.push(code);
    const normalized = code.toUpperCase().replace(/[-\s]/g, '');
    const hash = await bcrypt.hash(normalized, 10);
    hashedCodes.push({ hash, used: false });
  }
  return { plainCodes, hashedCodes };
}

router.post('/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  const user = await User.findOne({ username: username.trim().toLowerCase() }).select('+passwordHash');
  const ok = user && user.active && (await user.verifyPassword(password));
  if (!ok) return res.status(401).json({ error: 'Invalid username or password' });

  // Check pending recovery notice
  const notice = user.pendingRecoveryNotice;
  if (notice) {
    user.pendingRecoveryNotice = undefined;
    await user.save();
  }

  res.cookie(COOKIE_NAME, signToken(user), cookieOptions());
  res.json({
    user: user.toPublic(),
    needsRecoveryCodes: user.role === 'Owner' && (!user.recoveryCodes || user.recoveryCodes.length === 0),
    pendingRecoveryNotice: notice || null,
  });
});

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user.toPublic() }));

// POST /api/auth/recovery-codes — generate recovery codes for Owner
router.post('/recovery-codes', requireAuth, requireRole('Owner'), async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user.recoveryCodes && user.recoveryCodes.length > 0) {
    return res.status(400).json({ error: 'Recovery codes already generated. Use regenerate if needed.' });
  }
  const { plainCodes, hashedCodes } = await createAndHashCodes();
  user.recoveryCodes = hashedCodes;
  user.recoveryCodesGeneratedAt = new Date();
  await user.save();

  await AuditLog.create({
    action: 'code_generation',
    username: user.username,
    ip: req.ip || '',
    success: true,
  });

  res.json({ codes: plainCodes });
});

// POST /api/auth/recovery-codes/regenerate — regenerate recovery codes (requires current password)
router.post('/recovery-codes/regenerate', requireAuth, requireRole('Owner'), async (req, res) => {
  const { currentPassword } = req.body || {};
  if (!currentPassword) return res.status(400).json({ error: 'Current password is required to regenerate codes' });

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await user.verifyPassword(currentPassword))) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }

  const { plainCodes, hashedCodes } = await createAndHashCodes();
  user.recoveryCodes = hashedCodes;
  user.recoveryCodesGeneratedAt = new Date();
  await user.save();

  await AuditLog.create({
    action: 'code_regeneration',
    username: user.username,
    ip: req.ip || '',
    success: true,
  });

  res.json({ codes: plainCodes });
});

// POST /api/auth/forgot-password — reset password using recovery code
router.post('/forgot-password', resetLimiter, async (req, res) => {
  const { username, code, newPassword } = req.body || {};
  const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase() : '';
  const cleanCode = typeof code === 'string' ? code.trim().toUpperCase().replace(/[-\s]/g, '') : '';
  const ip = req.ip || '';

  if (!cleanUsername || !cleanCode || !newPassword) {
    await AuditLog.create({ action: 'password_reset_fail', username: cleanUsername || 'unknown', ip, success: false });
    return res.status(400).json({ error: 'Invalid username or recovery code' });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }

  const user = await User.findOne({ username: cleanUsername }).select('+passwordHash');
  if (!user || !user.active || !user.recoveryCodes || user.recoveryCodes.length === 0) {
    await AuditLog.create({ action: 'password_reset_fail', username: cleanUsername, ip, success: false });
    return res.status(400).json({ error: 'Invalid username or recovery code' });
  }

  let matchFound = false;
  for (const rc of user.recoveryCodes) {
    if (!rc.used) {
      const matches = await bcrypt.compare(cleanCode, rc.hash);
      if (matches) {
        rc.used = true;
        rc.usedAt = new Date();
        matchFound = true;
        break;
      }
    }
  }

  if (!matchFound) {
    await AuditLog.create({ action: 'password_reset_fail', username: cleanUsername, ip, success: false });
    return res.status(400).json({ error: 'Invalid username or recovery code' });
  }

  user.passwordHash = await User.hashPassword(newPassword);
  user.passwordChangedAt = new Date();
  user.pendingRecoveryNotice = `Your password was changed on ${new Date().toLocaleDateString()} using a recovery code.`;
  await user.save();

  await AuditLog.create({ action: 'password_reset_success', username: cleanUsername, ip, success: true });

  res.json({ ok: true, message: 'Password changed. Please sign in.' });
});

// There is no public signup. Admins create accounts.
router.post('/password', requireAuth, async (req, res) => {
  const { current, next } = req.body || {};
  if (typeof current !== 'string' || typeof next !== 'string') return res.status(400).json({ error: 'Enter your current and new password' });
  if (next.length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters' });
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await user.verifyPassword(current))) return res.status(400).json({ error: 'Current password is incorrect' });
  user.passwordHash = await User.hashPassword(next);
  user.passwordChangedAt = new Date();
  await user.save();
  res.json({ ok: true });
});

router.patch('/me', requireAuth, async (req, res) => {
  if (req.body.displayName) {
    req.user.displayName = req.body.displayName;
    await req.user.save();
  }
  res.json({ user: req.user.toPublic() });
});

router.get('/users', requireAuth, requireRole('Owner'), async (req, res) => {
  const users = await User.find().sort({ username: 1 });
  res.json({ users: users.map((u) => u.toPublic()) });
});

router.post('/users', requireAuth, requireRole('Owner'), async (req, res) => {
  const { username, password, role, displayName } = req.body || {};
  if (typeof username !== 'string' || username.trim().length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  if (role && !['Owner', 'manager', 'staff'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }
  const user = await User.create({
    username,
    displayName,
    role: role || 'staff',
    passwordHash: await User.hashPassword(password),
  });
  res.status(201).json({ user: user.toPublic() });
});

router.patch('/users/:id', requireAuth, requireRole('Owner'), async (req, res) => {
  const update = {};
  if (req.body.role) {
    if (!['Owner', 'manager', 'staff'].includes(req.body.role)) return res.status(400).json({ error: 'Invalid role' });
    update.role = req.body.role;
  }
  if (typeof req.body.active === 'boolean') update.active = req.body.active;
  if (String(req.user._id) === req.params.id && (update.active === false || (update.role && update.role !== 'Owner'))) {
    return res.status(400).json({ error: 'You cannot demote or deactivate your own account' });
  }
  if (req.body.password) {
    if (req.body.password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
    update.passwordHash = await User.hashPassword(req.body.password);
    update.passwordChangedAt = new Date();
  }
  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user: user.toPublic() });
});

router.moduleName = 'auth';
module.exports = router;
