const express = require('express');
const {
  createBooking,
  getMyBookings,
  getReceivedBookings,
  updateBookingStatus,
  cancelBooking,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('user'), createBooking);
router.get('/my', protect, authorize('user'), getMyBookings);
router.get('/received', protect, authorize('professional'), getReceivedBookings);
router.patch('/:id/status', protect, authorize('professional'), updateBookingStatus);
router.patch('/:id/cancel', protect, authorize('user'), cancelBooking);

module.exports = router;
