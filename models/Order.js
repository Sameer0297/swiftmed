const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true,
  },
  name: String,
  price: Number,
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
});

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [orderItemSchema],
  prescriptionUrl: {
    type: String,
    default: null,
  },
  requiresPrescription: {
    type: Boolean,
    default: false,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  doctorApprovalStatus: {
    type: String,
    enum: ['not_required', 'pending', 'approved', 'rejected'],
    default: 'not_required',
  },
  deliveryAddress: {
    type: String,
    required: true,
  },
  paymentMethod: {
    type: String,
    enum: ['upi', 'card', 'cod', 'razorpay'],
    default: 'cod',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  deliveryStatus: {
    type: String,
    enum: ['confirmed', 'preparing', 'picked_up', 'on_the_way', 'delivered', 'cancelled'],
    default: 'confirmed',
  },
  rider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, default: 25 },
  totalAmount: { type: Number, required: true },
  estimatedDelivery: { type: Date },
  deliveredAt: { type: Date },
  notes: { type: String, default: '' },
}, { timestamps: true });

// Auto-generate order ID
orderSchema.pre('save', async function (next) {
  if (!this.orderId) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderId = 'SW' + String(count + 1001).padStart(4, '0');
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
