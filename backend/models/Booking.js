const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    professional: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProfessionalProfile',
      required: true,
    },
    date: {
      type: Date,
      required: [true, 'Please pick a date for the appointment'],
    },
    timeSlot: {
      type: String, // e.g. "11:00 AM - 11:30 AM"
      required: true,
    },
    reasonForVisit: {
      type: String,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    fees: {
      type: Number,
      required: true,
    },
    // payment is a placeholder for now - no real gateway wired up yet
    payment: {
      status: {
        type: String,
        enum: ['unpaid', 'paid', 'refunded'],
        default: 'unpaid',
      },
      method: {
        type: String,
        enum: ['cash', 'esewa', 'khalti', 'card'],
        default: 'cash',
      },
      transactionId: { type: String, default: '' },
    },
    professionalNote: {
      // optional note the professional leaves when accepting/rejecting
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ professional: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
