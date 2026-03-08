const express = require('express');
const router = express.Router();
const {
  getPendingPrescriptions, approvePrescription, rejectPrescription, getDoctorStats,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('doctor'));
router.get('/stats', getDoctorStats);
router.get('/prescriptions', getPendingPrescriptions);
router.put('/prescriptions/:orderId/approve', approvePrescription);
router.put('/prescriptions/:orderId/reject', rejectPrescription);

module.exports = router;
