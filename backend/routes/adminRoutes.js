const express = require('express');
const {
  getVerificationRequests,
  reviewVerificationRequest,
  getAllUsers,
  toggleUserStatus,
  getAllProfessionals,
  getAllBookings,
  getReports,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// every route here requires an admin
router.use(protect, authorize('admin'));

router.get('/verification-requests', getVerificationRequests);
router.patch('/verification-requests/:id', reviewVerificationRequest);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/professionals', getAllProfessionals);
router.get('/bookings', getAllBookings);
router.get('/reports', getReports);

module.exports = router;
