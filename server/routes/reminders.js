const router = require('express').Router();
const auth = require('../middleware/auth');
const Medicine = require('../models/Medicine');
const AdherenceLog = require('../models/AdherenceLog');

// @desc    Get today's reminders for the logged-in user
// @route   GET /api/reminders/today
router.get('/today', auth, async (req, res, next) => {
  try {
    const medicines = await Medicine.find({
      userId: req.user._id,
      isActive: true,
      startDate: { $lte: new Date() },
      $or: [{ endDate: null }, { endDate: { $gte: new Date() } }]
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const reminders = [];
    for (const med of medicines) {
      for (const time of med.reminderTimes) {
        const [h, m] = time.split(':');
        const scheduledTime = new Date(today);
        scheduledTime.setHours(parseInt(h), parseInt(m), 0, 0);

        // Check if there's an existing adherence log
        const log = await AdherenceLog.findOne({
          userId: req.user._id,
          medicineId: med._id,
          scheduledTime
        });

        reminders.push({
          medicineId: med._id,
          medicineName: med.medicineName,
          dosage: med.dosage,
          scheduledTime: scheduledTime.toISOString(),
          time,
          status: log?.status || 'pending',
          logId: log?._id || null
        });
      }
    }

    // Sort by scheduled time
    reminders.sort((a, b) => new Date(a.scheduledTime) - new Date(b.scheduledTime));

    res.json({ success: true, count: reminders.length, reminders });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
