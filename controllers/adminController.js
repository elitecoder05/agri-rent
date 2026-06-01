const User = require('../models/User');
const Equipment = require('../models/Equipment');
const Booking = require('../models/Booking');

async function getSummary(req, res, next) {
  try {
    const [users, equipment, bookings] = await Promise.all([
      User.countDocuments(),
      Equipment.countDocuments(),
      Booking.countDocuments(),
    ]);

    return res.json({ users, equipment, bookings });
  } catch (error) {
    return next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
}

async function listEquipment(req, res, next) {
  try {
    const equipment = await Equipment.find()
      .populate('ownerId', 'name phone')
      .sort({ createdAt: -1 });
    return res.json({ equipment });
  } catch (error) {
    return next(error);
  }
}

async function listBookings(req, res, next) {
  try {
    const bookings = await Booking.find()
      .populate('equipmentId', 'equipmentName category')
      .populate('farmerId', 'name phone')
      .sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getSummary,
  listUsers,
  listEquipment,
  listBookings,
};
