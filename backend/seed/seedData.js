// Run with: npm run seed
// Wipes existing data and inserts demo categories, users, professionals and a few bookings/reviews
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');

const User = require('../models/User');
const Category = require('../models/Category');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const VerificationRequest = require('../models/VerificationRequest');

const run = async () => {
  await connectDB();

  console.log('Clearing old data...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    ProfessionalProfile.deleteMany({}),
    Booking.deleteMany({}),
    Review.deleteMany({}),
    VerificationRequest.deleteMany({}),
  ]);

  console.log('Creating categories...');
  const categories = await Category.insertMany([
    { name: 'Doctor', slug: 'doctor', icon: 'stethoscope', description: 'General physicians and specialists' },
    { name: 'Lawyer', slug: 'lawyer', icon: 'scale', description: 'Legal advisors and advocates' },
    { name: 'Civil Engineer', slug: 'civil-engineer', icon: 'building', description: 'Construction and structural design' },
    { name: 'Tutor', slug: 'tutor', icon: 'book', description: 'Academic tutoring, school to university level' },
    { name: 'IT Expert', slug: 'it-expert', icon: 'laptop', description: 'Software, networking and tech support' },
    { name: 'Electrician', slug: 'electrician', icon: 'zap', description: 'Home and office electrical work' },
    { name: 'Plumber', slug: 'plumber', icon: 'wrench', description: 'Pipe fitting and water systems' },
    { name: 'Accountant', slug: 'accountant', icon: 'calculator', description: 'Bookkeeping, tax and audit services' },
  ]);

  const findCat = (slug) => categories.find((c) => c.slug === slug)._id;

  const hashed = await bcrypt.hash('password123', 10);

  console.log('Creating admin account...');
  await User.create({
    fullName: 'Admin User',
    email: 'admin@proconnectnepal.com',
    phone: '9800000000',
    password: hashed,
    role: 'admin',
    address: { district: 'Kathmandu', city: 'Kathmandu' },
  });

  console.log('Creating normal users...');
  const normalUser = await User.create({
    fullName: 'Sita Gurung',
    email: 'sita@example.com',
    phone: '9811111111',
    password: hashed,
    role: 'user',
    address: { district: 'Kathmandu', city: 'Lalitpur' },
  });

  console.log('Creating professional accounts and profiles...');
  const proData = [
    {
      fullName: 'Dr. Ramesh Shrestha',
      email: 'ramesh.doctor@example.com',
      category: 'doctor',
      headline: 'General Physician, MBBS, MD - 12 years experience',
      bio: 'Experienced general physician practicing in Kathmandu, focused on family medicine and preventive care.',
      skills: ['General Medicine', 'Diabetes Care', 'Family Health'],
      experienceYears: 12,
      fees: 800,
      district: 'Kathmandu',
      city: 'Maharajgunj',
      verified: true,
    },
    {
      fullName: 'Adv. Pooja Khadka',
      email: 'pooja.lawyer@example.com',
      category: 'lawyer',
      headline: 'Advocate, Property and Family Law Specialist',
      bio: 'Practicing advocate at the Patan Appellate Court, mainly handling property disputes and family law cases.',
      skills: ['Property Law', 'Family Law', 'Contract Drafting'],
      experienceYears: 8,
      fees: 1500,
      district: 'Lalitpur',
      city: 'Patan',
      verified: true,
    },
    {
      fullName: 'Er. Bikash Tamang',
      email: 'bikash.engineer@example.com',
      category: 'civil-engineer',
      headline: 'Civil Engineer, Structural Design & Site Supervision',
      bio: 'Civil engineer with experience in residential building design and on-site construction supervision across the valley.',
      skills: ['Structural Design', 'Site Supervision', 'AutoCAD'],
      experienceYears: 6,
      fees: 2000,
      district: 'Bhaktapur',
      city: 'Bhaktapur',
      verified: true,
    },
    {
      fullName: 'Anjali Rai',
      email: 'anjali.tutor@example.com',
      category: 'tutor',
      headline: 'Math & Science Tutor for Grades 8-12',
      bio: 'Passionate tutor helping students build confidence in math and science. Prepares students for SEE and +2 boards.',
      skills: ['Mathematics', 'Physics', 'Chemistry'],
      experienceYears: 4,
      fees: 500,
      district: 'Kathmandu',
      city: 'Baneshwor',
      verified: true,
    },
    {
      fullName: 'Suresh Magar',
      email: 'suresh.it@example.com',
      category: 'it-expert',
      headline: 'Web Developer & IT Support Specialist',
      bio: 'Helps small businesses with websites, networking issues and general tech troubleshooting.',
      skills: ['Web Development', 'Networking', 'WordPress'],
      experienceYears: 5,
      fees: 1000,
      district: 'Kathmandu',
      city: 'Putalisadak',
      verified: false, // pending verification, good for demoing admin flow
    },
    {
      fullName: 'Hari Bahadur Thapa',
      email: 'hari.electrician@example.com',
      category: 'electrician',
      headline: 'Licensed Electrician, Home & Office Wiring',
      bio: 'Reliable electrician for new wiring, repairs and inverter/solar installation work.',
      skills: ['Wiring', 'Inverter Installation', 'Solar Setup'],
      experienceYears: 10,
      fees: 600,
      district: 'Kathmandu',
      city: 'Kalanki',
      verified: true,
    },
  ];

  const createdProfiles = [];

  for (const p of proData) {
    const user = await User.create({
      fullName: p.fullName,
      email: p.email,
      phone: '98' + Math.floor(10000000 + Math.random() * 89999999),
      password: hashed,
      role: 'professional',
      address: { district: p.district, city: p.city },
    });

    const profile = await ProfessionalProfile.create({
      user: user._id,
      category: findCat(p.category),
      headline: p.headline,
      bio: p.bio,
      skills: p.skills,
      experienceYears: p.experienceYears,
      fees: p.fees,
      location: { district: p.district, city: p.city },
      availability: [
        { day: 'Sun', startTime: '10:00', endTime: '17:00' },
        { day: 'Mon', startTime: '10:00', endTime: '17:00' },
        { day: 'Tue', startTime: '10:00', endTime: '17:00' },
      ],
      verificationStatus: p.verified ? 'verified' : 'pending',
    });

    if (!p.verified) {
      await VerificationRequest.create({
        professional: profile._id,
        submittedCertificates: [{ title: 'Certificate of Qualification', fileUrl: '' }],
      });
    }

    createdProfiles.push(profile);
  }

  console.log('Creating a sample completed booking and review...');
  const completedBooking = await Booking.create({
    user: normalUser._id,
    professional: createdProfiles[0]._id, // Dr. Ramesh
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    timeSlot: '11:00 AM - 11:30 AM',
    reasonForVisit: 'Routine health checkup',
    status: 'completed',
    fees: 800,
    payment: { status: 'paid', method: 'cash' },
  });

  await Review.create({
    user: normalUser._id,
    professional: createdProfiles[0]._id,
    booking: completedBooking._id,
    rating: 5,
    comment: 'Very patient and explained everything clearly. Highly recommend!',
  });

  await ProfessionalProfile.findByIdAndUpdate(createdProfiles[0]._id, {
    ratingAverage: 5,
    ratingCount: 1,
    totalBookings: 1,
  });

  console.log('\nDemo data created successfully!\n');
  console.log('Login credentials (password for all is: password123)');
  console.log('  Admin:        admin@proconnectnepal.com');
  console.log('  Normal user:  sita@example.com');
  console.log('  Professional: ramesh.doctor@example.com (verified)');
  console.log('  Professional: suresh.it@example.com (pending verification)\n');

  mongoose.connection.close();
};

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
