const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    variant: { type: String, trim: true },
    price: { type: Number, required: true },
    mileage: { type: Number, default: 0 },
    fuelType: { type: String, enum: ['petrol', 'diesel', 'hybrid', 'electric', 'cng', 'lpg'], required: true },
    transmission: { type: String, enum: ['automatic', 'manual'], required: true },
    color: { type: String, trim: true },
    bodyType: { type: String, enum: ['sedan', 'suv', 'hatchback', 'coupe', 'pickup', 'van', 'wagon', 'other'] },
    city: { type: String, required: true, trim: true },
    province: { type: String, trim: true },
    description: { type: String, trim: true },
    images: [{ url: String, publicId: String }],
    condition: { type: String, enum: ['new', 'used'], default: 'used' },
    status: { type: String, enum: ['active', 'sold', 'draft'], default: 'active' },
    views: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    source: { type: String, default: 'user', trim: true },
    sourceId: { type: String, trim: true },
    sourceUrl: { type: String, trim: true },
    seedBatch: { type: String, trim: true },
    engineCapacity: { type: String, trim: true },
    specs: { type: mongoose.Schema.Types.Mixed, default: {} },
    scrapedAt: { type: Date },
  },
  { timestamps: true }
);

vehicleSchema.index({ title: 'text', make: 'text', model: 'text', description: 'text' });
vehicleSchema.index({ make: 1, model: 1, year: 1, price: 1, city: 1 });
vehicleSchema.index({ sourceId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
