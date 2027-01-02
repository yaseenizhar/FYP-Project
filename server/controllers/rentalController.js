const fs = require('fs');
const mongoose = require('mongoose');
const path = require('path');
const RentalVehicle = require('../models/RentalVehicle');
const RentalBooking = require('../models/RentalBooking');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

const UPLOAD_DIR = path.join(__dirname, '../public/uploads/vehicles');
const RENTAL_STATUSES = ['available', 'reserved', 'booked'];

function normalizeRentalStatus(value) {
  const status = String(value || '').trim().toLowerCase();
  if (status === 'active') return 'available';
  return RENTAL_STATUSES.includes(status) ? status : null;
}

const slugifyRentalText = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const rentalSlugSuffix = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

async function generateUniqueRentalSlug(make, model, year) {
  const base = slugifyRentalText([make, model, year].filter(Boolean).join('-')) || 'rental-car';
  let slug = base;
  while (await RentalVehicle.exists({ slug })) {
    slug = `${base}-${rentalSlugSuffix()}`;
  }
  return slug;
}

async function applyRentalStatus(rental, status) {
  if (status === 'available') {
    if (rental.reservedBookingId) {
      await RentalBooking.updateOne({ _id: rental.reservedBookingId }, { $set: { status: 'cancelled' } });
    }
    return {
      status: 'available',
      isReserved: false,
      hasActiveBooking: false,
      reservedBookingId: null,
      reservedAt: null,
    };
  }
  return { status, isReserved: true };
}
const ALLOWED_COLORS = ['White', 'Silver', 'Grey', 'Black', 'Beige'];
const ALLOWED_BADGES = [
  'Budget Hatchback',
  'Sporty Compact',
  'Daily Commuter',
  'Popular Sedan',
  'Comfort Sedan',
  'Fuel Efficient',
  'Family Van (8-Seater)',
  'Premium Sedan',
  'Best Value SUV',
  'Compact SUV',
  'Sporty Drive',
  'Luxury 7-Seater',
  'Top Pick Sedan',
  'Luxury Executive',
];
const MAX_BADGES = 3;

function parseBadges(value) {
  if (value === undefined || value === null) return null;
  let items = value;
  if (typeof value === 'string') {
    try {
      items = JSON.parse(value);
    } catch {
      items = value.split(',');
    }
  }
  if (!Array.isArray(items)) return [];
  return [...new Set(items.map((item) => String(item || '').trim()).filter((item) => ALLOWED_BADGES.includes(item)))].slice(0, MAX_BADGES);
}

function cleanupUploads(files) {
  (files || []).forEach((file) => fs.unlink(path.join(UPLOAD_DIR, file.filename), () => {}));
}

function mapUploadedImages(files) {
  return (files || []).map((file) => `/uploads/vehicles/${file.filename}`);
}

function normalizeImageValue(image) {
  if (typeof image === 'string') return image;
  return image?.url || '';
}

function removeStoredImages(images) {
  (images || []).forEach((image) => {
    const value = normalizeImageValue(image);
    if (!value) return;
    const filename = path.basename(value.split('?')[0]);
    if (filename) fs.unlink(path.join(UPLOAD_DIR, filename), () => {});
  });
}

function parseRate(value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const rate = Number(value);
  return Number.isFinite(rate) ? rate : NaN;
}

exports.getRentals = catchAsync(async (req, res) => {
  const filter = { sellerId: { $exists: true, $ne: null } };
  const rawColor = String(req.query.color || '').trim();
  if (rawColor) {
    const escaped = rawColor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const colorRegex = new RegExp(`^${escaped}$`, 'i');
    const aliases = rawColor.toLowerCase() === 'grey' || rawColor.toLowerCase() === 'gray'
      ? [colorRegex, /^gray$/i, /^grey$/i]
      : [colorRegex];
    filter.$or = [{ color: { $in: aliases } }, { availableColors: { $in: aliases } }];
  }
  const rawStatus = String(req.query.status || '').trim();
  if (rawStatus) {
    const normalizedStatus = normalizeRentalStatus(rawStatus);
    if (!normalizedStatus) {
      return res.status(200).json({ status: 'success', count: 0, rentals: [] });
    }
    filter.status = new RegExp(`^${normalizedStatus}$`, 'i');
  }

  const rentals = await RentalVehicle.find(filter)
    .sort({ createdAt: -1 })
    .lean();
  res.status(200).json({
    status: 'success',
    count: rentals.length,
    rentals,
  });
});

