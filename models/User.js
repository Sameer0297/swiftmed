const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    maxlength: [100, 'Name too long'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'],
  },
  role: {
    type: String,
    enum: ['customer', 'doctor', 'admin', 'rider'],
    default: 'customer',
  },
  address: {
    type: String,
    default: '',
  },
  pincode: {
    type: String,
    default: '',
  },
  latitude: Number,
  longitude: Number,
  isActive: {
    type: Boolean,
    default: true,
  },
  otp: {
    code: String,
    expiresAt: Date,
  },
}, { timestamps: true });

// Remove OTP from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.otp;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
