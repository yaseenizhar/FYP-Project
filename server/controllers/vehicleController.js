const fs = require('fs');
const path = require('path');
const Vehicle = require('../models/Vehicle');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Delete a locally stored upload file by its publicId (the filename stored in DB)
function deleteLocalFile(publicId) {
  if (!publicId) return;
  // publicId is just the filename (e.g. "vehicle_abc123.jpg")
  const filePath = path.join(__dirname, '../public/uploads/vehicles', publicId);
  fs.unlink(filePath, () => {});
}

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const firstQueryValue = (value) => (Array.isArray(value) ? value[0] : value);

const toNumber = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const SORT_FIELDS = new Set(['createdAt', 'price', 'year', 'views', 'mileage']);

exports.createVehicle = catchAsync(async (req, res) => {
  const images = (req.files || []).map((f) => ({
    url: `/uploads/vehicles/${f.filename}`,
    publicId: f.filename,
  }));
  const vehicle = await Vehicle.create({ ...req.body, seller: req.user._id, images });
  res.status(201).json({ status: 'success', vehicle });
});

exports.updateVehicle = catchAsync(async (req, res, next) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));
  if (vehicle.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized.', 403));
  }

  // Handle removed images (array of publicIds sent by EditListingPage)
  const removedIds = [].concat(req.body.removedImages || []).filter(Boolean);
  if (removedIds.length) {
    removedIds.forEach(deleteLocalFile);
    vehicle.images = vehicle.images.filter((img) => !removedIds.includes(img.publicId));
  }
  delete req.body.removedImages;

  // Append newly uploaded images
  const newImages = (req.files || []).map((f) => ({
    url: `/uploads/vehicles/${f.filename}`,
    publicId: f.filename,
  }));
  if (newImages.length) {
    vehicle.images = [...vehicle.images, ...newImages];
  }
  delete req.body.images; // don't let raw body overwrite

  const allowed = ['title','make','model','year','variant','price','mileage','fuelType',
    'transmission','color','bodyType','condition','city','province','description','status'];
  allowed.forEach((k) => { if (req.body[k] !== undefined) vehicle[k] = req.body[k]; });

  await vehicle.save();
  res.status(200).json({ status: 'success', vehicle });
});

exports.deleteVehicle = catchAsync(async (req, res, next) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));
  if (vehicle.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized.', 403));
  }
  vehicle.images.forEach((img) => deleteLocalFile(img.publicId));
  await vehicle.deleteOne();
  res.status(204).json({ status: 'success', data: null });
});

exports.updateStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;
  if (!['active', 'sold', 'draft'].includes(status)) return next(new AppError('Invalid status.', 400));
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));
  if (vehicle.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized.', 403));
  }
  vehicle.status = status;
  await vehicle.save();
  res.status(200).json({ status: 'success', vehicle });
});

exports.removeImage = catchAsync(async (req, res, next) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));
  if (vehicle.seller.toString() !== req.user._id.toString()) return next(new AppError('Not authorized.', 403));
  const { publicId } = req.body;
  deleteLocalFile(publicId);
  vehicle.images = vehicle.images.filter((img) => img.publicId !== publicId);
  await vehicle.save();
  res.status(200).json({ status: 'success', vehicle });
});

exports.getVehicles = catchAsync(async (req, res) => {
  const get = (key) => {
    const value = firstQueryValue(req.query[key]);
    return typeof value === 'string' ? value.trim() : value;
  };

  const status = get('status') || 'active';
  const sortRaw = get('sort') || '-createdAt';
  const sortField = sortRaw.startsWith('-') ? sortRaw.slice(1) : sortRaw;
  const sort = SORT_FIELDS.has(sortField) ? sortRaw : '-createdAt';
  const page = Math.max(1, parseInt(get('page'), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(get('limit'), 10) || 12));

  const filter = { status };

  const addTextFilter = (field, rawValue) => {
    if (!rawValue) return;
    filter[field] = new RegExp(escapeRegex(rawValue), 'i');
  };

  const addEnumFilter = (field, rawValue) => {
    if (!rawValue) return;
    filter[field] = new RegExp(`^${escapeRegex(rawValue)}$`, 'i');
  };

  const addRange = (field, minRaw, maxRaw) => {
    let min = toNumber(minRaw);
    let max = toNumber(maxRaw);
    if (min === null && max === null) return;
    if (min !== null && max !== null && min > max) [min, max] = [max, min];
    filter[field] = {};
    if (min !== null) filter[field].$gte = min;
    if (max !== null) filter[field].$lte = max;
  };

  addTextFilter('make', get('make'));
  addTextFilter('model', get('model'));
  addTextFilter('city', get('city'));
  addEnumFilter('fuelType', get('fuelType'));
  addEnumFilter('transmission', get('transmission'));
  addEnumFilter('bodyType', get('bodyType'));
  addEnumFilter('condition', get('condition'));

  addRange(
    'year',
    get('fromYear') || get('yearMin'),
    get('toYear') || get('yearMax')
  );
  addRange(
    'price',
    get('minPrice') || get('priceMin'),
    get('maxPrice') || get('priceMax')
  );

  // Keyword search with OR fallback
  const searchTerm = get('search') || get('q');
  if (searchTerm) {
    const searchRegex = new RegExp(escapeRegex(searchTerm), 'i');
    filter.$or = [
      { title: searchRegex },
      { make: searchRegex },
      { model: searchRegex },
      { city: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;
  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter)
      .populate('seller', 'name avatar city')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Vehicle.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    total,
    page,
    pages: Math.ceil(total / limit),
    vehicles,
  });
});

exports.getVehicle = catchAsync(async (req, res, next) => {
  const vehicle = await Vehicle.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).populate('seller', 'name avatar city phone createdAt avgRating reviewCount');
  if (!vehicle) return next(new AppError('Vehicle not found.', 404));
  res.status(200).json({ status: 'success', vehicle });
});

exports.getSellerVehicles = catchAsync(async (req, res) => {
  const vehicles = await Vehicle.find({ seller: req.params.sellerId, status: 'active' })
    .sort('-createdAt').limit(20);
  res.status(200).json({ status: 'success', vehicles });
});

exports.compareVehicles = catchAsync(async (req, res, next) => {
  const ids = (req.query.ids || '').split(',').filter(Boolean).slice(0, 4);
  if (!ids.length) return next(new AppError('Provide vehicle IDs to compare.', 400));
  const vehicles = await Vehicle.find({ _id: { $in: ids } }).populate('seller', 'name city');
  res.status(200).json({ status: 'success', vehicles });
});