exports.getMyRentals = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can view rental listings.', 403));
  }
  const rentals = await RentalVehicle.find({ sellerId: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  const vehicleKeys = [...new Set(
    rentals
      .flatMap((r) => [r._id?.toString(), r.slug, r.id, r.name, r.title])
      .filter(Boolean)
      .map((v) => String(v))
  )];

  let totalEarnings = 0;
  const activeBookingByKey = new Map();
  if (vehicleKeys.length > 0) {
    const vehicleObjectIds = vehicleKeys
      .filter((k) => mongoose.Types.ObjectId.isValid(k) && String(new mongoose.Types.ObjectId(k)) === String(k))
      .map((k) => new mongoose.Types.ObjectId(k));
    const allVehicleKeys = [...vehicleKeys, ...vehicleObjectIds];

    const [earningsAgg, activeBookings] = await Promise.all([
      RentalBooking.aggregate([
        {
          $match: {
            $and: [
              { $or: [{ vehicleId: { $in: allVehicleKeys } }, { rentalVehicleId: { $in: allVehicleKeys } }] },
              {
                $or: [
                  { $expr: { $eq: [{ $toLower: { $ifNull: ['$status', ''] } }, 'completed'] } },
                  { tripCompleted: true },
                ],
              },
            ],
          },
        },
        {
          $group: {
            _id: null,
            totalEarnings: {
              $sum: {
                $convert: {
                  input: { $ifNull: ['$totalPrice', { $ifNull: ['$total', 0] }] },
                  to: 'double',
                  onError: 0,
                  onNull: 0,
                },
              },
            },
          },
        },
      ]),
      RentalBooking.find({
        $or: [
          { vehicleId: { $in: allVehicleKeys } },
          { rentalVehicleId: { $in: allVehicleKeys } },
        ],
        status: { $nin: ['cancelled', 'completed'] },
      })
        .sort({ createdAt: -1 })
        .select('vehicleId rentalVehicleId bookingType bookingMode status createdAt totalPrice total days')
        .lean(),
    ]);
    totalEarnings = Number(earningsAgg?.[0]?.totalEarnings || 0);

    const normalizeMode = (v) => {
      const raw = String(v || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
      if (!raw) return null;
      if (raw.includes('self')) return 'self_drive';
      if (raw.includes('driver') || raw.includes('chauffeur')) return 'with_driver';
      return null;
    };

    for (const b of activeBookings) {
      const keys = [b.vehicleId, b.rentalVehicleId].filter(Boolean).map(String);
      for (const key of keys) {
        if (!activeBookingByKey.has(key)) {
          activeBookingByKey.set(key, {
            bookingType: normalizeMode(b.bookingType || b.bookingMode),
            totalPrice: Number(b.totalPrice ?? b.total ?? 0) || 0,
            days: Number(b.days) || 0,
          });
        }
      }
    }
  }

  const rentalsWithActiveBooking = rentals.map((r) => {
    const keys = [r._id?.toString(), r.slug, r.id, r.name, r.title].filter(Boolean).map(String);
    let activeBooking = null;
    for (const k of keys) {
      if (activeBookingByKey.has(k)) {
        activeBooking = activeBookingByKey.get(k);
        break;
      }
    }

    const isBooked = String(r.status || '').toLowerCase() === 'booked' && r.hasActiveBooking === true;
    let activeBookingType = null;
    let activeBookingTotalPrice = null;

    if (isBooked && activeBooking) {
      activeBookingTotalPrice = activeBooking.totalPrice || null;
      activeBookingType = activeBooking.bookingType;

      // Fallback: infer from totalPrice vs rates when bookingType is missing.
      if (!activeBookingType) {
        const selfRate = Number(r.selfDrivePrice ?? r.selfDriveRate) || 0;
        const driverRate = Number(r.withDriverPrice ?? r.withDriverRate) || 0;
        const total = Number(activeBooking.totalPrice) || 0;
        const days = Number(activeBooking.days) || 0;
        const candidates = [];
        if (selfRate > 0) candidates.push({ type: 'self_drive', rate: selfRate });
        if (driverRate > 0) candidates.push({ type: 'with_driver', rate: driverRate });

        if (total > 0 && candidates.length > 0) {
          const matches = candidates.filter((c) => {
            if (days > 0) return Math.abs(c.rate * days - total) < 1;
            return total % c.rate === 0;
          });
          if (matches.length === 1) activeBookingType = matches[0].type;
          else if (days > 0) {
            // closest rate*days match
            let best = null;
            for (const c of candidates) {
              const diff = Math.abs(c.rate * days - total);
              if (!best || diff < best.diff) best = { type: c.type, diff };
            }
            if (best && best.diff <= Math.max(1, total * 0.02)) activeBookingType = best.type;
          }
        }
      }
    }

    return { ...r, activeBookingType, activeBookingTotalPrice };
  });

  res.status(200).json({
    status: 'success',
    count: rentalsWithActiveBooking.length,
    rentals: rentalsWithActiveBooking,
    totalEarnings,
    stats: { totalEarnings },
  });
});

exports.getSellerBookingAlerts = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can view booking alerts.', 403));
  }
  const rentals = await RentalVehicle.find({ sellerId: req.user._id })
    .select('_id slug id name title make model year')
    .lean();

  const keyToVehicle = new Map();
  rentals.forEach((r) => {
    [r._id?.toString(), r.slug, r.id, r.name, r.title].filter(Boolean).forEach((k) => {
      keyToVehicle.set(String(k), r);
    });
  });
  const vehicleKeys = [...keyToVehicle.keys()];
  if (vehicleKeys.length === 0) {
    return res.status(200).json({ status: 'success', bookings: [] });
  }

  const bookings = await RentalBooking.find({
    vehicleId: { $in: vehicleKeys },
    status: { $nin: ['cancelled', 'completed'] },
  })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  const mapped = bookings.map((b) => {
    const v = keyToVehicle.get(String(b.vehicleId || '')) || null;
    const vehicleTitle = [v?.make, v?.model, v?.year].filter(Boolean).join(' ') || v?.title || v?.name || b.vehicleTitle || b.carName || 'Rental Vehicle';
    return {
      _id: b._id,
      vehicleId: v?._id || b.vehicleId || null,
      vehicleTitle,
      customerName: b.customerName || 'Customer',
      mode: b.bookingType || b.bookingMode || 'Booking',
      days: Number(b.days) || 1,
      totalPrice: Number(b.totalPrice ?? b.total ?? 0) || 0,
      status: b.status || 'reserved',
      createdAt: b.createdAt,
    };
  });

  res.status(200).json({ status: 'success', bookings: mapped });
});

