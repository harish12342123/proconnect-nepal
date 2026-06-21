const Booking = require('../models/Booking');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const catchAsync = require('../utils/catchAsync');

// POST /api/bookings - user books a professional
const createBooking = catchAsync(async (req, res) => {
  const { professionalId, date, timeSlot, reasonForVisit } = req.body;

  if (!professionalId || !date || !timeSlot) {
    return res.status(400).json({ message: 'Please select a date and time slot' });
  }

  const professional = await ProfessionalProfile.findById(professionalId);
  if (!professional) {
    return res.status(404).json({ message: 'This professional could not be found' });
  }

  if (!professional.isAcceptingBookings) {
    return res.status(400).json({ message: 'This professional is not accepting new bookings right now' });
  }

  if (professional.verificationStatus !== 'verified') {
    return res.status(400).json({ message: 'This professional is not yet verified for bookings' });
  }

  const booking = await Booking.create({
    user: req.user._id,
    professional: professional._id,
    date,
    timeSlot,
    reasonForVisit,
    fees: professional.fees,
  });

  res.status(201).json({ message: 'Booking request sent! You will be notified once it is confirmed.', booking });
});

// GET /api/bookings/my - normal user's own bookings
const getMyBookings = catchAsync(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate({
      path: 'professional',
      populate: [{ path: 'user', select: 'fullName profilePhoto' }, { path: 'category', select: 'name' }],
    })
    .sort('-createdAt');

  res.json({ bookings });
});

// GET /api/bookings/received - professional's incoming bookings
const getReceivedBookings = catchAsync(async (req, res) => {
  const profile = await ProfessionalProfile.findOne({ user: req.user._id });
  if (!profile) {
    return res.status(404).json({ message: 'Create your professional profile first' });
  }

  const { status } = req.query;
  const filter = { professional: profile._id };
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .populate('user', 'fullName phone profilePhoto')
    .sort('-createdAt');

  res.json({ bookings });
});

// PATCH /api/bookings/:id/status - professional accepts/rejects/completes
const updateBookingStatus = catchAsync(async (req, res) => {
  const { status, professionalNote } = req.body;
  const allowedStatuses = ['accepted', 'rejected', 'completed'];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  const profile = await ProfessionalProfile.findOne({ user: req.user._id });
  if (!profile || String(booking.professional) !== String(profile._id)) {
    return res.status(403).json({ message: 'This is not your booking to manage' });
  }

  booking.status = status;
  if (professionalNote) booking.professionalNote = professionalNote;
  await booking.save();

  if (status === 'completed') {
    profile.totalBookings += 1;
    await profile.save();
  }

  const friendlyMessages = {
    accepted: 'Booking accepted',
    rejected: 'Booking rejected',
    completed: 'Booking marked as completed',
  };

  res.json({ message: friendlyMessages[status], booking });
});

// PATCH /api/bookings/:id/cancel - user cancels their own pending booking
const cancelBooking = catchAsync(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  if (String(booking.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "You can't cancel someone else's booking" });
  }
  if (booking.status === 'completed') {
    return res.status(400).json({ message: 'This booking is already completed' });
  }

  booking.status = 'cancelled';
  await booking.save();
  res.json({ message: 'Booking cancelled', booking });
});

module.exports = {
  createBooking,
  getMyBookings,
  getReceivedBookings,
  updateBookingStatus,
  cancelBooking,
};
