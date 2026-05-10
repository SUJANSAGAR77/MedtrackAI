const AdherenceLog = require('../models/AdherenceLog');
const RiskAnalysis = require('../models/RiskAnalysis');

/**
 * Rule-based Adherence Prediction Engine
 *
 * Scoring Algorithm:
 * 1. Base score = (taken + 0.5 * delayed) / total_scheduled * 100
 * 2. Modifiers:
 *    - Consecutive misses (3+) = -10 points
 *    - High delay frequency (>30%) = -5 points
 *    - Declining trend = -5 points, Improving = +5 points
 *    - Consistent time-of-day miss pattern = -3 points
 * 3. Classification:
 *    - > 80%: Low Risk
 *    - 50-80%: Medium Risk
 *    - < 50%: High Risk
 */

const calculateAdherenceScore = async (userId) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const logs = await AdherenceLog.find({
    userId,
    scheduledTime: { $gte: thirtyDaysAgo },
    status: { $ne: 'pending' }
  }).sort({ scheduledTime: -1 });

  if (logs.length === 0) {
    return {
      adherenceScore: 100,
      riskLevel: 'low',
      trend: 'stable',
      signals: {
        delayedDoseFrequency: 0,
        consecutiveMisses: 0,
        timeOfDayPattern: '',
        totalScheduled: 0,
        totalTaken: 0,
        totalMissed: 0,
        totalDelayed: 0
      }
    };
  }

  const totalScheduled = logs.length;
  const totalTaken = logs.filter(l => l.status === 'taken').length;
  const totalMissed = logs.filter(l => l.status === 'missed').length;
  const totalDelayed = logs.filter(l => l.status === 'delayed').length;

  // 1. Base score
  let baseScore = ((totalTaken + totalDelayed * 0.5) / totalScheduled) * 100;

  // 2. Consecutive misses
  let maxConsecutiveMisses = 0;
  let currentStreak = 0;
  for (const log of logs) {
    if (log.status === 'missed') {
      currentStreak++;
      maxConsecutiveMisses = Math.max(maxConsecutiveMisses, currentStreak);
    } else {
      currentStreak = 0;
    }
  }

  if (maxConsecutiveMisses >= 3) {
    baseScore -= 10;
  }

  // 3. Delay frequency
  const delayedDoseFrequency = totalScheduled > 0 ? totalDelayed / totalScheduled : 0;
  if (delayedDoseFrequency > 0.3) {
    baseScore -= 5;
  }

  // 4. Trend analysis (compare last 2 weeks vs previous 2 weeks)
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const recentLogs = logs.filter(l => l.scheduledTime >= twoWeeksAgo);
  const olderLogs = logs.filter(l => l.scheduledTime < twoWeeksAgo);

  let trend = 'stable';
  if (recentLogs.length > 0 && olderLogs.length > 0) {
    const recentScore =
      ((recentLogs.filter(l => l.status === 'taken').length +
        recentLogs.filter(l => l.status === 'delayed').length * 0.5) /
        recentLogs.length) *
      100;

    const olderScore =
      ((olderLogs.filter(l => l.status === 'taken').length +
        olderLogs.filter(l => l.status === 'delayed').length * 0.5) /
        olderLogs.length) *
      100;

    if (recentScore - olderScore > 5) {
      trend = 'improving';
      baseScore += 5;
    } else if (olderScore - recentScore > 5) {
      trend = 'declining';
      baseScore -= 5;
    }
  }

  // 5. Time-of-day patterns
  const missedByHour = {};
  logs
    .filter(l => l.status === 'missed')
    .forEach(l => {
      const hour = new Date(l.scheduledTime).getHours();
      const period =
        hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
      missedByHour[period] = (missedByHour[period] || 0) + 1;
    });

  let timeOfDayPattern = '';
  const maxMissPeriod = Object.entries(missedByHour).sort(
    (a, b) => b[1] - a[1]
  )[0];
  if (maxMissPeriod && maxMissPeriod[1] >= 3) {
    timeOfDayPattern = maxMissPeriod[0];
    baseScore -= 3;
  }

  // Clamp score
  const adherenceScore = Math.max(0, Math.min(100, Math.round(baseScore * 10) / 10));

  // Classify risk
  let riskLevel;
  if (adherenceScore > 80) riskLevel = 'low';
  else if (adherenceScore >= 50) riskLevel = 'medium';
  else riskLevel = 'high';

  const signals = {
    delayedDoseFrequency: Math.round(delayedDoseFrequency * 100),
    consecutiveMisses: maxConsecutiveMisses,
    timeOfDayPattern,
    totalScheduled,
    totalTaken,
    totalMissed,
    totalDelayed
  };

  // Save to database
  await RiskAnalysis.create({
    userId,
    adherenceScore,
    riskLevel,
    trend,
    signals,
    calculatedAt: new Date()
  });

  return { adherenceScore, riskLevel, trend, signals };
};

/**
 * Get risk history for a user
 */
const getRiskHistory = async (userId, days = 30) => {
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - days);

  return await RiskAnalysis.find({
    userId,
    calculatedAt: { $gte: sinceDate }
  }).sort({ calculatedAt: -1 });
};

module.exports = { calculateAdherenceScore, getRiskHistory };
