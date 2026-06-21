const bcrypt = require('bcryptjs');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const generateToken = require('../utils/generateToken');

// POST /api/auth/register
const register = catchAsync(async (req, res) => {
  const { fullName, email, phone, password, role, district, city } = req.body;

  if (!fullName || !email || !phone || !password) {
    return res.status(400).json({ message: 'Please fill in all required fields' });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(400).json({ message: 'An account with this email already exists' });
  }

  // Only allow 'user' or 'professional' at signup - admins are created manually/seeded
  const safeRole = role === 'professional' ? 'professional' : 'user';

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    fullName,
    email,
    phone,
    password: hashedPassword,
    role: safeRole,
    address: { district: district || '', city: city || '' },
  });

  const token = generateToken(user._id);

  res.status(201).json({
    message: `Welcome to ProConnect Nepal, ${user.fullName.split(' ')[0]}!`,
    token,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      profilePhoto: user.profilePhoto,
    },
  });
});

// POST /api/auth/login
const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter your email and password' });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect' });
  }

  if (!user.isActive) {
    return res.status(403).json({ message: 'Your account has been deactivated. Contact support.' });
  }

  const token = generateToken(user._id);

  res.json({
    message: `Welcome back, ${user.fullName.split(' ')[0]}`,
    token,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      profilePhoto: user.profilePhoto,
    },
  });
});

// GET /api/auth/me
const getMe = catchAsync(async (req, res) => {
  res.json({ user: req.user });
});

module.exports = { register, login, getMe };
