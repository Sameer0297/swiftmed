const Order = require('../models/Order');
const Doctor = require('../models/Doctor');

// @desc   Get pending prescriptions for doctor
// @route  GET /api/doctor/prescriptions
// @access Doctor
exports.getPendingPrescriptions = async (req, res, next) => {
  try {
    const orders = await Order.find({
      doctor: req.user._id,
      doctorApprovalStatus: 'pending',
    })
      .sort({ createdAt: -1 })
      .populate('user', 'name phone')
      .populate('items.medicine', 'name icon requiresPrescription');

    res.status(200).json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

// @desc   Approve prescription
// @route  PUT /api/doctor/prescriptions/:orderId/approve
// @access Doctor
exports.approvePrescription = async (req, res, next) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.orderId, doctor: req.user._id },
      { doctorApprovalStatus: 'approved', deliveryStatus: 'preparing' },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Calculate and update doctor commission
    const commission = (order.subtotal * 8) / 100;
    await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { $inc: { totalEarnings: commission, totalApprovals: 1 } }
    );

    res.status(200).json({ success: true, message: 'Prescription approved', order });
  } catch (err) {
    next(err);
  }
};

// @desc   Reject prescription
// @route  PUT /api/doctor/prescriptions/:orderId/reject
// @access Doctor
exports.rejectPrescription = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findOneAndUpdate(
      { _id: req.params.orderId, doctor: req.user._id },
      { doctorApprovalStatus: 'rejected', notes: reason || 'Prescription rejected by doctor' },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.status(200).json({ success: true, message: 'Prescription rejected', order });
  } catch (err) {
    next(err);
  }
};

// @desc   Doctor stats
// @route  GET /api/doctor/stats
// @access Doctor
exports.getDoctorStats = async (req, res, next) => {
  try {
    const doctorProfile = await Doctor.findOne({ user: req.user._id });
    const pendingCount = await Order.countDocuments({ doctor: req.user._id, doctorApprovalStatus: 'pending' });
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const approvedToday = await Order.countDocuments({
      doctor: req.user._id,
      doctorApprovalStatus: 'approved',
      updatedAt: { $gte: todayStart },
    });

    res.status(200).json({
      success: true,
      stats: {
        pending: pendingCount,
        approvedToday,
        totalApprovals: doctorProfile?.totalApprovals || 0,
        totalEarnings: doctorProfile?.totalEarnings || 0,
      },
    });
  } catch (err) {
    next(err);
  }
};