function cleanNotificationText(value) {
  if (value == null) return '';
  return String(value)
    .replace(/â€¢/g, '•')
    .replace(/â€”/g, '-')
    .replace(/â€“/g, '-')
    .replace(/\uFFFD/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeBookingModeKey(raw) {
  const value = String(raw || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (!value) return null;
  if (value.includes('self')) return 'self_drive';
  if (value.includes('driver') || value.includes('chauffeur')) return 'with_driver';
  return null;
}

function inferBookingModeForNotification(booking, vehicle) {
  const explicit = normalizeBookingModeKey(booking?.bookingType || booking?.bookingMode);
  if (explicit) return explicit;

  const selfRate = Number(vehicle?.selfDrivePrice ?? vehicle?.selfDriveRate) || 0;
  const driverRate = Number(vehicle?.withDriverPrice ?? vehicle?.withDriverRate) || 0;
  const total = Number(booking?.totalPrice ?? booking?.total ?? 0) || 0;
  const days = Number(booking?.days) || 0;
  const candidates = [];
  if (selfRate > 0) candidates.push({ type: 'self_drive', rate: selfRate });
  if (driverRate > 0) candidates.push({ type: 'with_driver', rate: driverRate });

  if (total > 0 && candidates.length > 0) {
    const matches = candidates.filter((c) => {
      if (days > 0) return Math.abs(c.rate * days - total) < 1;
      return total % c.rate === 0;
    });
    if (matches.length === 1) return matches[0].type;
    if (days > 0) {
      let best = null;
      for (const c of candidates) {
        const diff = Math.abs(c.rate * days - total);
        if (!best || diff < best.diff) best = { type: c.type, diff };
      }
      if (best && best.diff <= Math.max(1, total * 0.02)) return best.type;
    }
  }
  return null;
}

async function buildSellerVehicleKeyMap(sellerId) {
  const rentals = await RentalVehicle.find({ sellerId })
    .select('_id slug id name title make model year city selfDrivePrice selfDriveRate withDriverPrice withDriverRate')
    .lean();

  const keyToVehicle = new Map();
  const keySet = new Set();
  rentals.forEach((r) => {
    [r._id?.toString(), r.slug, r.id, r.name, r.title].filter(Boolean).forEach((k) => {
      const str = String(k);
      keyToVehicle.set(str, r);
      keySet.add(str);
    });
  });

  const vehicleKeys = [...keySet];
  const vehicleObjectIds = vehicleKeys
    .filter((k) => mongoose.Types.ObjectId.isValid(k) && String(new mongoose.Types.ObjectId(k)) === String(k))
    .map((k) => new mongoose.Types.ObjectId(k));
  const allVehicleKeys = [...vehicleKeys, ...vehicleObjectIds];

  return { rentals, keyToVehicle, vehicleKeys, allVehicleKeys };
}

exports.getSellerNotifications = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can view booking notifications.', 403));
  }

  const { keyToVehicle, allVehicleKeys } = await buildSellerVehicleKeyMap(req.user._id);
  if (allVehicleKeys.length === 0) {
    return res.status(200).json({ status: 'success', notifications: [], unreadCount: 0, totalCount: 0 });
  }

  const bookings = await RentalBooking.find({
    $or: [
      { vehicleId: { $in: allVehicleKeys } },
      { rentalVehicleId: { $in: allVehicleKeys } },
    ],
    $expr: { $ne: [{ $toLower: { $ifNull: ['$status', ''] } }, 'cancelled'] },
  })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const notifications = bookings.map((b) => {
    const rawKey = b.vehicleId || b.rentalVehicleId || '';
    const v = keyToVehicle.get(String(rawKey)) || null;
    const rawVehicleTitle =
      cleanNotificationText(v?.title) ||
      cleanNotificationText([v?.make, v?.model, v?.year].filter(Boolean).join(' ')) ||
      cleanNotificationText(v?.name) ||
      cleanNotificationText(b.vehicleTitle || b.carName) ||
      'Rental Vehicle';

    const modeKey = inferBookingModeForNotification(b, v);
    const bookingType = modeKey === 'with_driver' ? 'With Driver' : modeKey === 'self_drive' ? 'Self-Drive' : cleanNotificationText(b.bookingType || b.bookingMode) || 'Self-Drive';
    const days = Math.max(1, Number(b.days) || 1);
    const totalPrice = Number(b.totalPrice ?? b.total ?? 0) || 0;
    const matchedRate = modeKey === 'with_driver'
      ? Number(v?.withDriverPrice ?? v?.withDriverRate) || 0
      : Number(v?.selfDrivePrice ?? v?.selfDriveRate) || 0;
    const dailyRate = matchedRate > 0 ? matchedRate : (totalPrice > 0 ? Math.round(totalPrice / days) : 0);

    const statusLower = String(b.status || '').trim().toLowerCase();
    let type = 'new_booking';
    if (statusLower === 'completed' || b.tripCompleted === true) {
      type = 'trip_completed';
    } else if (statusLower === 'reserved') {
      type = 'trip_confirmed';
    }

    const pickupLoc = cleanNotificationText(b.pickupLocation || '');
    const city = cleanNotificationText(v?.city || (pickupLoc.includes(',') ? pickupLoc.split(',').pop() : pickupLoc));
    const bookingIdStr = String(b._id);

    return {
      id: bookingIdStr,
      bookingId: bookingIdStr,
      bookingCode: `#BK-${bookingIdStr.slice(-6).toUpperCase()}`,
      type,
      status: statusLower || 'reserved',
      unread: b.readBySeller !== true,
      createdAt: b.createdAt,
      vehicleId: v?._id ? String(v._id) : (b.vehicleId ? String(b.vehicleId) : null),
      vehicleSlug: v?.slug || null,
      vehicleTitle: rawVehicleTitle,
      customerName: cleanNotificationText(b.customerName || 'Customer'),
      customerAvatar: null,
      bookingType,
      days,
      startDate: b.pickupDate || null,
      endDate: b.dropoffDate || null,
      city,
      totalPrice,
      dailyRate,
    };
  });

  const unreadCount = notifications.filter((n) => n.unread).length;

  res.status(200).json({
    status: 'success',
    notifications,
    unreadCount,
    totalCount: notifications.length,
  });
});

