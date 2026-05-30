const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Message = require('../models/Message');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

exports.getStats = catchAsync(async (req, res) => {
  const [totalUsers, totalVehicles, totalMessages, activeListings, recentUsers] = await Promise.all([
    User.countDocuments(),
    Vehicle.countDocuments(),
    Message.countDocuments(),
    Vehicle.countDocuments({ status: 'active' }),
    User.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
      { $limit: 30 },
    ]),
  ]);

  res.status(200).json({ status: 'success', stats: { totalUsers, totalVehicles, totalMessages, activeListings, recentUsers } });
});

exports.getUsers = catchAsync(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [
    { email: new RegExp(search, 'i') },
    { name:  new RegExp(search, 'i') },
  ];

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  res.status(200).json({ status: 'success', total, page: Number(page), users });
});

exports.banUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  if (user.role === 'admin') return next(new AppError('Cannot ban an admin.', 400));

  user.isBanned = !user.isBanned;
  await user.save();
  res.status(200).json({ status: 'success', isBanned: user.isBanned });
});

exports.getVehicles = catchAsync(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter).populate('seller', 'name email').sort('-createdAt').skip(skip).limit(Number(limit)),
    Vehicle.countDocuments(filter),
  ]);

  res.status(200).json({ status: 'success', total, page: Number(page), vehicles });
});

exports.deleteVehicle = catchAsync(async (req, res, next) => {
  const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});
