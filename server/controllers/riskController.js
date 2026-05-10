const RiskAnalysis = require('../models/RiskAnalysis');
const { calculateAdherenceScore, getRiskHistory } = require('../services/predictionEngine');

exports.getRiskScore = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user._id;
    if (userId !== req.user._id.toString() && !['doctor', 'admin', 'caregiver'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const result = await calculateAdherenceScore(userId);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
};

exports.getRiskHistory = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user._id;
    const days = parseInt(req.query.days) || 30;
    const history = await getRiskHistory(userId, days);
    res.json({ success: true, history });
  } catch (error) { next(error); }
};

exports.recalculateRisk = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user._id;
    const result = await calculateAdherenceScore(userId);
    res.json({ success: true, message: 'Risk recalculated', ...result });
  } catch (error) { next(error); }
};
