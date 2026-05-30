const Favorite = require('../models/Favorite');
const catchAsync = require('../utils/catchAsync');

exports.toggleFavorite = catchAsync(async (req, res) => {
  const { vehicleId } = req.params;
  const existing = await Favorite.findOne({ user: req.user._id, vehicle: vehicleId });

  if (existing) {
    await existing.deleteOne();
    return res.status(200).json({ status: 'success', favorited: false });
  }

  await Favorite.create({ user: req.user._id, vehicle: vehicleId });
  res.status(201).json({ status: 'success', favorited: true });
});

exports.getFavorites = catchAsync(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id })
    .populate({ path: 'vehicle', populate: { path: 'seller', select: 'name avatar city' } })
    .sort('-createdAt');

  res.status(200).json({ status: 'success', favorites });
});

exports.checkFavorite = catchAsync(async (req, res) => {
  const exists = await Favorite.exists({ user: req.user._id, vehicle: req.params.vehicleId });
  res.status(200).json({ status: 'success', favorited: !!exists });
});
