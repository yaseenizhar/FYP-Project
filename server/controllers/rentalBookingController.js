const RentalBooking = require('../models/RentalBooking');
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

exports.createRentalBooking = catchAsync(async (req, res, next) => {
  const {
    name,
    phone,
    cnic,
    notes,
    carName,
    bookingMode,
    pickupLocation,
    pickupDate,
    pickupTime,
    dropoffDate,
    dropoffTime,
    days,
    total,
  } = req.body || {};

  if (!name || !phone || !carName || !pickupLocation) {
    return next(new AppError('Name, phone, car name, and pickup location are required.', 400));
  }

  const formattedPhone = formatWhatsAppPhone(phone);
  if (!formattedPhone) {
    return next(new AppError('Invalid phone number.', 400));
  }

  const customerName = String(name).trim();
  const pickupLocationFormatted = formatPickupLocation(pickupLocation);
  const formattedDate = formatBookingDate(pickupDate);
  const formattedTime = formatBookingTime(pickupTime);

  const message = `🎉 *AutoMarket - BOOKING CONFIRMED!*

Hello ${customerName},

Your car booking has been successfully confirmed.

🚘 *BOOKING DETAILS*

🚗 *Car:* ${carName}

📍 *Pickup Location:* ${pickupLocationFormatted}

📅 *Date:* ${formattedDate}

⏰ *Pickup Time:* ${formattedTime}

━━━━━━━━━━━━━━━━━━

✅ *Thank you for choosing AutoMarket!*

We appreciate your trust. Wishing you a safe and comfortable journey!

*Have a great ride with AutoMarket!* 🚘`;

  let whatsappStatus = 'failed';
  let whatsappResponse = null;
  let whatsappError = null;

  try {
    whatsappResponse = await send_whatsapp_message(formattedPhone, message);
    whatsappStatus = 'sent';
  } catch (err) {
    whatsappError = err.response?.data?.error?.message || err.message || 'Failed to send WhatsApp message';
  }

  const booking = await RentalBooking.create({
    customerName,
    customerPhone: phone,
    formattedPhone,
    cnic,
    notes,
    carName,
    bookingMode,
    pickupLocation: String(pickupLocation).trim(),
    pickupDate,
    pickupTime,
    dropoffDate,
    dropoffTime,
    days,
    total,
    whatsappMessage: message,
    whatsappStatus,
    whatsappResponse,
    whatsappError,
  });

  res.status(201).json({
    status: 'success',
    message: whatsappStatus === 'sent' ? 'Booking confirmed and WhatsApp message sent.' : 'Booking saved but WhatsApp message failed.',
    booking,
  });
});
