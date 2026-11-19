const mongoose = require('mongoose');

const rentalBookingSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    formattedPhone: { type: String, trim: true },
    cnic: { type: String, trim: true },
    notes: { type: String, trim: true },
    carName: { type: String, required: true, trim: true },
    bookingMode: { type: String, trim: true },
    pickupLocation: { type: String, required: true, trim: true },
    pickupDate: { type: String, trim: true },
    pickupTime: { type: String, trim: true },
    dropoffDate: { type: String, trim: true },
    dropoffTime: { type: String, trim: true },
    days: { type: Number },
    total: { type: Number },
    whatsappMessage: { type: String },
    whatsappStatus: { type: String, enum: ['sent', 'failed'], default: 'failed' },
    whatsappResponse: { type: mongoose.Schema.Types.Mixed },
    whatsappError: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RentalBooking', rentalBookingSchema);
