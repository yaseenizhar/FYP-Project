const User = require('../models/User');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const { signAccessToken, signRefreshToken, verifyRefreshToken, setRefreshCookie, clearRefreshCookie } = require('../utils/jwt');

const sendTokens = async (user, statusCode, res) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setRefreshCookie(res, refreshToken);

  res.status(statusCode).json({
    status: 'success',
    accessToken,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      city: user.city,
      avatar: user.avatar,
    },
  });
};

exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password, role, phone, city } = req.body;

  if (!name || !email || !password) return next(new AppError('Name, email and password are required.', 400));
  if (!['buyer', 'seller'].includes(role)) return next(new AppError('Role must be buyer or seller.', 400));

  const existing = await User.findOne({ email });
  if (existing) return next(new AppError('Email already in use.', 400));

  const user = await User.create({ name, email, password, role, phone, city });
  await sendTokens(user, 201, res);
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return next(new AppError('Email and password are required.', 400));

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }
  if (user.isBanned) return next(new AppError('Your account has been banned.', 403));

  await sendTokens(user, 200, res);
});

exports.refresh = catchAsync(async (req, res, next) => {
  const token = req.cookies.refreshToken;
  if (!token) return next(new AppError('No refresh token.', 401));

  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) return next(new AppError('Invalid refresh token.', 401));

  await sendTokens(user, 200, res);
});

exports.logout = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.refreshToken = undefined;
    await user.save({ validateBeforeSave: false });
  }
  clearRefreshCookie(res);
  res.status(200).json({ status: 'success', message: 'Logged out.' });
});

exports.changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return next(new AppError('Current and new password required.', 400));

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  user.password = newPassword;
  await user.save();
  await sendTokens(user, 200, res);
});

exports.getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      phone: req.user.phone,
      city: req.user.city,
      avatar: req.user.avatar,
    },
  });
});
