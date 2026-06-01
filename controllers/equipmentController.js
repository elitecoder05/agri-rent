const Equipment = require('../models/Equipment');

function buildEquipmentQuery(query) {
  const mongoQuery = {};

  if (query.search) {
    const matcher = new RegExp(query.search, 'i');
    mongoQuery.$or = [{ equipmentName: matcher }, { category: matcher }];
  }

  if (query.category) {
    mongoQuery.category = new RegExp(`^${query.category}$`, 'i');
  }

  if (query.available === 'true') {
    mongoQuery.available = true;
  }

  if (query.available === 'false') {
    mongoQuery.available = false;
  }

  return mongoQuery;
}

async function listEquipment(req, res, next) {
  try {
    const equipment = await Equipment.find(buildEquipmentQuery(req.query))
      .populate('ownerId', 'name phone')
      .sort({ createdAt: -1 });

    return res.json({ equipment });
  } catch (error) {
    return next(error);
  }
}

async function getEquipment(req, res, next) {
  try {
    const equipment = await Equipment.findById(req.params.id).populate(
      'ownerId',
      'name phone'
    );

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    return res.json({ equipment });
  } catch (error) {
    return next(error);
  }
}

async function createEquipment(req, res, next) {
  try {
    const {
      equipmentName,
      category,
      description,
      pricePerDay,
      ownerId,
    } = req.body;

    if (!equipmentName || !category || !description || !pricePerDay) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const resolvedOwnerId =
      req.user.role === 'owner' ? req.user._id : ownerId || req.user._id;

    const equipment = await Equipment.create({
      ownerId: resolvedOwnerId,
      equipmentName,
      category,
      description,
      pricePerDay,
    });

    return res.status(201).json({ equipment });
  } catch (error) {
    return next(error);
  }
}

async function updateEquipment(req, res, next) {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    if (
      req.user.role === 'owner' &&
      equipment.ownerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not allowed to edit this item' });
    }

    const {
      equipmentName,
      category,
      description,
      pricePerDay,
      available,
    } = req.body;

    if (equipmentName) equipment.equipmentName = equipmentName;
    if (category) equipment.category = category;
    if (description) equipment.description = description;
    if (pricePerDay !== undefined) equipment.pricePerDay = pricePerDay;
    if (available !== undefined) equipment.available = available;

    const updated = await equipment.save();
    return res.json({ equipment: updated });
  } catch (error) {
    return next(error);
  }
}

async function deleteEquipment(req, res, next) {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    if (
      req.user.role === 'owner' &&
      equipment.ownerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not allowed to delete this item' });
    }

    await equipment.deleteOne();
    return res.json({ message: 'Equipment deleted' });
  } catch (error) {
    return next(error);
  }
}

async function updateEquipmentStatus(req, res, next) {
  try {
    const { available } = req.body;
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    if (
      req.user.role === 'owner' &&
      equipment.ownerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not allowed to update this item' });
    }

    if (available === undefined) {
      return res.status(400).json({ message: 'Available flag is required' });
    }

    equipment.available = available;
    const updated = await equipment.save();

    return res.json({ equipment: updated });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listEquipment,
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  updateEquipmentStatus,
};