exports.markSellerNotificationRead = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can update booking notifications.', 403));
  }

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new AppError('Invalid notification ID.', 400));
  }

  const { allVehicleKeys } = await buildSellerVehicleKeyMap(req.user._id);
  if (allVehicleKeys.length === 0) {
    return next(new AppError('Notification not found.', 404));
  }

  const updated = await RentalBooking.findOneAndUpdate(
    {
      _id: id,
      $or: [
        { vehicleId: { $in: allVehicleKeys } },
        { rentalVehicleId: { $in: allVehicleKeys } },
      ],
    },
    { $set: { readBySeller: true, sellerReadAt: new Date() } },
    { new: true }
  );
  if (!updated) {
    return next(new AppError('Notification not found.', 404));
  }

  const unreadCount = await RentalBooking.countDocuments({
    $or: [
      { vehicleId: { $in: allVehicleKeys } },
      { rentalVehicleId: { $in: allVehicleKeys } },
    ],
    $expr: { $ne: [{ $toLower: { $ifNull: ['$status', ''] } }, 'cancelled'] },
    readBySeller: { $ne: true },
  });

  res.status(200).json({ status: 'success', id: String(updated._id), unreadCount });
});

exports.markAllSellerNotificationsRead = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can update booking notifications.', 403));
  }

  const { allVehicleKeys } = await buildSellerVehicleKeyMap(req.user._id);
  if (allVehicleKeys.length > 0) {
    await RentalBooking.updateMany(
      {
        $or: [
          { vehicleId: { $in: allVehicleKeys } },
          { rentalVehicleId: { $in: allVehicleKeys } },
        ],
        readBySeller: { $ne: true },
      },
      { $set: { readBySeller: true, sellerReadAt: new Date() } }
    );
  }

  res.status(200).json({ status: 'success', unreadCount: 0 });
});

