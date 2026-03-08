const express = require('express');
const router = express.Router();
const {
  createOrder, getMyOrders, getOrder, getAllOrders, updateStatus, uploadPrescription,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', protect, authorize('customer'), createOrder);
router.get('/my', protect, getMyOrders);
router.get('/', protect, authorize('admin'), getAllOrders);
router.get('/:id', protect, getOrder);
router.post('/:id/prescription', protect, upload.single('prescription'), uploadPrescription);
router.put('/:id/status', protect, authorize('admin', 'rider'), updateStatus);

module.exports = router;
