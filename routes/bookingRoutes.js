const express = require('express');
const {
  createBooking,
  listMyBookings,
  updateBookingStatus,
  cancelBooking,
} = require('../controllers/bookingController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, requireRole('farmer', 'admin'), createBooking);
router.get('/my-bookings', protect, listMyBookings);
router.patch('/:id/status', protect, requireRole('owner', 'admin'), updateBookingStatus);
router.patch('/:id/cancel', protect, requireRole('farmer', 'admin'), cancelBooking);

module.exports = router;
