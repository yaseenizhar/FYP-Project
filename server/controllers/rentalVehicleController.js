const RentalVehicle = require('../models/RentalVehicle');
const RentalBooking = require('../models/RentalBooking');
const catchAsync = require('../utils/catchAsync');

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
    const markedReserved = v.isReserved === true || v.status === 'reserved' || Boolean(v.reservedBookingId);

    if (markedReserved && !hasActiveBooking) {
      toRelease.push(v._id);
    } else if (!v.isReserved && hasActiveBooking) {
      toReserve.push({ id: v._id, bookingId: linkedBooking._id, reservedAt: v.reservedAt || new Date() });
    }
  }

  if (toRelease.length) {
    await RentalVehicle.updateMany(
      { _id: { $in: toRelease } },
      { $set: { isReserved: false, status: 'available', reservedBookingId: null, reservedAt: null } }
    );
    console.log(`[rental-sync] released ${toRelease.length} vehicle(s) with no active booking`);
  }

  for (const item of toReserve) {
    await RentalVehicle.updateOne(
      { _id: item.id },
      { $set: { isReserved: true, status: 'reserved', reservedBookingId: item.bookingId, reservedAt: item.reservedAt } }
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
      'id slug name title color image images isReserved status reservedBookingId reservedAt selfDriveRate withDriverRate condition isNew'
    )
    .lean();

  res.status(200).json({
    status: 'success',
    count: vehicles.length,
    vehicles: vehicles.map((v) => ({
      ...v,
      isReserved: Boolean(v.isReserved),
      status: v.status || 'available',
    })),
  });
});
