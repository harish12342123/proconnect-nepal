const Review = require('../models/Review');
const Booking = require('../models/Booking');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const catchAsync = require('../utils/catchAsync');

// POST /api/reviews
const createReview = catchAsync(async (req, res) => {
  const { bookingId, rating, comment } = req.body;

  if (!bookingId || !rating) {
    return res.status(400).json({ message: 'Please give a rating for this appointment' });
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  if (String(booking.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "You can only review your own appointments" });
  }

  if (booking.status !== 'completed') {
    return res.status(400).json({ message: 'You can only review after the appointment is completed' });
  }

  const existingReview = await Review.findOne({ booking: bookingId });
  if (existingReview) {
    return res.status(400).json({ message: "You've already reviewed this appointment" });
  }

  const review = await Review.create({
    user: req.user._id,
    professional: booking.professional,
    booking: bookingId,
    rating,
    comment,
  });

  // recalculate the professional's average rating
  const allReviews = await Review.find({ professional: booking.professional });
  const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

  await ProfessionalProfile.findByIdAndUpdate(booking.professional, {
    ratingAverage: Math.round(avg * 10) / 10,
    ratingCount: allReviews.length,
  });

  res.status(201).json({ message: 'Thanks for the feedback!', review });
});

// GET /api/reviews/professional/:professionalId
const getReviewsForProfessional = catchAsync(async (req, res) => {
  const reviews = await Review.find({ professional: req.params.professionalId })
    .populate('user', 'fullName profilePhoto')
    .sort('-createdAt');

  res.json({ reviews });
});

module.exports = { createReview, getReviewsForProfessional };
