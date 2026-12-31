const mongoose = require('mongoose');
const RentalBooking = require('../models/RentalBooking');
const RentalVehicle = require('../models/RentalVehicle');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const { formatWhatsAppPhone } = require('../utils/phone');
const { send_whatsapp_message } = require('../utils/whatsapp');

const formatPickupLocation = (loc) => {
  const text = String(loc || '').trim();
  const match = text.match(/^pinned location\s*(\([^)]+\))$/i);
  if (match) return `Pinned Location\n${match[1]}`;
  return text;
};

const formatBookingDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr).trim();
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatBookingTime = (timeStr) => {
  if (!timeStr) return '';
  const s = String(timeStr).trim();
  const match = s.match(/^(\d{1,2}):(\d{2})(?:\s*([AaPp][Mm]))?$/);
  if (!match) return s;
  let hour = parseInt(match[1], 10);
  const minute = match[2];
  let period = match[3];
  if (!period) {
    period = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
  } else {
    period = period.toUpperCase();
    hour = hour % 12 || 12;
  }
  return `${hour}:${minute} ${period}`;
};

const formatPKR = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;

exports.createRentalBooking = catchAsync(async (req, res, next) => {
  if (!req.user || req.user.role !== 'buyer') {
    return next(new AppError('Only buyer accounts can book rental vehicles.', 403));
  }

  const {
    name,
    phone,
    cnic,
    notes,
    carName,
    bookingMode,
    bookingType,
    pickupLocation,
    dropoffLocation,
    pickupDate,
    pickupTime,
    dropoffDate,
    dropoffTime,
    days,
    total,
    totalPrice,
    vehicleId,
    vehicleTitle,
    color,
    image,
  } = req.body || {};

  const customerName = String(name || '').trim();
  const customerPhone = String(phone || '').trim();
  const carLabel = String(vehicleTitle || carName || '').trim();
  const selectedType = String(bookingType || bookingMode || '').trim();

  if (!customerName || !customerPhone || !carLabel || !pickupLocation) {
    return next(new AppError('Name, phone, car name, and pickup location are required.', 400));
  }

  const formattedPhone = formatWhatsAppPhone(customerPhone);
  if (!formattedPhone) {
    return next(new AppError('Invalid phone number.', 400));
  }

  const trimmedVehicleId = vehicleId ? String(vehicleId).trim() : '';
  const vehicleLookup = trimmedVehicleId
    ? {
        $or: [
          ...(mongoose.Types.ObjectId.isValid(trimmedVehicleId) ? [{ _id: trimmedVehicleId }] : []),
          { slug: trimmedVehicleId },
          { id: trimmedVehicleId },
          { name: carLabel },
          { title: carLabel },
        ],
      }
    : { $or: [{ name: carLabel }, { title: carLabel }] };

  const vehicle = await RentalVehicle.findOne(vehicleLookup);

  if (
    vehicle &&
    (vehicle.isReserved === true ||
      vehicle.status === 'reserved' ||
      vehicle.status === 'booked' ||
      vehicle.reservedBookingId)
  ) {
    return next(new AppError('This vehicle is already reserved/booked.', 409));
  }

  const pickupLocationFormatted = formatPickupLocation(pickupLocation);
  const dropoffLocationFormatted = formatPickupLocation(dropoffLocation || pickupLocation);
  const formattedDate = formatBookingDate(pickupDate);
  const formattedTime = formatBookingTime(pickupTime);
  const formattedDropoffDate = formatBookingDate(dropoffDate);
  const formattedDropoffTime = formatBookingTime(dropoffTime);
  const price = Number(totalPrice ?? total ?? 0);
  const carColor = String(color || vehicle?.color || '').trim();

  const message = `🎉 *AutoMarket - BOOKING CONFIRMED!*

Hello ${customerName},

Your car booking has been successfully confirmed.

🚘 *BOOKING DETAILS*

🚗 *Car:* ${carLabel}
${carColor ? `🎨 *Color:* ${carColor}\n` : ''}🛞 *Booking Type:* ${selectedType || 'With Driver'}

📍 *Pickup Location:* ${pickupLocationFormatted}

🏁 *Drop-off Location:* ${dropoffLocationFormatted}

📅 *Pick-up:* ${formattedDate}${formattedTime ? ` • ${formattedTime}` : ''}

📅 *Drop-off:* ${formattedDropoffDate}${formattedDropoffTime ? ` • ${formattedDropoffTime}` : ''}

💰 *Total Price:* ${formatPKR(price)}

━━━━━━━━━━━━━━━━━━

✅ *Status:* RESERVED / BOOKED

Thank you for choosing AutoMarket! We appreciate your trust. Wishing you a safe and comfortable journey!

*Have a great ride with AutoMarket!* 🚘`;

  const booking = await RentalBooking.create({
    customerName,
    customerPhone,
    formattedPhone,
    cnic,
    notes,
    carName: carLabel,
    vehicleId: vehicleId || vehicle?.slug || undefined,
    vehicleTitle: carLabel,
    color: carColor || undefined,
    bookingType: selectedType || undefined,
    bookingMode: selectedType || undefined,
    pickupLocation: String(pickupLocation).trim(),
    dropoffLocation: String(dropoffLocation || pickupLocation).trim(),
    pickupDate,
    pickupTime,
    dropoffDate,
    dropoffTime,
    days,
    total: total ?? price,
    totalPrice: price,
    status: 'reserved',
    whatsappMessage: message,
    whatsappStatus: 'failed',
    whatsappResponse: null,
    whatsappError: null,
  });

  let reservedVehicle = null;
  const availableFilter = {
    isReserved: { $ne: true },
    status: { $in: ['available', 'active', null] },
    reservedBookingId: null,
  };

  if (vehicle) {
    reservedVehicle = await RentalVehicle.findOneAndUpdate(
      { _id: vehicle._id, ...availableFilter },
      {
        $set: {
          isReserved: true,
          status: 'booked',
          hasActiveBooking: true,
          reservedBookingId: booking._id,
          reservedAt: new Date(),
        },
      },
      { new: true }
    );
  } else if (trimmedVehicleId) {
    reservedVehicle = await RentalVehicle.findOneAndUpdate(
      { slug: trimmedVehicleId, ...availableFilter },
      {
        $setOnInsert: {
          id: trimmedVehicleId,
          slug: trimmedVehicleId,
          name: carLabel,
          title: carLabel,
          color: carColor || undefined,
          image: image || undefined,
          images: image ? [image] : [],
        },
        $set: {
          isReserved: true,
          status: 'booked',
          hasActiveBooking: true,
          reservedBookingId: booking._id,
          reservedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  if (!reservedVehicle && (vehicle || vehicleId)) {
    await RentalBooking.deleteOne({ _id: booking._id });
    return next(new AppError('This vehicle is already reserved/booked.', 409));
  }

  let whatsappStatus = 'failed';
  let whatsappResponse = null;
  let whatsappError = null;

  try {
    whatsappResponse = await send_whatsapp_message(formattedPhone, message);
    whatsappStatus = 'sent';
  } catch (err) {
    whatsappError = err.response?.data?.error?.message || err.message || 'Failed to send WhatsApp message';
    if (err.response?.data) whatsappResponse = err.response.data;
    console.error('WhatsApp booking message failed:', whatsappError, err.response?.data || '');
  }

  booking.whatsappStatus = whatsappStatus;
  booking.whatsappResponse = whatsappResponse;
  booking.whatsappError = whatsappError;
  await booking.save();

  res.status(201).json({
    status: 'success',
    message:
      whatsappStatus === 'sent'
        ? 'Booking confirmed and WhatsApp message sent.'
        : 'Booking saved and vehicle reserved, but WhatsApp message failed.',
    booking,
    vehicle: reservedVehicle,
  });
});

exports.deleteRentalBooking = catchAsync(async (req, res, next) => {
  const booking = await RentalBooking.findByIdAndDelete(req.params.id);

  if (!booking) {
    return next(new AppError('Booking not found.', 404));
  }

  const releaseFilter = [{ reservedBookingId: booking._id }];
  if (booking.vehicleId) releaseFilter.push({ slug: booking.vehicleId, reservedBookingId: null });
  const released = await RentalVehicle.updateMany(
    { $or: releaseFilter },
    { $set: { isReserved: false, status: 'available', hasActiveBooking: false, reservedBookingId: null, reservedAt: null } }
  );

  res.status(200).json({
    status: 'success',
    message: 'Booking deleted and vehicle released.',
    booking,
    releasedVehicles: released.modifiedCount,
  });
});
