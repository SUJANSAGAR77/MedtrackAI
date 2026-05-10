/**
 * Adherence Calculator Utilities
 */

/**
 * Calculate adherence percentage from logs
 */
const calculatePercentage = (logs) => {
  if (!logs || logs.length === 0) return 100;
  
  const nonPending = logs.filter(l => l.status !== 'pending');
  if (nonPending.length === 0) return 100;

  const taken = nonPending.filter(l => l.status === 'taken').length;
  const delayed = nonPending.filter(l => l.status === 'delayed').length;
  
  return Math.round(((taken + delayed * 0.5) / nonPending.length) * 100);
};

/**
 * Get risk level from adherence score
 */
const getRiskLevel = (score) => {
  if (score > 80) return 'low';
  if (score >= 50) return 'medium';
  return 'high';
};

/**
 * Format time string for display
 */
const formatTime = (timeStr) => {
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${m} ${ampm}`;
};

module.exports = { calculatePercentage, getRiskLevel, formatTime };
