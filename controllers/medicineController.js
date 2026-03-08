const Medicine = require('../models/Medicine');

// @desc   Get all medicines (with search & filter)
// @route  GET /api/medicines
// @access Public
exports.getMedicines = async (req, res, next) => {
  try {
    const { category, search, rx, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };

    if (category) query.category = category;
    if (rx !== undefined) query.requiresPrescription = rx === 'true';
    if (search) query.$text = { $search: search };

    const total = await Medicine.countDocuments(query);
    const medicines = await Medicine.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: medicines.length,
      total,
      pages: Math.ceil(total / limit),
      medicines,
    });
  } catch (err) {
    next(err);
  }
};

// @desc   Get single medicine
// @route  GET /api/medicines/:id
// @access Public
exports.getMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.status(200).json({ success: true, medicine });
  } catch (err) {
    next(err);
  }
};

// @desc   Create medicine
// @route  POST /api/medicines
// @access Admin
exports.createMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json({ success: true, medicine });
  } catch (err) {
    next(err);
  }
};

// @desc   Update medicine / stock
// @route  PUT /api/medicines/:id
// @access Admin
exports.updateMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.status(200).json({ success: true, medicine });
  } catch (err) {
    next(err);
  }
};

// @desc   Delete medicine
// @route  DELETE /api/medicines/:id
// @access Admin
exports.deleteMedicine = async (req, res, next) => {
  try {
    await Medicine.findByIdAndUpdate(req.params.id, { isActive: false });
    res.status(200).json({ success: true, message: 'Medicine removed' });
  } catch (err) {
    next(err);
  }
};

// @desc   Get categories
// @route  GET /api/medicines/categories
// @access Public
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Medicine.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.status(200).json({ success: true, categories });
  } catch (err) {
    next(err);
  }
};
