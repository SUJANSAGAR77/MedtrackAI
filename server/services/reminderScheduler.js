const cron = require('node-cron');
const Medicine = require('../models/Medicine');
const AdherenceLog = require('../models/AdherenceLog');

/**
 * Reminder Scheduler
 * Runs every minute and creates pending adherence log entries
 * for doses that are scheduled within the current minute window.
 */
const startReminderScheduler = () => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const currentHour = String(now.getHours()).padStart(2, '0');
      const currentMinute = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${currentHour}:${currentMinute}`;

      // Find all active medicines with a reminder at this time
      const medicines = await Medicine.find({
        isActive: true,
        reminderTimes: currentTime,
        startDate: { $lte: now },
        $or: [
          { endDate: null },
          { endDate: { $gte: now } }
        ]
      });

      if (medicines.length === 0) return;

      // Create pending adherence logs for each
      for (const med of medicines) {
        const scheduledTime = new Date(now);
        scheduledTime.setSeconds(0, 0);

        // Check if a log already exists for this exact schedule
        const existing = await AdherenceLog.findOne({
          userId: med.userId,
          medicineId: med._id,
          scheduledTime
        });

        if (!existing) {
          await AdherenceLog.create({
            userId: med.userId,
            medicineId: med._id,
            scheduledTime,
            status: 'pending'
          });
          console.log(`⏰ Created reminder: ${med.medicineName} for user ${med.userId} at ${currentTime}`);
        }
      }
    } catch (error) {
      console.error('Reminder scheduler error:', error.message);
    }
  });

  console.log('📅 Reminder scheduler started (runs every minute)');

  // Also run a daily job at midnight to mark past pending doses as missed
  cron.schedule('0 0 * * *', async () => {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(23, 59, 59, 999);

      const result = await AdherenceLog.updateMany(
        {
          status: 'pending',
          scheduledTime: { $lte: yesterday }
        },
        { status: 'missed' }
      );

      if (result.modifiedCount > 0) {
        console.log(`🔴 Marked ${result.modifiedCount} overdue pending doses as missed`);
      }
    } catch (error) {
      console.error('Missed dose cleanup error:', error.message);
    }
  });

  console.log('🧹 Missed dose cleanup scheduled (runs at midnight)');
};

module.exports = { startReminderScheduler };
