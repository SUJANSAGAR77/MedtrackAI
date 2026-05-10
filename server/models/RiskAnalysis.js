const mongoose = require('mongoose');

const riskAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  adherenceScore: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true
  },
  trend: {
    type: String,
    enum: ['improving', 'stable', 'declining'],
    default: 'stable'
  },
  signals: {
    delayedDoseFrequency: { type: Number, default: 0 },
    consecutiveMisses: { type: Number, default: 0 },
    timeOfDayPattern: { type: String, default: '' },
    totalScheduled: { type: Number, default: 0 },
    totalTaken: { type: Number, default: 0 },
    totalMissed: { type: Number, default: 0 },
    totalDelayed: { type: Number, default: 0 }
  },
  calculatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

riskAnalysisSchema.index({ userId: 1, calculatedAt: -1 });

module.exports = mongoose.model('RiskAnalysis', riskAnalysisSchema);
