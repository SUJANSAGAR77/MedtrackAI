const User = require('../models/User');
const AdherenceLog = require('../models/AdherenceLog');
const Medicine = require('../models/Medicine');
const RiskAnalysis = require('../models/RiskAnalysis');

exports.getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ isActive: true });
    const byRole = await User.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);
    const totalMedicines = await Medicine.countDocuments({ isActive: true });
    const totalLogs = await AdherenceLog.countDocuments({ status: { $ne: 'pending' } });
    const takenLogs = await AdherenceLog.countDocuments({ status: 'taken' });
    const avgAdherence = totalLogs > 0 ? Math.round((takenLogs / totalLogs) * 100) : 0;

    const highRiskCount = await RiskAnalysis.aggregate([
      { $sort: { userId: 1, calculatedAt: -1 } },
      { $group: { _id: '$userId', riskLevel: { $first: '$riskLevel' } } },
      { $match: { riskLevel: 'high' } },
      { $count: 'total' }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers, byRole, totalMedicines, totalLogs,
        avgAdherence,
        highRiskCount: highRiskCount[0]?.total || 0
      }
    });
  } catch (error) { next(error); }
};

exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
    const users = await User.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    const total = await User.countDocuments(query);
    res.json({ success: true, users, total, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

exports.deactivateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deactivated' });
  } catch (error) { next(error); }
};

exports.activateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User activated' });
  } catch (error) { next(error); }
};
