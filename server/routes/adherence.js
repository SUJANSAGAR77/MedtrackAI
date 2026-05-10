const router = require('express').Router();
const auth = require('../middleware/auth');
const { logDose, getDailyAdherence, getWeeklyAdherence, getMonthlyAdherence, getStreak, getAdherenceScore } = require('../controllers/adherenceController');

router.use(auth);
router.post('/log', logDose);
router.get('/daily', getDailyAdherence);
router.get('/weekly', getWeeklyAdherence);
router.get('/monthly', getMonthlyAdherence);
router.get('/streak', getStreak);
router.get('/score', getAdherenceScore);

module.exports = router;
