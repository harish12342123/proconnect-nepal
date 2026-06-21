const ProfessionalProfile = require('../models/ProfessionalProfile');
const VerificationRequest = require('../models/VerificationRequest');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');

// POST /api/professionals/profile - create or update your own profile
const createOrUpdateProfile = catchAsync(async (req, res) => {
  const {
    category,
    headline,
    bio,
    skills,
    experienceYears,
    fees,
    district,
    city,
    area,
    availability,
  } = req.body;

  if (!category || !headline || !fees || !district || !city) {
    return res.status(400).json({ message: 'Category, headline, fees, district and city are required' });
  }

  let profile = await ProfessionalProfile.findOne({ user: req.user._id });

  const profileData = {
    user: req.user._id,
    category,
    headline,
    bio,
    skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map((s) => s.trim()) : []),
    experienceYears,
    fees,
    location: { district, city, area },
    availability: availability || [],
  };

  if (profile) {
    Object.assign(profile, profileData);
    await profile.save();
    return res.json({ message: 'Profile updated successfully', profile });
  }

  profile = await ProfessionalProfile.create(profileData);
  res.status(201).json({ message: 'Profile created! It will be visible after admin verification.', profile });
});

// GET /api/professionals/me - the logged-in professional's own profile
const getMyProfile = catchAsync(async (req, res) => {
  const profile = await ProfessionalProfile.findOne({ user: req.user._id }).populate('category', 'name slug');
  if (!profile) {
    return res.status(404).json({ message: "You haven't created your professional profile yet" });
  }
  res.json({ profile });
});

// GET /api/professionals - public search with filters
const searchProfessionals = catchAsync(async (req, res) => {
  const { category, district, city, minRating, maxFees, q, sortBy, page = 1, limit = 12 } = req.query;

  const filter = { verificationStatus: 'verified' };

  if (category) filter.category = category;
  if (district) filter['location.district'] = district;
  if (city) filter['location.city'] = new RegExp(city, 'i');
  if (minRating) filter.ratingAverage = { $gte: Number(minRating) };
  if (maxFees) filter.fees = { ...filter.fees, $lte: Number(maxFees) };
  if (q) filter.$text = { $search: q };

  let sort = '-createdAt';
  if (sortBy === 'rating') sort = '-ratingAverage';
  if (sortBy === 'fees_low') sort = 'fees';
  if (sortBy === 'fees_high') sort = '-fees';
  if (sortBy === 'experience') sort = '-experienceYears';

  const skip = (Number(page) - 1) * Number(limit);

  const [professionals, total] = await Promise.all([
    ProfessionalProfile.find(filter)
      .populate('user', 'fullName profilePhoto')
      .populate('category', 'name slug icon')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    ProfessionalProfile.countDocuments(filter),
  ]);

  res.json({
    professionals,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
  });
});

// GET /api/professionals/:id - public profile page
const getProfessionalById = catchAsync(async (req, res) => {
  const profile = await ProfessionalProfile.findById(req.params.id)
    .populate('user', 'fullName profilePhoto email phone')
    .populate('category', 'name slug icon');

  if (!profile) {
    return res.status(404).json({ message: 'This professional could not be found' });
  }

  res.json({ profile });
});

// PATCH /api/professionals/availability - toggle accepting bookings on/off
const toggleAcceptingBookings = catchAsync(async (req, res) => {
  const profile = await ProfessionalProfile.findOne({ user: req.user._id });
  if (!profile) {
    return res.status(404).json({ message: 'Profile not found' });
  }
  profile.isAcceptingBookings = !profile.isAcceptingBookings;
  await profile.save();
  res.json({
    message: profile.isAcceptingBookings ? "You're now visible for new bookings" : 'New bookings paused for now',
    profile,
  });
});

// POST /api/professionals/photo
const uploadProfilePhoto = catchAsync(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please choose a photo to upload' });
  }
  const photoPath = `/uploads/profiles/${req.file.filename}`;
  await User.findByIdAndUpdate(req.user._id, { profilePhoto: photoPath });
  res.json({ message: 'Profile photo updated', profilePhoto: photoPath });
});

// POST /api/professionals/certificates - upload certificate(s) and create a verification request
const uploadCertificates = catchAsync(async (req, res) => {
  const profile = await ProfessionalProfile.findOne({ user: req.user._id });
  if (!profile) {
    return res.status(404).json({ message: 'Create your profile first before uploading certificates' });
  }

  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: 'Please attach at least one certificate file' });
  }

  const newCertificates = req.files.map((file) => ({
    title: req.body.title || file.originalname,
    fileUrl: `/uploads/certificates/${file.filename}`,
  }));

  profile.certificates.push(...newCertificates);
  profile.verificationStatus = 'pending'; // re-verification needed after new docs
  await profile.save();

  await VerificationRequest.create({
    professional: profile._id,
    submittedCertificates: newCertificates,
  });

  res.status(201).json({
    message: 'Certificates uploaded! Our team will review them shortly.',
    certificates: profile.certificates,
  });
});

module.exports = {
  createOrUpdateProfile,
  getMyProfile,
  searchProfessionals,
  getProfessionalById,
  toggleAcceptingBookings,
  uploadProfilePhoto,
  uploadCertificates,
};
