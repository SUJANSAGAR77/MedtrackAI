const router = require('express').Router();
const auth = require('../middleware/auth');
const { addMedicine, getMedicines, getArchivedMedicines, getMedicine, updateMedicine, archiveMedicine, deleteMedicine } = require('../controllers/medicineController');

router.use(auth);
router.post('/', addMedicine);
router.get('/', getMedicines);
router.get('/archived', getArchivedMedicines);
router.get('/:id', getMedicine);
router.put('/:id', updateMedicine);
router.patch('/:id/archive', archiveMedicine);
router.delete('/:id', deleteMedicine);

module.exports = router;
