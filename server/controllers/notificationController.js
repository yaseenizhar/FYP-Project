const Notification = require('../models/Notification');
const catchAsync = require('../utils/catchAsync');

exports.getNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
  res.status(200).json({ status: 'success', notifications, unreadCount });
});

exports.markRead = catchAsync(async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.status(200).json({ status: 'success' });
});

exports.markAllRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.status(200).json({ status: 'success' });
});

// internal helper used by socket layer
exports.createNotification = async ({ user, type, message, link }) => {
  return Notification.create({ user, type, message, link });
};
