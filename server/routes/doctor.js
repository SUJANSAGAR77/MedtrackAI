const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { getPatients, getPatientAdherence, getHighRiskPatients } = require('../controllers/doctorController');

router.use(auth, roleGuard('doctor', 'admin', 'caregiver'));
router.get('/patients', getPatients);
router.get('/patient/:id/adherence', getPatientAdherence);
router.get('/high-risk', getHighRiskPatients);

module.exports = router;
