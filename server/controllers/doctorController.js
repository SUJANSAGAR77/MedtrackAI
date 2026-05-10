const User = require('../models/User');
const AdherenceLog = require('../models/AdherenceLog');
const Medicine = require('../models/Medicine');
const { calculateAdherenceScore } = require('../services/predictionEngine');

exports.getPatients = async (req, res, next) => {
  try {
    const patients = await User.find({ role: 'patient', isActive: true }).select('-password');
    const result = [];
    for (const p of patients) {
      const score = await calculateAdherenceScore(p._id);
      result.push({ ...p.toObject(), ...score });
    }
    result.sort((a, b) => a.adherenceScore - b.adherenceScore);
    res.json({ success: true, patients: result });
  } catch (error) { next(error); }
};

exports.getPatientAdherence = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const score = await calculateAdherenceScore(userId);
    const medicines = await Medicine.find({ userId, isActive: true });
    const recentLogs = await AdherenceLog.find({ userId })
      .sort({ scheduledTime: -1 }).limit(50)
      .populate('medicineId', 'medicineName dosage');
    res.json({ success: true, ...score, medicines, recentLogs });
  } catch (error) { next(error); }
};

exports.getHighRiskPatients = async (req, res, next) => {
  try {
    const patients = await User.find({ role: 'patient', isActive: true });
    const highRisk = [];
    for (const p of patients) {
      const score = await calculateAdherenceScore(p._id);
      if (score.riskLevel === 'high' || score.riskLevel === 'medium') {
        highRisk.push({ ...p.toObject(), ...score });
      }
    }
    highRisk.sort((a, b) => a.adherenceScore - b.adherenceScore);
    res.json({ success: true, patients: highRisk });
  } catch (error) { next(error); }
};
