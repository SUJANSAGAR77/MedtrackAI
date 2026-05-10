const router = require('express').Router();

router.use('/auth', require('./auth'));
router.use('/medicines', require('./medicines'));
router.use('/adherence', require('./adherence'));
router.use('/reminders', require('./reminders'));
router.use('/risk', require('./risk'));
router.use('/caregiver', require('./caregiver'));
router.use('/doctor', require('./doctor'));
router.use('/admin', require('./admin'));

module.exports = router;