exports.createRental = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    cleanupUploads(req.files);
    return next(new AppError('Only seller accounts can post rental ads.', 403));
  }

  const files = req.files || [];
  if (!files.length) {
    return next(new AppError('At least one image file is required.', 400));
  }

  const body = req.body || {};
  const title = String(body.title || '').trim();
  const city = String(body.city || '').trim();
  const year = Number(body.year);
  const color = String(body.color || 'White').trim();
  const selfDrivePrice = parseRate(body.selfDrivePrice);
  const withDriverPrice = parseRate(body.withDriverPrice);

  if (!title) {
    cleanupUploads(files);
    return next(new AppError('Rental title is required.', 400));
  }
  if (!city) {
    cleanupUploads(files);
    return next(new AppError('City is required.', 400));
  }
  if (!Number.isFinite(year) || year < 1980 || year > new Date().getFullYear() + 1) {
    cleanupUploads(files);
    return next(new AppError('A valid year is required.', 400));
  }
  if (!ALLOWED_COLORS.includes(color)) {
    cleanupUploads(files);
    return next(new AppError('Invalid color selected.', 400));
  }
  if (
    (Number.isNaN(selfDrivePrice) || (selfDrivePrice !== null && selfDrivePrice < 0)) ||
    (Number.isNaN(withDriverPrice) || (withDriverPrice !== null && withDriverPrice < 0))
  ) {
    cleanupUploads(files);
    return next(new AppError('Invalid rental price.', 400));
  }
  const hasSelfDrive = selfDrivePrice !== null && selfDrivePrice > 0;
  const hasWithDriver = withDriverPrice !== null && withDriverPrice > 0;
  if (!hasSelfDrive && !hasWithDriver) {
    cleanupUploads(files);
    return next(new AppError('Enter a valid positive Self Drive or With Driver price.', 400));
  }

  const driverOption = hasSelfDrive && hasWithDriver
    ? 'both'
    : hasSelfDrive
    ? 'self-drive'
    : 'with-driver';
  const images = mapUploadedImages(files);
  const badges = parseBadges(body.badges ?? body.categoryBadges) || [];
  const make = String(body.make || '').trim();
  const model = String(body.model || '').trim();
  const slugBase = slugifyRentalText([make, model, year].filter(Boolean).join('-')) || 'rental-car';
  let slug = await generateUniqueRentalSlug(make, model, year);
  let rental;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      rental = await RentalVehicle.create({
        sellerId: req.user._id,
        slug,
        title,
        name: title,
        make,
        model,
        variant: String(body.variant || '').trim(),
        year,
        transmission: String(body.transmission || 'Automatic').trim(),
        fuel: String(body.fuelType || 'petrol').trim(),
        fuelType: String(body.fuelType || 'petrol').trim(),
        category: String(body.category || 'Sedan').trim(),
        type: String(body.category || 'Sedan').trim(),
        color,
        city,
        badges,
        selfDrivePrice: hasSelfDrive ? selfDrivePrice : null,
        withDriverPrice: hasWithDriver ? withDriverPrice : null,
        selfDriveRate: hasSelfDrive ? selfDrivePrice : null,
        withDriverRate: hasWithDriver ? withDriverPrice : null,
        pricePerDay: hasSelfDrive ? selfDrivePrice : withDriverPrice,
        driverOption,
        chauffeur: hasWithDriver,
        description: String(body.description || '').trim(),
        whatsappNumber: String(body.whatsappNumber || '').trim(),
        image: images[0],
        images,
        status: 'available',
        isReserved: false,
      });
      break;
    } catch (err) {
      if (err.code === 11000 && err.keyPattern?.slug && attempt === 0) {
        slug = `${slugBase}-${rentalSlugSuffix()}`;
        continue;
      }
      cleanupUploads(files);
      throw err;
    }
  }

  res.status(201).json({ status: 'success', rental });
});

