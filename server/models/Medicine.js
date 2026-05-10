const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  medicineName: {
    type: String,
    required: [true, 'Medicine name is required'],
    trim: true
  },
  dosage: {
    type: String,
    required: [true, 'Dosage is required'],
    trim: true
  },
  frequency: {
    type: String,
    enum: ['once', 'twice', 'thrice', 'custom'],
    default: 'once'
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date
  },
  prescriptionUrl: {
    type: String,
    default: ''
  },
  prescriptionNotes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  reminderTimes: [{
    type: String // "HH:mm" format
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  archivedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

medicineSchema.index({ userId: 1, isActive: 1 });

module.exports = mongoose.model('Medicine', medicineSchema);
