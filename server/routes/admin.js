const router = require('express').Router();
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { getStats, getUsers, deactivateUser, activateUser } = require('../controllers/adminController');

router.use(auth, roleGuard('admin'));
router.get('/stats', getStats);
router.get('/users', getUsers);
router.patch('/users/:id/deactivate', deactivateUser);
router.patch('/users/:id/activate', activateUser);

module.exports = router;
