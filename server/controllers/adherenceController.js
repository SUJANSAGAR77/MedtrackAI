const AdherenceLog = require('../models/AdherenceLog');
const Medicine = require('../models/Medicine');
const { calculateAdherenceScore } = require('../services/predictionEngine');

// @desc    Log a dose status
// @route   POST /api/adherence/log
exports.logDose = async (req, res, next) => {
  try {
    const { medicineId, scheduledTime, status, takenTime, notes } = req.body;

    let delayMinutes = 0;
    if (status === 'delayed' && takenTime && scheduledTime) {
      delayMinutes = Math.round(
        (new Date(takenTime) - new Date(scheduledTime)) / 60000
      );
    }

    // Check if log already exists for this schedule
    let log = await AdherenceLog.findOne({
      userId: req.user._id,
      medicineId,
      scheduledTime: new Date(scheduledTime)
    });

    if (log) {
      log.status = status;
      log.takenTime = takenTime ? new Date(takenTime) : null;
      log.delayMinutes = delayMinutes;
      log.notes = notes || log.notes;
      await log.save();
    } else {
      log = await AdherenceLog.create({
        userId: req.user._id,
        medicineId,
        scheduledTime: new Date(scheduledTime),
        takenTime: takenTime ? new Date(takenTime) : null,
        status,
        delayMinutes,
        notes
      });
    }

    res.status(201).json({ success: true, log });
  } catch (error) {
    next(error);
  }
};

// @desc    Get today's adherence
// @route   GET /api/adherence/daily
exports.getDailyAdherence = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const logs = await AdherenceLog.find({
      userId: req.user._id,
      scheduledTime: { $gte: today, $lt: tomorrow }
    }).populate('medicineId', 'medicineName dosage');

    const total = logs.length;
    const taken = logs.filter(l => l.status === 'taken').length;
    const missed = logs.filter(l => l.status === 'missed').length;
    const delayed = logs.filter(l => l.status === 'delayed').length;
    const pending = logs.filter(l => l.status === 'pending').length;

    res.json({
      success: true,
      daily: { total, taken, missed, delayed, pending, logs }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get weekly adherence
// @route   GET /api/adherence/weekly
exports.getWeeklyAdherence = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    weekAgo.setHours(0, 0, 0, 0);

    const logs = await AdherenceLog.find({
      userId: req.user._id,
      scheduledTime: { $gte: weekAgo, $lte: today },
      status: { $ne: 'pending' }
    });

    // Group by day
    const days = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      days[key] = { taken: 0, missed: 0, delayed: 0, total: 0 };
    }

    logs.forEach(log => {
      const key = log.scheduledTime.toISOString().split('T')[0];
      if (days[key]) {
        days[key][log.status]++;
        days[key].total++;
      }
    });

    const weeklyData = Object.entries(days).map(([date, data]) => ({
      date,
      ...data,
      adherence: data.total > 0
        ? Math.round(((data.taken + data.delayed * 0.5) / data.total) * 100)
        : 100
    }));

    res.json({ success: true, weekly: weeklyData });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly adherence (calendar)
// @route   GET /api/adherence/monthly
exports.getMonthlyAdherence = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const m = parseInt(month) || new Date().getMonth();
    const y = parseInt(year) || new Date().getFullYear();

    const startDate = new Date(y, m, 1);
    const endDate = new Date(y, m + 1, 0, 23, 59, 59, 999);

    const logs = await AdherenceLog.find({
      userId: req.user._id,
      scheduledTime: { $gte: startDate, $lte: endDate },
      status: { $ne: 'pending' }
    });

    const days = {};
    logs.forEach(log => {
      const key = log.scheduledTime.toISOString().split('T')[0];
      if (!days[key]) days[key] = { taken: 0, missed: 0, delayed: 0, total: 0 };
      days[key][log.status]++;
      days[key].total++;
    });

    const monthlyData = Object.entries(days).map(([date, data]) => ({
      date,
      ...data,
      adherence: data.total > 0
        ? Math.round(((data.taken + data.delayed * 0.5) / data.total) * 100)
        : 100
    }));

    res.json({ success: true, monthly: monthlyData });
  } catch (error) {
    next(error);
  }
};

// @desc    Get streak count
// @route   GET /api/adherence/streak
exports.getStreak = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    let streak = 0;
    let checkDate = new Date(today);

    while (true) {
      const dayStart = new Date(checkDate);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(checkDate);
      dayEnd.setHours(23, 59, 59, 999);

      const logs = await AdherenceLog.find({
        userId: req.user._id,
        scheduledTime: { $gte: dayStart, $lte: dayEnd },
        status: { $ne: 'pending' }
      });

      if (logs.length === 0) {
        // No scheduled doses for this day, skip but don't break
        checkDate.setDate(checkDate.getDate() - 1);
        // But limit check to 90 days
        if ((today - checkDate) / 86400000 > 90) break;
        continue;
      }

      const allTaken = logs.every(l => l.status === 'taken' || l.status === 'delayed');
      if (allTaken) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    res.json({ success: true, streak });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current adherence score
// @route   GET /api/adherence/score
exports.getAdherenceScore = async (req, res, next) => {
  try {
    const result = await calculateAdherenceScore(req.user._id);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};
