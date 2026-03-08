const Order = require('../models/Order');
const Medicine = require('../models/Medicine');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

// @desc   Create order
// @route  POST /api/orders
// @access Private (customer)
exports.createOrder = async (req, res, next) => {
  try {
    const { items, deliveryAddress, paymentMethod = 'cod' } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item.' });
    }
    if (!deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Delivery address is required.' });
    }

    let subtotal = 0;
    let requiresPrescription = false;
    const orderItems = [];

    for (const item of items) {
      const med = await Medicine.findById(item.medicineId);
      if (!med) return res.status(404).json({ success: false, message: `Medicine ${item.medicineId} not found` });
      if (med.stock < item.quantity) return res.status(400).json({ success: false, message: `Insufficient stock for ${med.name}` });

      orderItems.push({ medicine: med._id, name: med.name, price: med.price, quantity: item.quantity });
      subtotal += med.price * item.quantity;
      if (med.requiresPrescription) requiresPrescription = true;
    }

    const deliveryFee = 25;
    const totalAmount = subtotal + deliveryFee;

    // Find an available doctor if prescription required
    let assignedDoctor = null;
    let approvalStatus = 'not_required';

    if (requiresPrescription) {
      const doctor = await Doctor.findOne({ areaAssigned: 'Vaishali', isVerified: true });
      if (doctor) {
        assignedDoctor = doctor.user;
        approvalStatus = 'pending';
      }
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      deliveryAddress,
      paymentMethod,
      requiresPrescription,
      doctor: assignedDoctor,
      doctorApprovalStatus: approvalStatus,
      subtotal,
      deliveryFee,
      totalAmount,
      estimatedDelivery: new Date(Date.now() + 15 * 60 * 1000),
    });

    // Deduct stock (only after payment for online; for COD, deduct on confirm)
    if (paymentMethod === 'cod') {
      for (const item of items) {
        await Medicine.findByIdAndUpdate(item.medicineId, { $inc: { stock: -item.quantity } });
      }
    }

    await order.populate('items.medicine', 'name icon');

    res.status(201).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// @desc   Upload prescription for an order
// @route  POST /api/orders/:id/prescription
// @access Private (customer)
exports.uploadPrescription = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.prescriptionUrl = req.file.location; // S3 URL
    await order.save();

    res.status(200).json({ success: true, prescriptionUrl: order.prescriptionUrl });
  } catch (err) {
    next(err);
  }
};

// @desc   Get my orders
// @route  GET /api/orders/my
// @access Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.medicine', 'name icon');
    res.status(200).json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

// @desc   Get single order
// @route  GET /api/orders/:id
// @access Private
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.medicine');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString() && !['admin', 'doctor', 'rider'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// @desc   Admin: get all orders
// @route  GET /api/orders
// @access Admin
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { deliveryStatus: status } : {};
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('user', 'name phone')
      .populate('items.medicine', 'name');
    res.status(200).json({ success: true, total, orders });
  } catch (err) {
    next(err);
  }
};

// @desc   Update delivery status
// @route  PUT /api/orders/:id/status
// @access Admin / Rider
exports.updateStatus = async (req, res, next) => {
  try {
    const { deliveryStatus } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { deliveryStatus, ...(deliveryStatus === 'delivered' ? { deliveredAt: new Date() } : {}) },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};
