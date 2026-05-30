const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Vehicle = require('../models/Vehicle');
const Notification = require('../models/Notification');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

exports.startConversation = catchAsync(async (req, res, next) => {
  const { vehicleId } = req.body;
  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));
  if (vehicle.seller.toString() === req.user._id.toString()) {
    return next(new AppError('Cannot chat with yourself.', 400));
  }

  let conversation = await Conversation.findOne({
    vehicle: vehicleId,
    participants: { $all: [req.user._id, vehicle.seller] },
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, vehicle.seller],
      vehicle: vehicleId,
    });
  }

  await conversation.populate('participants', 'name avatar');
  await conversation.populate('vehicle', 'title images make model year');
  res.status(200).json({ status: 'success', conversation });
});

exports.getConversations = catchAsync(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate('participants', 'name avatar')
    .populate('vehicle', 'title images make model year status')
    .sort('-lastMessageAt -updatedAt');

  res.status(200).json({ status: 'success', conversations });
});

exports.getMessages = catchAsync(async (req, res, next) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) return next(new AppError('Conversation not found.', 404));
  if (!conversation.participants.map(String).includes(req.user._id.toString())) {
    return next(new AppError('Not authorized.', 403));
  }

  const { page = 1, limit = 50 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const messages = await Message.find({ conversation: req.params.id })
    .populate('sender', 'name avatar')
    .sort('-createdAt')
    .skip(skip)
    .limit(Number(limit));

  await Message.updateMany(
    { conversation: req.params.id, sender: { $ne: req.user._id }, read: false },
    { read: true }
  );

  res.status(200).json({ status: 'success', messages: messages.reverse() });
});
