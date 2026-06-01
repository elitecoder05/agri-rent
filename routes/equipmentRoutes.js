const express = require('express');
const {
  listEquipment,
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  updateEquipmentStatus,
} = require('../controllers/equipmentController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', listEquipment);
router.get('/:id', getEquipment);
router.post('/', protect, requireRole('owner', 'admin'), createEquipment);
router.put('/:id', protect, requireRole('owner', 'admin'), updateEquipment);
router.delete('/:id', protect, requireRole('owner', 'admin'), deleteEquipment);
router.patch('/:id/status', protect, requireRole('owner', 'admin'), updateEquipmentStatus);

module.exports = router;
