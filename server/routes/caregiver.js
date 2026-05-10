const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { linkPatient, getLinkedPatients, revokeLink } = require('../controllers/caregiverController');

router.use(auth, roleGuard('caregiver', 'doctor'));
router.post('/link', linkPatient);
router.get('/patients', getLinkedPatients);
router.delete('/link/:id', revokeLink);

module.exports = router;
