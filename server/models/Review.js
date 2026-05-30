const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seller:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating:   { type: Number, required: true, min: 1, max: 5 },
  comment:  { type: String, maxlength: 500 },
}, { timestamps: true });

reviewSchema.index({ reviewer: 1, seller: 1 }, { unique: true });

reviewSchema.statics.calcAverageRating = async function (sellerId) {
  const stats = await this.aggregate([
    { $match: { seller: sellerId } },
    { $group: { _id: '$seller', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const User = require('./User');
  if (stats.length) {
    await User.findByIdAndUpdate(sellerId, { avgRating: stats[0].avgRating, reviewCount: stats[0].count });
  } else {
    await User.findByIdAndUpdate(sellerId, { avgRating: 0, reviewCount: 0 });
  }
};

reviewSchema.post('save', async function () { await this.constructor.calcAverageRating(this.seller); });
reviewSchema.post('deleteOne', { document: true }, async function () { await this.constructor.calcAverageRating(this.seller); });

module.exports = mongoose.model('Review', reviewSchema);
