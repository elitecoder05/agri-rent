const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');

const DAY_MS = 24 * 60 * 60 * 1000;

function calculateDays(startDateInput, endDateInput) {
  const start = new Date(startDateInput);
  const end = new Date(endDateInput);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('Invalid date format');
  }

  const startDay = new Date(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()));
  const endDay = new Date(Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()));
  const diff = Math.round((endDay - startDay) / DAY_MS);

  if (diff < 0) {
    throw new Error('End date must be after start date');
  }

  return diff + 1;
}

async function createBooking(req, res, next) {
  try {
    const { equipmentId, startDate, endDate } = req.body;

    if (!equipmentId || !startDate || !endDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const equipment = await Equipment.findById(equipmentId);

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    if (!equipment.available) {
      return res.status(400).json({ message: 'Equipment is not available' });
    }

    const days = calculateDays(startDate, endDate);
    const totalAmount = equipment.pricePerDay * days;

    const booking = await Booking.create({
      equipmentId,
      farmerId: req.user._id,
      startDate,
      endDate,
      totalAmount,
      status: 'Pending',
    });

    equipment.available = false;
    await equipment.save();

    return res.status(201).json({ booking });
  } catch (error) {
    if (error.message.startsWith('Invalid date') || error.message.startsWith('End date')) {
      return res.status(400).json({ message: error.message });
    }

    return next(error);
  }
}

async function listMyBookings(req, res, next) {
  try {
    let query = {};

    if (req.user.role === 'farmer') {
      query = { farmerId: req.user._id };
    } else if (req.user.role === 'owner') {
      const equipment = await Equipment.find({ ownerId: req.user._id }).select('_id');
      const equipmentIds = equipment.map((item) => item._id);
      query = { equipmentId: { $in: equipmentIds } };
    }

    const bookings = await Booking.find(query)
      .populate('equipmentId', 'equipmentName category pricePerDay')
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowedStatuses = ['Pending', 'Approved', 'Completed', 'Cancelled'];

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const equipment = await Equipment.findById(booking.equipmentId);

    if (
      req.user.role === 'owner' &&
      equipment &&
      equipment.ownerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not allowed to update this booking' });
    }

    booking.status = status;
    await booking.save();

    if (equipment && (status === 'Completed' || status === 'Cancelled')) {
      equipment.available = true;
      await equipment.save();
    }

    if (equipment && status === 'Approved') {
      equipment.available = false;
      await equipment.save();
    }

    return res.json({ booking });
  } catch (error) {
    return next(error);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.farmerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not allowed to cancel this booking' });
    }

    if (booking.status === 'Completed') {
      return res.status(400).json({ message: 'Completed bookings cannot be cancelled' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    const equipment = await Equipment.findById(booking.equipmentId);
    if (equipment) {
      equipment.available = true;
      await equipment.save();
    }

    return res.json({ booking });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createBooking,
  listMyBookings,
  updateBookingStatus,
  cancelBooking,
};
