const mongoose = require('mongoose');

const professionalProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // one professional profile per user account
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please select your profession category'],
    },
    headline: {
      // short title shown under their name, e.g. "Senior Civil Engineer, 8 years"
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    bio: {
      type: String,
      maxlength: 1500,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      min: 0,
      default: 0,
    },
    fees: {
      // consultation fee, kept simple as a single number in NPR
      type: Number,
      required: true,
      min: 0,
    },
    location: {
      district: { type: String, required: true },
      city: { type: String, required: true },
      area: { type: String, default: '' }, // tole/locality
    },
    availability: [
      {
        day: {
          type: String,
          enum: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        },
        startTime: String, // "10:00"
        endTime: String, // "17:00"
      },
    ],
    certificates: [
      {
        title: { type: String, required: true },
        fileUrl: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
    totalBookings: {
      type: Number,
      default: 0,
    },
    isAcceptingBookings: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Lets us search "civil engineer in Kathmandu" type queries efficiently
professionalProfileSchema.index({ 'location.district': 1, category: 1 });
professionalProfileSchema.index({ headline: 'text', bio: 'text', skills: 'text' });

module.exports = mongoose.model('ProfessionalProfile', professionalProfileSchema);
