const Medicine = require('../models/Medicine');

// @desc    Add medicine
// @route   POST /api/medicines
exports.addMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.create({
      ...req.body,
      userId: req.user._id
    });

    res.status(201).json({
      success: true,
      medicine
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's active medicines
// @route   GET /api/medicines
exports.getMedicines = async (req, res, next) => {
  try {
    const medicines = await Medicine.find({
      userId: req.user._id,
      isActive: true
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: medicines.length,
      medicines
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get archived medicines
// @route   GET /api/medicines/archived
exports.getArchivedMedicines = async (req, res, next) => {
  try {
    const medicines = await Medicine.find({
      userId: req.user._id,
      isActive: false
    }).sort({ archivedAt: -1 });

    res.json({
      success: true,
      count: medicines.length,
      medicines
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single medicine
// @route   GET /api/medicines/:id
exports.getMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found'
      });
    }

    res.json({ success: true, medicine });
  } catch (error) {
    next(error);
  }
};

// @desc    Update medicine
// @route   PUT /api/medicines/:id
exports.updateMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found'
      });
    }

    res.json({ success: true, medicine });
  } catch (error) {
    next(error);
  }
};

// @desc    Archive medicine
// @route   PATCH /api/medicines/:id/archive
exports.archiveMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isActive: false, archivedAt: new Date() },
      { new: true }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found'
      });
    }

    res.json({ success: true, medicine });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete medicine
// @route   DELETE /api/medicines/:id
exports.deleteMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found'
      });
    }

    res.json({ success: true, message: 'Medicine deleted' });
  } catch (error) {
    next(error);
  }
};
