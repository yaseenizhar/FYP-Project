const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const { uploadAvatar } = require('../config/cloudinary');

exports.getProfile = catchAsync(async (req, res) => {
  res.status(200).json({ status: 'success', user: req.user });
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  const { name, phone, city } = req.body;
  const update = {};
  if (name) update.name = name;
  if (phone) update.phone = phone;
  if (city) update.city = city;

  if (req.file) {
    if (req.user.avatar && req.user.avatar.startsWith('/uploads/')) {
      const oldPath = path.join(__dirname, '../public', req.user.avatar);
      fs.unlink(oldPath, () => {});
    }
    update.avatar = `/uploads/avatars/${req.file.filename}`;
  }

  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
  res.status(200).json({ status: 'success', user });
});

exports.getPublicProfile = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('name avatar city createdAt role');
  if (!user || user.role === 'admin') return next(new AppError('User not found.', 404));

  const listingCount = await Vehicle.countDocuments({ seller: user._id, status: 'active' });
  res.status(200).json({ status: 'success', user, listingCount });
});
