const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  specialization: {
    type: String,
    default: 'General Physician',
  },
  registrationNumber: {
    type: String,
    required: true,
  },
  areaAssigned: {
    type: String,
    default: 'Vaishali',
  },
  commissionPercentage: {
    type: Number,
    default: 8,
  },
  totalEarnings: {
    type: Number,
    default: 0,
  },
  totalApprovals: {
    type: Number,
    default: 0,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
