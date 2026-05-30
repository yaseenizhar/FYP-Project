const Vehicle = require('../models/Vehicle');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const { cloudinary } = require('../config/cloudinary');

exports.createVehicle = catchAsync(async (req, res) => {
  const images = (req.files || []).map((f) => ({ url: f.path, publicId: f.filename }));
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
    await Promise.all(removedIds.map((pid) => cloudinary.uploader.destroy(pid).catch(() => {})));
    vehicle.images = vehicle.images.filter((img) => !removedIds.includes(img.publicId));
  }
  delete req.body.removedImages;

  // Append newly uploaded images
  const newImages = (req.files || []).map((f) => ({ url: f.path, publicId: f.filename }));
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
  await Promise.all(vehicle.images.map((img) => cloudinary.uploader.destroy(img.publicId).catch(() => {})));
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
  await cloudinary.uploader.destroy(publicId).catch(() => {});
  vehicle.images = vehicle.images.filter((img) => img.publicId !== publicId);
  await vehicle.save();
  res.status(200).json({ status: 'success', vehicle });
});

exports.getVehicles = catchAsync(async (req, res) => {
  const {
    make, model, yearMin, yearMax, priceMin, priceMax,
    city, fuelType, transmission, bodyType, condition,
    status = 'active', sort = '-createdAt',
    page = 1, limit = 12, q, search,
  } = req.query;

  const filter = { status };

  if (make)         filter.make         = new RegExp(make, 'i');
  if (model)        filter.model        = new RegExp(model, 'i');
  if (city)         filter.city         = new RegExp(city, 'i');
  if (fuelType)     filter.fuelType     = fuelType;
  if (transmission) filter.transmission = transmission;
  if (bodyType)     filter.bodyType     = bodyType;
  if (condition)    filter.condition    = condition;

  if (yearMin || yearMax) {
    filter.year = {};
    if (yearMin) filter.year.$gte = Number(yearMin);
    if (yearMax) filter.year.$lte = Number(yearMax);
  }
  if (priceMin || priceMax) {
    filter.price = {};
    if (priceMin) filter.price.$gte = Number(priceMin);
    if (priceMax) filter.price.$lte = Number(priceMax);
  }

  // Full-text search with OR fallback
  const searchTerm = (search || q || '').trim();
  if (searchTerm) {
    filter.$or = [
      { title: new RegExp(searchTerm, 'i') },
      { make:  new RegExp(searchTerm, 'i') },
      { model: new RegExp(searchTerm, 'i') },
      { city:  new RegExp(searchTerm, 'i') },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter)
      .populate('seller', 'name avatar city')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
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
