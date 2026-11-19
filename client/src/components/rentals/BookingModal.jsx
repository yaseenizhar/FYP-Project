import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  CarFront,
  CreditCard,
  Fuel,
  Gauge,
  MapPin,
  Phone,
  ShieldCheck,
  Snowflake,
  User,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '../../utils/axios';
import { rateFor } from './rentalData';

const formatPKR = (n) => `PKR ${Number(n).toLocaleString('en-PK')}`;
const formatDate = (date) =>
  date ? date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const inputBase =
  'w-full rounded-xl border bg-white px-4 py-3 text-[13.5px] text-neutral-800 outline-none transition duration-150 placeholder:text-neutral-400 focus:ring-2';
const inputValid = 'border-neutral-200 focus:border-amber-400 focus:ring-amber-400/20';
const inputInvalid = 'border-red-300 focus:border-red-400 focus:ring-red-300/30';

export default function BookingModal({ car, mode, location, pickup, dropoff, days, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [cnic, setCnic] = useState('');
  const [notes, setNotes] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeRef = useRef(false);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && !closeRef.current) {
        closeRef.current = true;
        setClosing(true);
        window.setTimeout(onClose, 180);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  if (!car) return null;

  const rate = rateFor(car, mode);
  const total = rate * days;
  const nameInvalid = attempted && !name.trim();
  const phoneInvalid = attempted && !/^[0-9+\-\s]{7,}$/.test(phone.trim());

  const close = () => {
    if (closeRef.current) return;
    closeRef.current = true;
    setClosing(true);
    window.setTimeout(onClose, 180);
  };

  const confirm = async () => {
    setAttempted(true);
    if (!name.trim() || !/^[0-9+\-\s]{7,}$/.test(phone.trim())) return;
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        cnic: cnic.trim(),
        notes: notes.trim(),
        carName: car.name,
        bookingMode: mode,
        pickupLocation: location?.address || '',
        pickupDate: pickup?.date ? new Date(pickup.date).toISOString() : '',
        pickupTime: pickup?.time || '',
        dropoffDate: dropoff?.date ? new Date(dropoff.date).toISOString() : '',
        dropoffTime: dropoff?.time || '',
        days,
        total,
      };
      const { data } = await api.post('/rental-bookings', payload);
      toast.success(data?.message || `Booking confirmed for ${car.name}`, {
        description: data?.booking?.whatsappStatus === 'sent'
          ? "We'll contact you on WhatsApp shortly."
          : 'Booking saved. WhatsApp notification could not be sent.',
      });
      close();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center px-4 py-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={{ duration: 0.18 }}
        onClick={close}
        className="absolute inset-0 bg-neutral-900/55 backdrop-blur-[2px]"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={closing ? { opacity: 0, y: 16, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        onClick={(event) => event.stopPropagation()}
        className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-[0_30px_90px_rgba(15,23,42,0.35)]"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-neutral-100 bg-white/95 px-6 py-5 backdrop-blur sm:px-8">
          <div>
            <h3 id="booking-modal-title" className="font-heading text-xl font-bold tracking-tight text-neutral-900">
              Booking Summary
            </h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-neutral-500">
              Review your trip details and confirm your reservation.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            aria-label="Close booking summary"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-5 px-6 py-6 sm:px-8">
          <div className="flex gap-4 rounded-2xl border border-amber-100 bg-amber-50/50 p-4">
            <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-neutral-200">
              <img src={car.image} alt={car.name} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-600">
                    <CarFront size={12} /> {car.make}
                  </div>
                  <h4 className="mt-0.5 truncate text-[15px] font-bold leading-snug text-neutral-900">
                    {car.name}
                    <span className="ml-1.5 text-[12px] font-medium text-neutral-400">{car.year}</span>
                  </h4>
                </div>
                <span className="shrink-0 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm shadow-amber-500/30">
                  {mode}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-neutral-500">
                <span className="flex items-center gap-1"><Gauge size={12} className="text-amber-500" /> {car.transmission === 'Automatic' ? 'Auto' : 'Manual'}</span>
                <span className="flex items-center gap-1"><Users size={12} className="text-amber-500" /> {car.seats} Seats</span>
                <span className="flex items-center gap-1"><Snowflake size={12} className="text-amber-500" /> AC</span>
                <span className="flex items-center gap-1"><Fuel size={12} className="text-amber-500" /> Petrol</span>
              </div>
            </div>
          </div>

          <div>
            <h5 className="mb-2.5 text-[10.5px] font-bold uppercase tracking-wider text-neutral-400">Trip details</h5>
            <div className="divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-100 bg-neutral-50/60">
              <Row icon={<MapPin size={15} />} label="Pick-up location" value={location?.address || '—'} />
              <Row icon={<CalendarDays size={15} />} label="Pick-up" value={`${formatDate(pickup.date)} · ${pickup.time}`} />
              <Row icon={<CalendarDays size={15} />} label="Drop-off" value={`${formatDate(dropoff.date)} · ${dropoff.time}`} />
            </div>
          </div>

          <div>
            <h5 className="mb-2.5 text-[10.5px] font-bold uppercase tracking-wider text-neutral-400">Price breakdown</h5>
            <div className="overflow-hidden rounded-2xl border border-amber-100">
              <div className="flex items-center justify-between gap-3 bg-white px-5 py-3.5">
                <span className="text-[12.5px] text-neutral-500">{formatPKR(rate)} × {days} {days === 1 ? 'day' : 'days'}</span>
                <span className="text-[13.5px] font-semibold text-neutral-900">{formatPKR(total)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-amber-100 bg-[#FDF2E3] px-5 py-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Total payable</span>
                <span className="font-heading text-xl font-extrabold tracking-tight text-neutral-900">{formatPKR(total)}</span>
              </div>
            </div>
          </div>

          <div>
            <h5 className="mb-3 text-[10.5px] font-bold uppercase tracking-wider text-neutral-400">Your details</h5>
            <div className="space-y-4">
              <Field label="Customer Name" icon={<User size={13} />} error={nameInvalid ? 'Please enter your full name.' : ''}>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ali Hassan"
                  className={`${inputBase} ${nameInvalid ? inputInvalid : inputValid}`}
                />
              </Field>
              <Field
                label="Phone / WhatsApp"
                icon={<Phone size={13} />}
                error={phoneInvalid ? 'Enter a valid phone number (at least 7 digits).' : ''}
              >
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX XXXXXXX"
                  inputMode="tel"
                  className={`${inputBase} ${phoneInvalid ? inputInvalid : inputValid}`}
                />
              </Field>
              <Field label="CNIC (optional)" icon={<CreditCard size={13} />}>
                <input
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="42101-XXXXXXX-X"
                  className={`${inputBase} ${inputValid}`}
                />
              </Field>
              <Field label="Notes (optional)" icon={<ShieldCheck size={13} />}>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Any special requests or drop-off notes..."
                  className={`${inputBase} resize-none ${inputValid}`}
                />
              </Field>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={confirm}
              disabled={submitting}
              className="w-full rounded-xl bg-amber-500 py-4 text-[15px] font-semibold text-white shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Confirming...' : 'Confirm Booking'}
            </button>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-neutral-400">
              No payment is taken online. Our team will confirm availability before pickup.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Row({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 px-5 py-3.5">
      <span className="mt-0.5 shrink-0 text-amber-500">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">{label}</span>
        <span className="mt-0.5 block text-[12.5px] font-medium leading-relaxed text-neutral-800">{value}</span>
      </span>
    </div>
  );
}

function Field({ label, icon, error, children }) {
  return (
    <label className="block">
      <span className={`mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold ${error ? 'text-red-500' : 'text-neutral-600'}`}>
        {icon}{label}
      </span>
      {children}
      {error ? <span className="mt-1 block text-[11px] font-medium text-red-500">{error}</span> : null}
    </label>
  );
}