exports.updateRental = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    cleanupUploads(req.files);
    return next(new AppError('Only seller accounts can update rental listings.', 403));
  }

  const rental = await RentalVehicle.findById(req.params.id);
  if (!rental || !rental.sellerId) {
    cleanupUploads(req.files);
    return next(new AppError('Rental not found.', 404));
  }
  if (rental.sellerId.toString() !== req.user._id.toString()) {
    cleanupUploads(req.files);
    return next(new AppError('Not authorized to modify this rental.', 403));
  }

  const body = req.body || {};
  const files = req.files || [];
  const updates = {};
  let invalidMessage = null;

  if (body.title !== undefined) {
    const title = String(body.title).trim();
    if (!title) invalidMessage = 'Rental title is required.';
    else {
      updates.title = title;
      updates.name = title;
    }
  }
  if (body.make !== undefined) updates.make = String(body.make).trim();
  if (body.model !== undefined) updates.model = String(body.model).trim();
  if (body.variant !== undefined) updates.variant = String(body.variant).trim();
  if (body.year !== undefined) {
    const year = Number(body.year);
    if (!Number.isFinite(year) || year < 1980 || year > new Date().getFullYear() + 1) {
      invalidMessage = 'A valid year is required.';
    } else updates.year = year;
  }
  if (body.city !== undefined) {
    const city = String(body.city).trim();
    if (!city) invalidMessage = 'City is required.';
    else updates.city = city;
  }
  if (body.category !== undefined) {
    const category = String(body.category).trim();
    updates.category = category;
    updates.type = category;
  }
  if (body.transmission !== undefined) updates.transmission = String(body.transmission).trim();
  if (body.fuelType !== undefined) {
    updates.fuelType = String(body.fuelType).trim();
    updates.fuel = updates.fuelType;
  }
  if (body.description !== undefined) updates.description = String(body.description).trim();
  if (body.whatsappNumber !== undefined) updates.whatsappNumber = String(body.whatsappNumber).trim();
  if (body.color !== undefined) {
    const color = String(body.color).trim();
    if (!ALLOWED_COLORS.includes(color)) invalidMessage = 'Invalid color selected.';
    else updates.color = color;
  }
  if (body.badges !== undefined || body.categoryBadges !== undefined) {
    updates.badges = parseBadges(body.badges ?? body.categoryBadges);
  }
  if (body.status !== undefined) {
    const status = normalizeRentalStatus(body.status);
    if (!status) invalidMessage = 'Invalid rental status.';
    else {
      if (status === 'available' && rental.reservedBookingId) {
        await RentalBooking.updateOne({ _id: rental.reservedBookingId }, { $set: { status: 'cancelled' } });
      }
      updates.status = status;
      updates.isReserved = status !== 'available';
      updates.hasActiveBooking = false;
      updates.reservedBookingId = null;
      updates.reservedAt = null;
    }
  }

  const currentSelf = rental.selfDrivePrice ?? rental.selfDriveRate;
  const currentWithDriver = rental.withDriverPrice ?? rental.withDriverRate;
  const nextSelf = body.selfDrivePrice !== undefined ? parseRate(body.selfDrivePrice) : currentSelf;
  const nextWithDriver = body.withDriverPrice !== undefined ? parseRate(body.withDriverPrice) : currentWithDriver;

  if (
    (Number.isNaN(nextSelf) || (nextSelf !== null && nextSelf < 0)) ||
    (Number.isNaN(nextWithDriver) || (nextWithDriver !== null && nextWithDriver < 0))
  ) {
    invalidMessage = 'Invalid rental price.';
  } else {
    const hasSelfDrive = nextSelf !== null && nextSelf > 0;
    const hasWithDriver = nextWithDriver !== null && nextWithDriver > 0;
    if (!hasSelfDrive && !hasWithDriver) {
      invalidMessage = 'Enter a valid positive Self Drive or With Driver price.';
    } else {
      updates.selfDrivePrice = hasSelfDrive ? nextSelf : null;
      updates.withDriverPrice = hasWithDriver ? nextWithDriver : null;
      updates.selfDriveRate = hasSelfDrive ? nextSelf : null;
      updates.withDriverRate = hasWithDriver ? nextWithDriver : null;
      updates.pricePerDay = hasSelfDrive ? nextSelf : nextWithDriver;
      updates.driverOption = hasSelfDrive && hasWithDriver
        ? 'both'
        : hasSelfDrive
        ? 'self-drive'
        : 'with-driver';
      updates.chauffeur = hasWithDriver;
    }
  }

  if (invalidMessage) {
    cleanupUploads(files);
    return next(new AppError(invalidMessage, 400));
  }

  if (body.keepImages !== undefined || files.length) {
    let keepImages = null;
    if (body.keepImages !== undefined) {
      try {
        const parsed = JSON.parse(body.keepImages);
        if (!Array.isArray(parsed)) throw new Error('keepImages must be an array');
        const existingUrls = (rental.images || []).map(normalizeImageValue).filter(Boolean);
        keepImages = parsed
          .map((item) => String(item || '').trim())
          .filter((item) => existingUrls.includes(item));
      } catch {
        cleanupUploads(files);
        return next(new AppError('Invalid image selection.', 400));
      }
    } else {
      keepImages = (rental.images || []).map(normalizeImageValue).filter(Boolean);
    }

    const newImages = mapUploadedImages(files);
    const finalImages = [...keepImages, ...newImages].slice(0, 10);

    if (!finalImages.length) {
      cleanupUploads(files);
      return next(new AppError('At least one car photo is required.', 400));
    }

    const removed = (rental.images || []).filter((img) => !keepImages.includes(normalizeImageValue(img)));
    removeStoredImages(removed);
    updates.images = finalImages;
    updates.image = finalImages[0];
  }

  Object.assign(rental, updates);
  await rental.save();

  res.status(200).json({ status: 'success', rental });
});

