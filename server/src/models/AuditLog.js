const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  action: { type: String, required: true },
  username: { type: String, required: true },
  ip: { type: String, default: '' },
  success: { type: Boolean, default: true },
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
