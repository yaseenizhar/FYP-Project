import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarCheck2,
  CalendarDays,
  CarFront,
  Check,
  ChevronRight,
  CreditCard,
  Fuel,
  Gauge,
  MapPin,
  MessageSquareText,
  Phone,
  Snowflake,
  User,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '../../utils/axios';
import { rateFor } from './rentalData';

const formatPKR = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;

function BrandSvg({ brand }) {
  const b = String(brand || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', xmlns: 'http://www.w3.org/2000/svg', 'aria-hidden': true };
  switch (b) {
    case 'toyota':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="12" rx="10.5" ry="6.5" stroke="#EB0A1E" strokeWidth="1.6" />
          <ellipse cx="12" cy="12" rx="3.4" ry="5.8" stroke="#EB0A1E" strokeWidth="1.6" />
          <ellipse cx="12" cy="12" rx="9.2" ry="2.3" stroke="#EB0A1E" strokeWidth="1.6" />
        </svg>
      );
    case 'honda':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="4" stroke="#1f2937" strokeWidth="1.6" />
          <path d="M8 7v10M16 7v10M8 12h8" stroke="#CC0000" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'suzuki':
      return (
        <svg {...common}>
          <path d="M16.5 6.5c-1.2-1-2.8-1.5-4.5-1.5-3 0-5 1.6-5 3.8 0 2 1.6 3 4.6 3.6l1 .2c1.8.4 2.6.9 2.6 1.8 0 1.1-1.2 1.8-3 1.8-1.6 0-3.1-.5-4.4-1.6" stroke="#0050A0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 5l2 2M17 17l-2 2" stroke="#E21B23" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'kia':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <ellipse cx="12" cy="12" rx="10.5" ry="5.5" stroke="#05141F" strokeWidth="1.5" />
          <path d="M6 14.5V9.5h1.8v1.9l2.2-1.9h2.2l-2.6 2.3 2.8 2.7h-2.3l-2.3-2.2v2.2H6zm7 0V9.5h1.7v5H13zm2.8 0 2.1-5h1.8l2.1 5h-1.8l-.3-.9h-1.8l-.3.9h-1.8zm2.6-2.2h.8l-.4-1.3-.4 1.3z" fill="#05141F" />
        </svg>
      );
    case 'hyundai':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="12" rx="10" ry="6" stroke="#002C5F" strokeWidth="1.6" />
          <path d="M8.2 8.5c1.2 1.4 1.8 2.4 1.8 3.5s-.6 2.1-1.8 3.5M15.8 8.5c-1.2 1.4-1.8 2.4-1.8 3.5s.6 2.1 1.8 3.5M10 12h4" stroke="#002C5F" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'nissan':
      return (
        <svg {...common}>
          <rect x="3" y="9.5" width="18" height="5" rx="2.5" fill="#C3002F" />
          <ellipse cx="12" cy="12" rx="9.5" ry="5.5" stroke="#111827" strokeWidth="1.4" />
          <path d="M6.2 10.2h11.6" stroke="#C3002F" strokeWidth="2" />
        </svg>
      );
    case 'mitsubishi':
      return (
        <svg {...common}>
          <path d="M12 3l3.2 5.2L12 13.4 8.8 8.2 12 3zM8.8 13.4l3.2 5.2H5.6l3.2-5.2zM15.2 13.4l3.2 5.2h-6.4l3.2-5.2z" fill="#E60012" />
        </svg>
      );
    case 'bmw':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.5" stroke="#111827" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="6.2" stroke="#111827" strokeWidth="1.2" />
          <path d="M12 5.8A6.2 6.2 0 0 1 18.2 12H12V5.8zM12 18.2A6.2 6.2 0 0 1 5.8 12H12v6.2z" fill="#0066B1" />
          <path d="M12 5.8A6.2 6.2 0 0 0 5.8 12H12V5.8zM12 18.2A6.2 6.2 0 0 0 18.2 12H12v6.2z" fill="#E5E7EB" />
        </svg>
      );
    case 'mercedesbenz':
    case 'mercedes':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.5" stroke="#374151" strokeWidth="1.6" />
          <path d="M12 4.5v7.2l6.2 3.6M12 11.7 5.8 15.3" stroke="#374151" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'audi':
      return (
        <svg {...common} viewBox="0 0 28 24">
          <circle cx="7" cy="12" r="5" stroke="#111827" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="5" stroke="#111827" strokeWidth="1.5" />
          <circle cx="17" cy="12" r="5" stroke="#111827" strokeWidth="1.5" />
          <circle cx="22" cy="12" r="5" stroke="#111827" strokeWidth="1.5" />
        </svg>
      );
    case 'mg':
      return (
        <svg {...common}>
          <path d="M12 3.5l6 2.5 2.5 6-2.5 6-6 2.5-6-2.5L3.5 12 6 6l6-2.5z" stroke="#B91C1C" strokeWidth="1.5" />
          <path d="M8.2 14.5V9.5l2 2.3 1.8-2.3 2 2.3V9.5M16.2 14.5c-1.4 0-2.4-1.1-2.4-2.5s1-2.5 2.4-2.5c.8 0 1.4.3 1.8.8" stroke="#111827" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'changan':
      return (
        <svg {...common}>
          <path d="M12 4l7 4.5L16.5 20 12 16.5 7.5 20 5 8.5 12 4z" fill="#1D4ED8" opacity="0.12" />
          <path d="M12 4l7 4.5M12 4 5 8.5M12 4v12.5M5 8.5 7.5 20 12 16.5 16.5 20 19 8.5" stroke="#1D4ED8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'proton':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.5" stroke="#111827" strokeWidth="1.5" />
          <path d="M8 15.5c.8-2.4 2.2-4 4-5 1.8-1 3.2-1 4.5-.2-1 .2-1.8.8-2.4 1.7 1 .1 1.8.6 2.4 1.5-1.3.1-2.4.6-3.3 1.5.8.6 1.3 1.4 1.5 2.4-1.6-.4-3-.2-4.2.7-.9-1-.9-1.9-.5-2.6z" fill="#16A34A" />
        </svg>
      );
    case 'haval':
      return (
        <svg {...common}>
          <path d="M4 7h16v2.5H13V17h-2v-7.5H4V7zm10.5 4H20V17h-2v-3.5h-3.5V11z" fill="#2563EB" />
        </svg>
      );
    case 'ford':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="12" rx="10" ry="5.5" fill="#003399" />
          <ellipse cx="12" cy="12" rx="8.8" ry="4.5" stroke="#E5E7EB" strokeWidth="0.8" />
          <path d="M7 13.5c1-1.8 2.2-2.7 3.8-2.7 1 0 1.6.4 1.6 1 0 .5-.4.8-1 .9l-.6.1c.8.2 1.2.7 1.2 1.3 0 1-1 1.7-2.5 1.7-1.1 0-2-.3-2.5-.8m4.2-1.8 1.8-2.4h1.2l-.8 3.2m1.2-3.2h1.3c.8 0 1.2.3 1.2.9 0 .8-.7 1.3-1.8 1.4h-.5" stroke="#E5E7EB" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

function BrandLogo({ brand }) {
  const svg = BrandSvg({ brand });
  if (!svg) {
    return (
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
        <CarFront size={16} strokeWidth={2.1} />
      </span>
    );
  }
  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-sm">
      {svg}
    </span>
  );
}

function toDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatTime12(time) {
  if (!time) return '';
  if (/[ap]m/i.test(String(time))) return String(time);
  const [hRaw, mRaw] = String(time).split(':');
  const h = Number(hRaw);
  const m = Number(mRaw || 0);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return String(time);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatDateTime(dateLike, timeLike) {
  if (typeof dateLike === 'string' && /[a-z]/i.test(dateLike) && !/^\d{4}-\d{2}-\d{2}/.test(dateLike)) {
    return dateLike;
  }
  const d = toDate(dateLike);
  if (!d) return typeof dateLike === 'string' && dateLike ? dateLike : '\u2014';
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = formatTime12(timeLike);
  return time ? `${date} \u2022 ${time}` : date;
}

function normalize(props) {
  const { vehicle, car, trip, mode, location, pickup, dropoff, days, onSubmitBooking } = props;
  const isLegacy = !vehicle && !!car;
  if (!vehicle && !car) return null;

  if (isLegacy) {
    const bookingMode = mode || 'With Driver';
    const dayCount = Math.max(1, Number(days || 1));
    const pricePerDay = Number(rateFor ? rateFor(car, bookingMode) : (bookingMode === 'Self Drive' ? car.selfDriveRate : car.withDriverRate) || 0);
    return {
      isLegacy: true,
      vehicle: {
        brand: car.make || car.brand || 'Vehicle',
        model: car.name || car.model || 'Vehicle',
        year: car.year,
        image: car.image,
        transmission: car.transmission || 'Automatic',
        seats: car.seats || 5,
        ac: car.ac ?? true,
        fuel: car.fuel || 'Petrol',
        withDriver: bookingMode !== 'Self Drive',
        bookingMode,
        pricePerDay,
      },
      trip: {
        pickupLocation: location?.address || '\u2014',
        pickupDateTime: formatDateTime(pickup?.date, pickup?.time),
        dropoffDateTime: formatDateTime(dropoff?.date, dropoff?.time),
        days: dayCount,
        totalPrice: pricePerDay * dayCount,
      },
      legacy: { car, mode: bookingMode, location, pickup, dropoff, days: dayCount, total: pricePerDay * dayCount },
      onSubmitBooking: typeof onSubmitBooking === 'function' ? onSubmitBooking : null,
    };
  }

  const dayCount = Math.max(1, Number(trip?.days || 1));
  const pricePerDay = Number(vehicle.pricePerDay || vehicle.rate || 0);
  const withDriver = vehicle.withDriver ?? vehicle.bookingMode === 'With Driver' ?? true;
  return {
    isLegacy: false,
    vehicle: {
      brand: vehicle.brand || vehicle.make || 'Vehicle',
      model: vehicle.model || vehicle.name || vehicle.title || 'Vehicle',
      year: vehicle.year,
      image: vehicle.image || vehicle.thumbnail,
      transmission: vehicle.transmission || 'Automatic',
      seats: vehicle.seats || 5,
      ac: vehicle.ac ?? true,
      fuel: vehicle.fuel || vehicle.fuelType || 'Petrol',
      withDriver,
      bookingMode: vehicle.bookingMode || (withDriver ? 'With Driver' : 'Self Drive'),
      pricePerDay,
    },
    trip: {
      pickupLocation: trip?.pickupLocation || trip?.pickup?.location || '\u2014',
      pickupDateTime: trip?.pickupDateTime || formatDateTime(trip?.pickup?.date, trip?.pickup?.time),
      dropoffDateTime: trip?.dropoffDateTime || formatDateTime(trip?.dropoff?.date, trip?.dropoff?.time),
      days: dayCount,
      totalPrice: Number(trip?.totalPrice ?? trip?.total ?? pricePerDay * dayCount),
    },
    legacy: null,
    onSubmitBooking: typeof onSubmitBooking === 'function' ? onSubmitBooking : null,
  };
}

function SectionHeader({ children }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="inline-flex rounded-full bg-[#0f172a] px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-white shadow-sm">
        {children}
      </span>
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

function Field({ label, icon, required, error, children, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className={`mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold ${error ? 'text-red-600' : 'text-slate-700'}`}>
        <span className={error ? 'text-red-500' : 'text-[#0f172a]'}>{icon}</span>
        {label}
        {required ? <span className="text-red-500">*</span> : <span className="font-medium text-slate-400">(optional)</span>}
      </span>
      {children}
      {error ? <span className="mt-1 block text-[11px] font-medium text-red-600">{error}</span> : null}
    </label>
  );
}

export default function BookingModal(props) {
  const { isOpen = true, onClose, onBooked } = props;
  const ctx = normalize(props);

  const [form, setForm] = useState({ name: '', phone: '', cnic: '', notes: '' });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(null);
  const closeGuard = useRef(false);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !ctx) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, !!ctx]);

  if (!isOpen || !ctx) return null;
  const { vehicle, trip, legacy, onSubmitBooking } = ctx;

  const errors = {
    name: form.name.trim() ? '' : 'Please enter your full name.',
    phone: /^[0-9+\-\s]{7,}$/.test(form.phone.trim()) ? '' : 'Enter a valid phone / WhatsApp number.',
  };
  const showNameError = (touched.name || submitted) && errors.name;
  const showPhoneError = (touched.phone || submitted) && errors.phone;

  const requestClose = () => {
    if (closeGuard.current || submitting) return;
    closeGuard.current = true;
    setClosing(true);
    closeTimer.current = setTimeout(() => {
      onClose?.();
    }, 180);
  };

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setSubmitted(true);
    if (errors.name || errors.phone) return;
    setSubmitting(true);
    const formData = {
      customerName: form.name.trim(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      cnic: form.cnic.trim(),
      notes: form.notes.trim(),
      vehicle,
      trip,
    };

    try {
      if (onSubmitBooking) {
        await onSubmitBooking(formData);
      } else if (legacy) {
        const payload = {
          name: form.name.trim(),
          phone: form.phone.trim(),
          cnic: form.cnic.trim(),
          notes: form.notes.trim(),
          carName: legacy.car.title || legacy.car.name,
          vehicleId: legacy.car.id,
          vehicleTitle: legacy.car.title || legacy.car.name,
          color: legacy.car.color,
          image: legacy.car.image,
          bookingType: legacy.mode,
          bookingMode: legacy.mode,
          pickupLocation: legacy.location?.address || '',
          dropoffLocation: legacy.location?.address || '',
          pickupDate: legacy.pickup?.date ? new Date(legacy.pickup.date).toISOString() : '',
          pickupTime: legacy.pickup?.time || '',
          dropoffDate: legacy.dropoff?.date ? new Date(legacy.dropoff.date).toISOString() : '',
          dropoffTime: legacy.dropoff?.time || '',
          days: legacy.days,
          total: legacy.total,
          totalPrice: legacy.total,
        };
        const { data } = await api.post('/rental-bookings', payload);
        onBooked?.(legacy.car, data);
        if (data?.booking?.whatsappStatus === 'sent') {
          toast.success('Booking confirmed! WhatsApp message sent & vehicle marked as Reserved.');
        } else {
          toast.success('Booking confirmed! Vehicle marked as Reserved. WhatsApp message could not be sent.');
        }
      } else {
        toast.success('Booking details submitted');
      }
      requestClose();
    } catch (err) {
      if (!onSubmitBooking) {
        toast.error(err?.response?.data?.message || 'Failed to confirm booking');
      }
    } finally {
      setSubmitting(false);
      closeGuard.current = false;
      setClosing(false);
    }
  };

  const inputBase =
    'w-full rounded-xl border bg-white py-2.5 pl-11 pr-3.5 text-[13.5px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-2';
  const ok = 'border-slate-200 focus:border-[#f59e0b] focus:ring-[#f59e0b]/20';
  const bad = 'border-red-300 bg-red-50/20 focus:border-red-400 focus:ring-red-400/20';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: closing ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={requestClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-summary-title"
            initial={{ opacity: 0, y: 28, scale: 0.985 }}
            animate={closing ? { opacity: 0, y: 16, scale: 0.985 } : { opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex max-h-[94vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_30px_90px_rgba(15,23,42,0.35)] sm:max-w-2xl sm:rounded-3xl"
          >
            <div className="relative shrink-0 bg-gradient-to-r from-[#0f172a] via-[#111827] to-[#1e293b] px-5 py-4 text-white sm:px-7 sm:py-5">
              <div className="flex items-start gap-3 pr-10">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                  <CalendarCheck2 size={20} className="text-[#f59e0b]" />
                </span>
                <div className="min-w-0">
                  <h3 id="booking-summary-title" className="text-xl font-bold tracking-tight text-white sm:text-[22px]">
                    Booking Summary
                  </h3>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-slate-300">
                    Review your trip details and confirm your reservation.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={requestClose}
                aria-label="Close booking summary"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]/70 sm:right-4 sm:top-4"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto bg-slate-50/50 px-4 py-4 sm:px-6 sm:py-5">
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex gap-4">
                    <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-24 sm:w-32">
                      {vehicle.image ? (
                        <img src={vehicle.image} alt={vehicle.model} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400"><CarFront size={28} /></div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <BrandLogo brand={vehicle.brand} />
                            <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-slate-500">{vehicle.brand}</span>
                          </div>
                          <h4 className="mt-1 text-[16px] font-bold leading-snug text-slate-900 sm:text-[17px]">
                            {vehicle.model} <span className="font-semibold text-slate-400">{vehicle.year}</span>
                          </h4>
                        </div>
                        <span className="inline-flex shrink-0 items-center rounded-full bg-[#0f172a] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                          {vehicle.withDriver ? 'With Driver' : 'Self Drive'}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[12.5px] font-medium text-slate-600">
                        <span className="inline-flex items-center gap-1.5"><Gauge size={14} className="text-[#0f172a]" /> {vehicle.transmission === 'Automatic' ? 'Auto' : vehicle.transmission}</span>
                        <span className="inline-flex items-center gap-1.5"><Users size={14} className="text-[#0f172a]" /> {vehicle.seats} Seats</span>
                        <span className="inline-flex items-center gap-1.5"><Snowflake size={14} className="text-[#0f172a]" /> {vehicle.ac ? 'AC' : 'Non-AC'}</span>
                        <span className="inline-flex items-center gap-1.5"><Fuel size={14} className="text-[#0f172a]" /> {vehicle.fuel}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <section>
                  <SectionHeader>Trip Details</SectionHeader>
                  <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto_1fr] sm:gap-0">
                    <div className="space-y-4 sm:pr-4">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0f172a]"><MapPin size={16} /></span>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Pick-up Location</div>
                          <div className="mt-0.5 text-[13px] font-medium leading-relaxed text-slate-800">{trip.pickupLocation}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0f172a]"><CalendarDays size={16} /></span>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Pick-up</div>
                          <div className="mt-0.5 text-[13px] font-medium text-slate-800">{trip.pickupDateTime}</div>
                        </div>
                      </div>
                    </div>
                    <div className="hidden w-px bg-slate-200 sm:block" />
                    <div className="space-y-4 border-t border-slate-100 pt-4 sm:border-t-0 sm:pl-4 sm:pt-0">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0f172a]"><CalendarDays size={16} /></span>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Drop-off</div>
                          <div className="mt-0.5 text-[13px] font-medium text-slate-800">{trip.dropoffDateTime}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0f172a]"><MapPin size={16} /></span>
                        <div className="min-w-0">
                          <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Return</div>
                          <div className="mt-0.5 text-[13px] font-medium text-slate-800">Same as pick-up location</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <SectionHeader>Price Breakdown</SectionHeader>
                  <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 shadow-sm sm:grid-cols-[1fr_auto_1fr]">
                    <div className="flex flex-col justify-center px-5 py-4">
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Rate breakdown</div>
                      <div className="mt-1 text-[15px] font-semibold text-slate-800">
                        {formatPKR(vehicle.pricePerDay)} <span className="text-slate-400">{'\u00d7'}</span> {trip.days} {trip.days === 1 ? 'day' : 'days'}
                      </div>
                    </div>
                    <div className="hidden w-px bg-slate-200 sm:block" />
                    <div className="flex flex-col justify-center border-t border-slate-200 bg-white/70 px-5 py-4 sm:border-t-0">
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#0f172a]">Total Payable</div>
                      <div className="mt-1 text-2xl font-extrabold tracking-tight text-[#0f172a]">{formatPKR(trip.totalPrice)}</div>
                    </div>
                  </div>
                </section>

                <section>
                  <SectionHeader>Your Details</SectionHeader>
                  <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                    <Field label="Customer Name" icon={<User size={14} />} required error={showNameError} htmlFor="booking-name">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0f172a]/60"><User size={16} /></span>
                        <input
                          id="booking-name"
                          value={form.name}
                          onChange={setField('name')}
                          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                          placeholder="e.g. Ali Hassan"
                          autoComplete="name"
                          className={`${inputBase} ${showNameError ? bad : ok}`}
                        />
                      </div>
                    </Field>
                    <Field label="Phone / WhatsApp" icon={<Phone size={14} />} required error={showPhoneError} htmlFor="booking-phone">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0f172a]/60"><Phone size={16} /></span>
                        <input
                          id="booking-phone"
                          value={form.phone}
                          onChange={setField('phone')}
                          onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                          placeholder="03XX XXXXXXX"
                          inputMode="tel"
                          autoComplete="tel"
                          className={`${inputBase} ${showPhoneError ? bad : ok}`}
                        />
                      </div>
                    </Field>
                    <Field label="CNIC" icon={<CreditCard size={14} />} htmlFor="booking-cnic">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0f172a]/60"><CreditCard size={16} /></span>
                        <input
                          id="booking-cnic"
                          value={form.cnic}
                          onChange={setField('cnic')}
                          placeholder="42101-XXXXXXX-X"
                          className={`${inputBase} ${ok}`}
                        />
                      </div>
                    </Field>
                    <Field label="Notes" icon={<MessageSquareText size={14} />} htmlFor="booking-notes">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-3 text-[#0f172a]/60"><MessageSquareText size={16} /></span>
                        <textarea
                          id="booking-notes"
                          value={form.notes}
                          onChange={setField('notes')}
                          rows={3}
                          placeholder="Any special requests or drop-off notes..."
                          className={`${inputBase} resize-none py-3 ${ok}`}
                        />
                      </div>
                    </Field>
                  </div>
                </section>

                <div className="pb-1 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0f172a] px-6 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-slate-900/25 transition hover:bg-[#1e293b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f172a] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <Check size={18} strokeWidth={3} />
                    <span>{submitting ? 'Confirming...' : 'Confirm Booking'}</span>
                    <ChevronRight size={18} className="opacity-90" />
                  </button>
                  <p className="mt-3 text-center text-[11.5px] leading-relaxed text-slate-500">
                    No payment is taken online. Our team will confirm availability before pickup.
                  </p>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
