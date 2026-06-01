const express = require('express');
const {
  getSummary,
  listUsers,
  listEquipment,
  listBookings,
} = require('../controllers/adminController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(protect, requireRole('admin'));

router.get('/summary', getSummary);
router.get('/users', listUsers);
router.get('/equipment', listEquipment);
router.get('/bookings', listBookings);

module.exports = router;
