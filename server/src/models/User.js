const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const recoveryCodeSchema = new mongoose.Schema({
  hash: { type: String, required: true },
  used: { type: Boolean, default: false },
  usedAt: { type: Date },
});

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true, minlength: 3, maxlength: 40 },
    displayName: { type: String, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['Owner', 'manager', 'staff'], default: 'staff' },
    active: { type: Boolean, default: true },
    recoveryCodes: [recoveryCodeSchema],
    recoveryCodesGeneratedAt: { type: Date },
    pendingRecoveryNotice: { type: String },
    passwordChangedAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.methods.verifyPassword = function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.statics.hashPassword = function (password) {
  return bcrypt.hash(password, 12);
};

userSchema.statics.hashRecoveryCode = function (code) {
  return bcrypt.hash(code, 10);
};

userSchema.methods.toPublic = function () {
  return {
    id: this._id,
    username: this.username,
    displayName: this.displayName || this.username,
    role: this.role,
    active: this.active,
    hasRecoveryCodes: !!(this.recoveryCodes && this.recoveryCodes.length > 0),
    unusedRecoveryCount: this.recoveryCodes ? this.recoveryCodes.filter(c => !c.used).length : 0,
    pendingRecoveryNotice: this.pendingRecoveryNotice || null,
  };
};

module.exports = mongoose.model('User', userSchema);
