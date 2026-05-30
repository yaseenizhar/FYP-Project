const Vehicle = require('../models/Vehicle');
const Conversation = require('../models/Conversation');
const catchAsync = require('../utils/catchAsync');

exports.getStats = catchAsync(async (req, res) => {
  const sellerId = req.user._id;
  const [total, active, sold, draft, totalViews, inquiries] = await Promise.all([
    Vehicle.countDocuments({ seller: sellerId }),
    Vehicle.countDocuments({ seller: sellerId, status: 'active' }),
    Vehicle.countDocuments({ seller: sellerId, status: 'sold' }),
    Vehicle.countDocuments({ seller: sellerId, status: 'draft' }),
    Vehicle.aggregate([
      { $match: { seller: sellerId } },
      { $group: { _id: null, total: { $sum: '$views' } } },
    ]),
    Conversation.countDocuments({ participants: sellerId }),
  ]);

  res.status(200).json({
    status: 'success',
    stats: {
      totalListings: total,
      activeListings: active,
      soldListings: sold,
      draftListings: draft,
      totalViews: totalViews[0]?.total || 0,
      totalInquiries: inquiries,
    },
  });
});

exports.getMyVehicles = catchAsync(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { seller: req.user._id };
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)),
    Vehicle.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    vehicles,
  });
});