exports.updateRentalStatus = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can update rental status.', 403));
  }

  const rental = await RentalVehicle.findById(req.params.id);
  if (!rental || !rental.sellerId) return next(new AppError('Rental not found.', 404));
  if (rental.sellerId.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to modify this rental.', 403));
  }

  const status = normalizeRentalStatus((req.body || {}).status);
  if (!status || !RENTAL_STATUSES.includes(status)) {
    return next(new AppError('Invalid rental status.', 400));
  }

  const updates = await applyRentalStatus(rental, status);
  const updated = await RentalVehicle.findOneAndUpdate(
    { _id: rental._id, sellerId: req.user._id },
    { $set: updates },
    { runValidators: true, new: true }
  );
  if (!updated) return next(new AppError('Rental not found.', 404));

  res.status(200).json({ status: 'success', rental: updated });
});

exports.completeRentalTrip = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can complete rental trips.', 403));
  }

  const rental = await RentalVehicle.findById(req.params.id);
  if (!rental || !rental.sellerId) return next(new AppError('Rental not found.', 404));
  if (rental.sellerId.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to modify this rental.', 403));
  }
  if (String(rental.status || '').trim().toLowerCase() !== 'booked' || rental.hasActiveBooking !== true) {
    return next(new AppError('Trip can only be completed for bookings made through the Booking Summary form.', 400));
  }

  const updated = await RentalVehicle.findOneAndUpdate(
    { _id: rental._id, sellerId: req.user._id, status: 'booked', hasActiveBooking: true },
    {
      $set: { status: 'available', isReserved: false, hasActiveBooking: false, reservedBookingId: null, reservedAt: null },
      $inc: { completedTrips: 1 },
    },
    { new: true }
  );
  if (!updated) return next(new AppError('Rental status changed; please refresh.', 409));

  const bookingFilters = [];
  if (rental.reservedBookingId) bookingFilters.push({ _id: rental.reservedBookingId });
  const keyVariants = [rental._id?.toString(), rental.slug, rental.id, rental.name, rental.title].filter(Boolean).map(String);
  const objectIdVariants = keyVariants
    .filter((k) => mongoose.Types.ObjectId.isValid(k) && String(new mongoose.Types.ObjectId(k)) === String(k))
    .map((k) => new mongoose.Types.ObjectId(k));
  const allKeysForQuery = [...keyVariants, ...objectIdVariants];
  if (allKeysForQuery.length) {
    bookingFilters.push({ vehicleId: { $in: allKeysForQuery }, status: { $ne: 'completed' } });
    bookingFilters.push({ rentalVehicleId: { $in: allKeysForQuery }, status: { $ne: 'completed' } });
  }
  if (bookingFilters.length) {
    await RentalBooking.updateMany(
      { $or: bookingFilters },
      { $set: { status: 'completed', tripCompleted: true, completedAt: new Date() } }
    );
  }

  res.status(200).json({ status: 'success', rental: { ...(updated.toObject ? updated.toObject() : updated), activeBookingType: null, activeBookingTotalPrice: null } });
});

exports.deleteRental = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can delete rental ads.', 403));
  }

  const rental = await RentalVehicle.findById(req.params.id);
  if (!rental || !rental.sellerId) return next(new AppError('Rental not found.', 404));
  if (rental.sellerId.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to delete this rental.', 403));
  }

  removeStoredImages(rental.images);
  await rental.deleteOne();

  res.status(200).json({ status: 'success', message: 'Rental ad deleted.' });
});
