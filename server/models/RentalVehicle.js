const mongoose = require('mongoose');

const rentalVehicleSchema = new mongoose.Schema(
  {
    id: { type: String, trim: true },
    slug: { type: String, trim: true },
    name: { type: String, trim: true },
    title: { type: String, trim: true },
    model: { type: String, trim: true },
    make: { type: String, trim: true },
    brand: { type: String, trim: true },
    year: { type: Number },
    type: { type: String, trim: true },
    bodyType: { type: String, trim: true },
    category: { type: String, trim: true },
    transmission: { type: String, trim: true },
    seats: { type: Number },
    ac: { type: Boolean },
    fuel: { type: String, trim: true },
    color: { type: String, trim: true },
    availableColors: [{ type: String, trim: true }],
    condition: { type: String, enum: ['New', 'Used'], trim: true },
    isNew: { type: Boolean },
    image: { type: String, trim: true },
    images: { type: [String], default: [] },
    selfDriveRate: { type: Number },
    withDriverRate: { type: Number },
    chauffeur: { type: Boolean },
    rating: { type: Number },
    trips: { type: Number },
    isReserved: { type: Boolean, default: false },
    status: { type: String, enum: ['available', 'reserved'], default: 'available' },
    reservedBookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'RentalBooking', default: null },
    reservedAt: { type: Date, default: null },
  },
  { timestamps: true, strict: false, collection: 'rentalvehicles' }
);

module.exports = mongoose.model('RentalVehicle', rentalVehicleSchema);
