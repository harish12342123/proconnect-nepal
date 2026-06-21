const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Please tell us your name'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'That email does not look valid'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false, // never return password in queries by default
    },
    role: {
      type: String,
      enum: ['user', 'professional', 'admin'],
      default: 'user',
    },
    profilePhoto: {
      type: String, // stored path, e.g. /uploads/profiles/xyz.jpg
      default: '',
    },
    address: {
      district: { type: String, default: '' },
      city: { type: String, default: '' },
    },
    isActive: {
      type: Boolean,
      default: true, // admin can deactivate a misbehaving account
    },
  },
  { timestamps: true }
);

// Quick virtual so the frontend doesn't need to build this itself
userSchema.virtual('initials').get(function () {
  return this.fullName
    ? this.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '';
});

module.exports = mongoose.model('User', userSchema);
