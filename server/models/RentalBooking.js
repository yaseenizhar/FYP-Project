const mongoose = require('mongoose');

const rentalBookingSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    formattedPhone: { type: String, trim: true },
    cnic: { type: String, trim: true },
    notes: { type: String, trim: true },
    carName: { type: String, required: true, trim: true },
    vehicleId: { type: String, trim: true },
    vehicleTitle: { type: String, trim: true },
    color: { type: String, trim: true },
    bookingType: { type: String, trim: true },
    bookingMode: { type: String, trim: true },
    pickupLocation: { type: String, required: true, trim: true },
    dropoffLocation: { type: String, trim: true },
    pickupDate: { type: String, trim: true },
    pickupTime: { type: String, trim: true },
    dropoffDate: { type: String, trim: true },
    dropoffTime: { type: String, trim: true },
    days: { type: Number },
    total: { type: Number },
    totalPrice: { type: Number },
    status: { type: String, enum: ['reserved', 'cancelled', 'completed'], default: 'reserved' },
    readBySeller: { type: Boolean, default: false },
    sellerReadAt: { type: Date, default: null },
    whatsappMessage: { type: String },
    whatsappStatus: { type: String, enum: ['sent', 'failed'], default: 'failed' },
    whatsappResponse: { type: mongoose.Schema.Types.Mixed },
    whatsappError: { type: String },
  },
  { timestamps: true }
);

async function releaseReservedVehicle(booking) {
  if (!booking) return;
  try {
    const RentalVehicle = mongoose.model('RentalVehicle');
    const filters = [{ reservedBookingId: booking._id }];
    if (booking.vehicleId) filters.push({ slug: booking.vehicleId, reservedBookingId: null });
    const result = await RentalVehicle.updateMany(
      { $or: filters },
      { $set: { isReserved: false, status: 'available', hasActiveBooking: false, reservedBookingId: null, reservedAt: null } }
    );
    if (result.modifiedCount) {
      console.log(`[rental-booking] released ${result.modifiedCount} vehicle(s) after booking ${booking._id} was deleted`);
    }
  } catch (err) {
    console.error('[rental-booking] failed to release vehicle:', err.message);
  }
}

rentalBookingSchema.post('findOneAndDelete', async function (doc) {
  await releaseReservedVehicle(doc);
});

rentalBookingSchema.pre('deleteOne', { document: false, query: true }, async function () {
  this._bookingsToRelease = await this.model.find(this.getFilter()).lean();
});
rentalBookingSchema.post('deleteOne', { document: false, query: true }, async function () {
  for (const booking of this._bookingsToRelease || []) await releaseReservedVehicle(booking);
});

rentalBookingSchema.pre('deleteMany', { document: false, query: true }, async function () {
  this._bookingsToRelease = await this.model.find(this.getFilter()).lean();
});
rentalBookingSchema.post('deleteMany', { document: false, query: true }, async function () {
  for (const booking of this._bookingsToRelease || []) await releaseReservedVehicle(booking);
});

module.exports = mongoose.model('RentalBooking', rentalBookingSchema);
