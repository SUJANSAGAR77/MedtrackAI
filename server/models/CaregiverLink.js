const mongoose = require('mongoose');

const caregiverLinkSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  caregiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  linkedAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'revoked'],
    default: 'active'
  }
}, {
  timestamps: true
});

caregiverLinkSchema.index({ caregiverId: 1, status: 1 });
caregiverLinkSchema.index({ patientId: 1, status: 1 });

module.exports = mongoose.model('CaregiverLink', caregiverLinkSchema);
