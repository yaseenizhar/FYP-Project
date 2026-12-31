const RentalVehicle = require('../models/RentalVehicle');
const RentalBooking = require('../models/RentalBooking');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

const ACTIVE_BOOKING = {
  $or: [
    { status: 'reserved' },
    { status: { $exists: false }, vehicleId: { $exists: true, $nin: [null, ''] } },
  ],
};

async function syncReservations() {
  const vehicles = await RentalVehicle.find({}).lean();
  const activeBookings = await RentalBooking.find(ACTIVE_BOOKING).select('_id vehicleId').lean();

  const activeBookingIds = new Set(activeBookings.map((b) => String(b._id)));
  const activeVehicleKeys = new Set(activeBookings.map((b) => b.vehicleId).filter(Boolean));

  const toRelease = [];
  const toReserve = [];

  for (const v of vehicles) {
    const key = v.slug || v.id;
    const linkedBooking = activeBookings.find(
      (b) =>
        (v.reservedBookingId && String(b._id) === String(v.reservedBookingId)) ||
        (key && b.vehicleId === key)
    );
    const hasActiveBooking = Boolean(linkedBooking);
    const markedReserved =
      v.isReserved === true || v.status === 'reserved' || v.status === 'booked' || Boolean(v.reservedBookingId);
    const hasRealBookingFlag = v.hasActiveBooking === true || Boolean(v.reservedBookingId);

    if (markedReserved && !hasActiveBooking && hasRealBookingFlag) {
      toRelease.push(v._id);
    } else if (!v.isReserved && hasActiveBooking) {
      toReserve.push({
        id: v._id,
        bookingId: linkedBooking._id,
        reservedAt: v.reservedAt || new Date(),
        status: v.status === 'booked' ? 'booked' : 'reserved',
      });
    }
  }

  if (toRelease.length) {
    await RentalVehicle.updateMany(
      { _id: { $in: toRelease } },
      { $set: { isReserved: false, status: 'available', hasActiveBooking: false, reservedBookingId: null, reservedAt: null } }
    );
    console.log(`[rental-sync] released ${toRelease.length} vehicle(s) with no active booking`);
  }

  for (const item of toReserve) {
    await RentalVehicle.updateOne(
      { _id: item.id },
      { $set: { isReserved: true, status: item.status, hasActiveBooking: true, reservedBookingId: item.bookingId, reservedAt: item.reservedAt } }
    );
  }
  if (toReserve.length) {
    console.log(`[rental-sync] marked ${toReserve.length} vehicle(s) reserved from active bookings`);
  }
}

exports.getRentalVehicles = catchAsync(async (req, res) => {
  await syncReservations();

  const vehicles = await RentalVehicle.find({})
    .select(
      'id slug name title color image images isReserved status hasActiveBooking reservedBookingId reservedAt selfDriveRate withDriverRate condition isNew'
    )
    .lean();

  res.status(200).json({
    status: 'success',
    count: vehicles.length,
    vehicles: vehicles.map((v) => ({
      ...v,
      isReserved: Boolean(v.isReserved),
      status: v.status || 'available',
      hasActiveBooking: Boolean(v.hasActiveBooking),
    })),
  });
});

exports.createRentalVehicle = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can post rental ads.', 403));
  }

  const {
    name,
    title,
    make,
    model,
    year,
    type,
    city,
    color,
    transmission,
    seats,
    selfDriveRate,
    withDriverRate,
    image,
  } = req.body || {};

  const carName = String(name || title || '').trim();
  if (!carName) return next(new AppError('Car name is required.', 400));

  const selfRate = Number(selfDriveRate);
  if (!Number.isFinite(selfRate) || selfRate <= 0) {
    return next(new AppError('A valid self-drive daily rate is required.', 400));
  }
  const driverRate = Number(withDriverRate);

  const slug = `rental-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const vehicle = await RentalVehicle.create({
    id: slug,
    slug,
    name: carName,
    title: carName,
    make: String(make || '').trim(),
    model: String(model || '').trim(),
    year: Number(year) || undefined,
    type: String(type || '').trim(),
    city: String(city || '').trim(),
    color: String(color || '').trim(),
    transmission: String(transmission || '').trim(),
    seats: seats ? Number(seats) : undefined,
    selfDriveRate: selfRate,
    withDriverRate: Number.isFinite(driverRate) && driverRate > 0 ? driverRate : selfRate,
    image: String(image || '').trim(),
    isReserved: false,
    status: 'available',
    seller: req.user._id,
  });

  res.status(201).json({ status: 'success', vehicle });
});
