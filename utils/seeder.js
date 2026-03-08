require('dotenv').config();
const mongoose = require('mongoose');
const Medicine = require('../models/Medicine');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

const medicines = [
  { name: 'Crocin 500mg', brand: 'GlaxoSmithKline', category: 'Fever', price: 28, mrp: 35, stock: 200, requiresPrescription: false, icon: '🌡️', description: 'Paracetamol for fever and mild pain' },
  { name: 'Dolo 650', brand: 'Micro Labs', category: 'Fever', price: 32, mrp: 40, stock: 180, requiresPrescription: false, icon: '💊', description: 'Paracetamol 650mg for high fever' },
  { name: 'Calpol Syrup 60ml', brand: 'GlaxoSmithKline', category: 'Fever', price: 55, mrp: 68, stock: 90, requiresPrescription: false, icon: '🌡️', description: 'Paracetamol syrup for children' },
  { name: 'Combiflam', brand: 'Sanofi', category: 'Pain', price: 45, mrp: 55, stock: 150, requiresPrescription: false, icon: '💪', description: 'Ibuprofen + Paracetamol for pain relief' },
  { name: 'Volini Gel 30g', brand: 'Sun Pharma', category: 'Pain', price: 120, mrp: 145, stock: 80, requiresPrescription: false, icon: '💪', description: 'Topical pain relief gel' },
  { name: 'Diclofenac 50mg', brand: 'Cipla', category: 'Pain', price: 38, mrp: 48, stock: 100, requiresPrescription: false, icon: '💊', description: 'Anti-inflammatory pain relief' },
  { name: 'Metformin 500mg', brand: 'Sun Pharma', category: 'Diabetes', price: 45, mrp: 60, stock: 120, requiresPrescription: true, icon: '🩸', description: 'Type 2 diabetes management' },
  { name: 'Glucophage 500mg', brand: 'Merck', category: 'Diabetes', price: 85, mrp: 100, stock: 70, requiresPrescription: true, icon: '🩸', description: 'Metformin HCL for diabetes' },
  { name: 'Insulin Glargine', brand: 'Sanofi', category: 'Diabetes', price: 450, mrp: 520, stock: 30, requiresPrescription: true, icon: '💉', description: 'Long-acting insulin' },
  { name: 'Telmisartan 40mg', brand: 'Cipla', category: 'Heart', price: 120, mrp: 150, stock: 90, requiresPrescription: true, icon: '❤️', description: 'Blood pressure medication' },
  { name: 'Atorvastatin 10mg', brand: 'Lupin', category: 'Heart', price: 75, mrp: 95, stock: 60, requiresPrescription: true, icon: '❤️', description: 'Cholesterol management' },
  { name: 'Aspirin 75mg', brand: 'Bayer', category: 'Heart', price: 25, mrp: 30, stock: 200, requiresPrescription: false, icon: '❤️', description: 'Blood thinner, heart protection' },
  { name: 'Azithromycin 500mg', brand: 'Abbott', category: 'Antibiotic', price: 85, mrp: 110, stock: 60, requiresPrescription: true, icon: '🦠', description: 'Broad spectrum antibiotic' },
  { name: 'Amoxicillin 500mg', brand: 'GSK', category: 'Antibiotic', price: 65, mrp: 80, stock: 80, requiresPrescription: true, icon: '🦠', description: 'Penicillin antibiotic' },
  { name: 'Omeprazole 20mg', brand: 'Torrent', category: 'Gastro', price: 38, mrp: 50, stock: 160, requiresPrescription: false, icon: '🫃', description: 'Acidity and ulcer treatment' },
  { name: 'Pantoprazole 40mg', brand: 'Sun Pharma', category: 'Gastro', price: 42, mrp: 55, stock: 140, requiresPrescription: false, icon: '🫃', description: 'Proton pump inhibitor' },
  { name: 'ORS Sachet (Electral)', brand: 'Franco-Indian', category: 'Gastro', price: 15, mrp: 18, stock: 300, requiresPrescription: false, icon: '💧', description: 'Oral rehydration salts' },
  { name: 'Cetirizine 10mg', brand: 'Mankind', category: 'Allergy', price: 22, mrp: 28, stock: 200, requiresPrescription: false, icon: '🤧', description: 'Antihistamine for allergies' },
  { name: 'Montelukast 10mg', brand: 'Cipla', category: 'Allergy', price: 68, mrp: 85, stock: 90, requiresPrescription: false, icon: '🤧', description: 'Allergy and asthma relief' },
  { name: 'Betadine 100ml', brand: 'Win-Medicare', category: 'Wound', price: 85, mrp: 100, stock: 100, requiresPrescription: false, icon: '🩹', description: 'Antiseptic for wound cleaning' },
  { name: 'Neosporin Ointment', brand: 'Johnson & Johnson', category: 'Wound', price: 65, mrp: 80, stock: 120, requiresPrescription: false, icon: '🩹', description: 'Antibiotic wound ointment' },
  { name: 'Vitamin D3 60K IU', brand: 'Cadila', category: 'Vitamin', price: 65, mrp: 80, stock: 150, requiresPrescription: false, icon: '☀️', description: 'Weekly vitamin D supplement' },
  { name: 'B-Complex', brand: 'Pfizer', category: 'Vitamin', price: 45, mrp: 58, stock: 180, requiresPrescription: false, icon: '💊', description: 'Complete B-vitamin complex' },
  { name: 'Glucon-D 500g', brand: 'Heinz', category: 'Vitamin', price: 95, mrp: 110, stock: 100, requiresPrescription: false, icon: '⚡', description: 'Glucose energy supplement' },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await Medicine.deleteMany({});
    await User.deleteMany({ role: { $in: ['doctor', 'admin'] } });
    await Doctor.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Seed medicines
    await Medicine.insertMany(medicines);
    console.log(`💊 Seeded ${medicines.length} medicines`);

    // Create admin user
    const admin = await User.create({
      name: 'SwiftMed Admin',
      phone: '9999999999',
      role: 'admin',
      address: 'Vaishali, Ghaziabad',
      pincode: '201010',
    });
    console.log(`👤 Admin created: phone 9999999999`);

    // Create doctor user
    const doctorUser = await User.create({
      name: 'Dr. Priya Sharma',
      phone: '9888888888',
      role: 'doctor',
      address: 'Sector 4, Vaishali',
    });

    await Doctor.create({
      user: doctorUser._id,
      specialization: 'General Physician',
      registrationNumber: 'MCI-UP-12345',
      areaAssigned: 'Vaishali',
      commissionPercentage: 8,
      isVerified: true,
    });
    console.log(`👨‍⚕️ Doctor created: phone 9888888888`);

    console.log('\n🚀 Database seeded successfully!');
    console.log('─────────────────────────────────');
    console.log('Admin    → phone: 9999999999');
    console.log('Doctor   → phone: 9888888888');
    console.log('Customer → any valid 10-digit number');
    console.log('─────────────────────────────────');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeder error:', err);
    process.exit(1);
  }
};

seedDB();
