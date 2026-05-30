const Review = require('../models/Review');
const Conversation = require('../models/Conversation');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

exports.createReview = catchAsync(async (req, res, next) => {
  const { sellerId } = req.params;
  const { rating, comment } = req.body;

  if (req.user._id.toString() === sellerId) {
    return next(new AppError('You cannot review yourself.', 400));
  }

  // Must have had a conversation with this seller
  const convo = await Conversation.findOne({ participants: { $all: [req.user._id, sellerId] } });
  if (!convo) {
    return next(new AppError('You can only review sellers you have chatted with.', 403));
  }

  const existing = await Review.findOne({ reviewer: req.user._id, seller: sellerId });
  if (existing) {
    // Update existing review
    existing.rating = rating;
    existing.comment = comment;
    await existing.save();
    return res.status(200).json({ status: 'success', review: existing });
  }

  const review = await Review.create({ reviewer: req.user._id, seller: sellerId, rating, comment });
  res.status(201).json({ status: 'success', review });
});

exports.getSellerReviews = catchAsync(async (req, res) => {
  const { sellerId } = req.params;
  const reviews = await Review.find({ seller: sellerId })
    .populate('reviewer', 'name avatar city createdAt')
    .sort('-createdAt')
    .limit(50);

  const mongoose = require('mongoose');
  const sellerOid = new mongoose.Types.ObjectId(sellerId);
  const agg = await Review.aggregate([
    { $match: { seller: sellerOid } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  res.status(200).json({
    status: 'success',
    reviews,
    avgRating: agg[0]?.avg || 0,
    reviewCount: agg[0]?.count || 0,
  });
});

exports.getMyReview = catchAsync(async (req, res) => {
  const { sellerId } = req.params;
  const review = await Review.findOne({ reviewer: req.user._id, seller: sellerId });
  res.status(200).json({ status: 'success', review: review || null });
});

exports.deleteReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found', 404));
  if (review.reviewer.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized', 403));
  }
  await review.deleteOne();
  await Review.calcAverageRating(review.seller);
  res.status(204).json({ status: 'success' });
});
