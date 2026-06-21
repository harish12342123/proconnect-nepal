const User = require('../models/User');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const VerificationRequest = require('../models/VerificationRequest');
const Booking = require('../models/Booking');
const catchAsync = require('../utils/catchAsync');

// GET /api/admin/verification-requests
const getVerificationRequests = catchAsync(async (req, res) => {
  const { status = 'pending' } = req.query;

  const requests = await VerificationRequest.find({ status })
    .populate({
      path: 'professional',
      populate: [{ path: 'user', select: 'fullName email phone' }, { path: 'category', select: 'name' }],
    })
    .sort('-createdAt');

  res.json({ requests });
});

// PATCH /api/admin/verification-requests/:id
const reviewVerificationRequest = catchAsync(async (req, res) => {
  const { decision, adminComment } = req.body; // decision: 'approved' | 'rejected'

  if (!['approved', 'rejected'].includes(decision)) {
    return res.status(400).json({ message: 'Decision must be approved or rejected' });
  }

  const request = await VerificationRequest.findById(req.params.id);
  if (!request) {
    return res.status(404).json({ message: 'Verification request not found' });
  }

  request.status = decision;
  request.adminComment = adminComment || '';
  request.reviewedBy = req.user._id;
  request.reviewedAt = new Date();
  await request.save();

  const profile = await ProfessionalProfile.findById(request.professional);
  if (profile) {
    profile.verificationStatus = decision === 'approved' ? 'verified' : 'rejected';
    profile.rejectionReason = decision === 'rejected' ? adminComment || 'Documents did not meet our requirements' : '';
    await profile.save();
  }

  res.json({
    message: decision === 'approved' ? 'Professional verified successfully' : 'Verification request rejected',
    request,
  });
});

// GET /api/admin/users
const getAllUsers = catchAsync(async (req, res) => {
  const { role } = req.query;
  const filter = role ? { role } : {};
  const users = await User.find(filter).sort('-createdAt');
  res.json({ users });
});

// PATCH /api/admin/users/:id/toggle-status
const toggleUserStatus = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  if (user.role === 'admin') {
    return res.status(400).json({ message: 'Cannot deactivate an admin account' });
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ message: user.isActive ? 'Account reactivated' : 'Account deactivated', user });
});

// GET /api/admin/professionals
const getAllProfessionals = catchAsync(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { verificationStatus: status } : {};
  const professionals = await ProfessionalProfile.find(filter)
    .populate('user', 'fullName email phone isActive')
    .populate('category', 'name')
    .sort('-createdAt');
  res.json({ professionals });
});

// GET /api/admin/bookings
const getAllBookings = catchAsync(async (req, res) => {
  const bookings = await Booking.find()
    .populate('user', 'fullName email')
    .populate({ path: 'professional', populate: { path: 'user', select: 'fullName' } })
    .sort('-createdAt')
    .limit(200);
  res.json({ bookings });
});

// GET /api/admin/reports - simple dashboard stats
const getReports = catchAsync(async (req, res) => {
  const [totalUsers, totalProfessionals, verifiedProfessionals, pendingVerifications, totalBookings, completedBookings] =
    await Promise.all([
      User.countDocuments({ role: 'user' }),
      ProfessionalProfile.countDocuments(),
      ProfessionalProfile.countDocuments({ verificationStatus: 'verified' }),
      VerificationRequest.countDocuments({ status: 'pending' }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'completed' }),
    ]);

  const revenueResult = await Booking.aggregate([
    { $match: { status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$fees' } } },
  ]);

  res.json({
    totalUsers,
    totalProfessionals,
    verifiedProfessionals,
    pendingVerifications,
    totalBookings,
    completedBookings,
    totalRevenue: revenueResult[0]?.total || 0,
  });
});

module.exports = {
  getVerificationRequests,
  reviewVerificationRequest,
  getAllUsers,
  toggleUserStatus,
  getAllProfessionals,
  getAllBookings,
  getReports,
};
