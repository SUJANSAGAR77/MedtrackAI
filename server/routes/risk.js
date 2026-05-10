const router = require('express').Router();
const auth = require('../middleware/auth');
const { getRiskScore, getRiskHistory, recalculateRisk } = require('../controllers/riskController');

router.use(auth);
router.get('/score/:userId?', getRiskScore);
router.get('/history/:userId?', getRiskHistory);
router.post('/recalculate/:userId?', recalculateRisk);

module.exports = router;
