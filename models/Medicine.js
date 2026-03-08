const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Medicine name is required'],
    trim: true,
  },
  brand: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Fever', 'Pain', 'Diabetes', 'Heart', 'Antibiotic', 'Gastro', 'Allergy', 'Vitamin', 'Wound', 'General'],
  },
  description: {
    type: String,
    default: '',
  },
  requiresPrescription: {
    type: Boolean,
    default: false,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  mrp: {
    type: Number,
    required: true,
    min: 0,
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  icon: {
    type: String,
    default: '💊',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

medicineSchema.index({ name: 'text', brand: 'text', category: 'text' });

module.exports = mongoose.model('Medicine', medicineSchema);
