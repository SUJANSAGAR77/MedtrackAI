const mongoose = require('mongoose');

const adherenceLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  scheduledTime: {
    type: Date,
    required: true
  },
  takenTime: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['taken', 'missed', 'delayed', 'pending'],
    default: 'pending'
  },
  delayMinutes: {
    type: Number,
    default: 0
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 200
  }
}, {
  timestamps: true
});

adherenceLogSchema.index({ userId: 1, scheduledTime: -1 });
adherenceLogSchema.index({ userId: 1, medicineId: 1, scheduledTime: -1 });

module.exports = mongoose.model('AdherenceLog', adherenceLogSchema);
