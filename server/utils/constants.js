/**
 * Application Constants
 */

const RISK_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
};

const DOSE_STATUS = {
  TAKEN: 'taken',
  MISSED: 'missed',
  DELAYED: 'delayed',
  PENDING: 'pending'
};

const FREQUENCIES = {
  ONCE: 'once',
  TWICE: 'twice',
  THRICE: 'thrice',
  CUSTOM: 'custom'
};

const ROLES = {
  PATIENT: 'patient',
  CAREGIVER: 'caregiver',
  DOCTOR: 'doctor',
  ADMIN: 'admin'
};

const RISK_THRESHOLDS = {
  LOW_MIN: 80,
  MEDIUM_MIN: 50,
  CONSECUTIVE_MISS_PENALTY: 3,
  DELAY_FREQUENCY_THRESHOLD: 0.3,
  TREND_CHANGE_THRESHOLD: 5
};

module.exports = { RISK_LEVELS, DOSE_STATUS, FREQUENCIES, ROLES, RISK_THRESHOLDS };
