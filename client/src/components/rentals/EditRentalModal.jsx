import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  CalendarDays,
  CarFront,
  Check,
  ChevronDown,
  Fuel,
  Gauge,
  Info,
  MapPin,
  Palette,
  Phone,
  Plus,
  Settings2,
  Star,
  Tag,
  UserRound,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '../../utils/axios';
import { CITIES, FUEL_TYPES, MAKES } from '../../utils/formatters';
import { normalizeRentalImageUrl } from '../../utils/rentalImage';
import { BADGE_GROUPS, getSelectedBadges, MAX_BADGES, VEHICLE_BADGES } from './vehicleBadges';
import { VEHICLE_TYPES } from './rentalData';
import { PRICING_CAR_ART } from '../rental/rentalFormArtwork';

const CURRENT_YEAR = new Date().getFullYear();
const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const COLORS = ['White', 'Silver', 'Grey', 'Black', 'Beige'];
const STATUSES = ['available', 'reserved', 'booked'];
const STEPS = ['Vehicle Details', 'Pricing & Status', 'Photos & Description'];

const labelClass = 'mb-1.5 block text-xs font-semibold text-slate-700';
const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#ff9500] focus:ring-2 focus:ring-orange-100';
const inputWithIcon = `${fieldClass} pl-10`;

function getExistingRawImages(listing) {
  const items = Array.isArray(listing?.images) ? listing.images : [];
  return items
    .map((item) => (typeof item === 'string' ? item : item?.url))
    .filter(Boolean);
}

function initialForm(listing) {
  const fallbackTitle = [listing?.make, listing?.model, listing?.year].filter(Boolean).join(' ').trim();
  const title = String(listing?.title ?? '').trim();
  return {
    title: title || fallbackTitle || String(listing?.name || '').trim(),
    make: listing.make || 'Toyota',
    model: listing.model || '',
    variant: listing.variant || '',
    year: listing.year || CURRENT_YEAR,
    transmission: listing.transmission || 'Automatic',
    fuelType: listing.fuelType || listing.fuel || 'petrol',
    category: listing.category || listing.type || 'Sedan',
    color: listing.color || 'White',
    city: listing.city || 'Karachi',
    selfDrivePrice: listing.selfDrivePrice ?? listing.selfDriveRate ?? '',
    withDriverPrice: listing.withDriverPrice ?? listing.withDriverRate ?? '',
    whatsappNumber: listing.whatsappNumber || '',
    description: listing.description || '',
    status: listing.status || 'available',
    badges: getSelectedBadges(listing),
  };
}

function FieldIcon({ icon: Icon, className = '' }) {
  return (
    <Icon
      size={16}
      className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 ${className}`}
      aria-hidden="true"
    />
  );
}

function SelectChevron() {
  return (
    <svg
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ResizeGrip() {
  return (
    <svg
      className="pointer-events-none absolute bottom-2 right-2 text-slate-300"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="10" cy="2" r="1" />
      <circle cx="10" cy="6" r="1" />
      <circle cx="10" cy="10" r="1" />
      <circle cx="6" cy="10" r="1" />
    </svg>
  );
}

export default function EditRentalModal({ listing, onClose, onSave }) {
  const [form, setForm] = useState(() => initialForm(listing));
  const [existingImages, setExistingImages] = useState(() => getExistingRawImages(listing));
  const [newPreviews, setNewPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [longTermDiscount, setLongTermDiscount] = useState(false);
  const [showAllBadges, setShowAllBadges] = useState(false);
  const [badgeLimitNote, setBadgeLimitNote] = useState('');

  const fileInputRef = useRef(null);
  const previewsRef = useRef([]);
  const scrollRef = useRef(null);
  const sectionRefs = useRef([]);

  useEffect(() => {
    previewsRef.current = newPreviews;
  }, [newPreviews]);

  useEffect(() => () => {
    previewsRef.current.forEach((p) => URL.revokeObjectURL(p.url));
  }, []);

  const allPreviews = [
    ...existingImages.map((raw, index) => ({
      kind: 'existing',
      key: `existing-${index}-${raw}`,
      url: normalizeRentalImageUrl(raw),
      index,
    })),
    ...newPreviews.map((p) => ({ kind: 'new', key: p.id, id: p.id, file: p.file, url: p.url })),
  ];
  const featured = allPreviews[0] || null;
  const stripItems = allPreviews.slice(1);

  const set = (key, value) => {
    const next = { ...form, [key]: value };
    setForm(next);
    if (!next.title.trim() || !next.model.trim()) setActiveStep(0);
    else if (!(Number(next.selfDrivePrice) > 0) && !(Number(next.withDriverPrice) > 0)) setActiveStep(1);
    else setActiveStep(2);
  };

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    let next = 0;
    sectionRefs.current.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top - containerTop <= 160) next = index;
    });
    setActiveStep(next);
  };

  const scrollToStep = (index) => {
    setActiveStep(index);
    const section = sectionRefs.current[index];
    const container = scrollRef.current;
    if (section && container) {
      const containerTop = container.getBoundingClientRect().top;
      const offset = section.getBoundingClientRect().top - containerTop + container.scrollTop;
      container.scrollTo({ top: offset - 12, behavior: 'smooth' });
    }
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const addFiles = (fileList) => {
    const all = Array.from(fileList || []);
    const incoming = all.filter((file) => ACCEPTED_TYPES.includes(file.type) && file.size <= MAX_FILE_SIZE);
    if (all.length && !incoming.length) {
      const hadType = all.some((file) => !ACCEPTED_TYPES.includes(file.type));
      const hadSize = all.some((file) => file.size > MAX_FILE_SIZE);
      if (hadType && hadSize) toast.error('Use JPG, PNG, or WebP images up to 5MB each');
      else if (hadSize) toast.error('Each image must be 5MB or smaller');
      else toast.error('Please select JPG, PNG, or WebP images only');
      return;
    }
    if (all.some((file) => !ACCEPTED_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE)) {
      toast.info('Some files were skipped (only JPG, PNG, WebP up to 5MB)');
    }
    setNewPreviews((prev) => {
      const slots = MAX_IMAGES - existingImages.length - prev.length;
      if (slots <= 0) {
        toast.info(`Maximum ${MAX_IMAGES} images allowed`);
        return prev;
      }
      if (incoming.length > slots) toast.info(`Only ${slots} more image(s) allowed`);
      return [
        ...prev,
        ...incoming.slice(0, slots).map((file) => ({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          url: URL.createObjectURL(file),
        })),
      ];
    });
  };

  const removePreview = (item) => {
    if (item.kind === 'existing') {
      setExistingImages((prev) => prev.filter((_, index) => index !== item.index));
    } else {
      setNewPreviews((prev) => {
        const target = prev.find((p) => p.id === item.id);
        if (target) URL.revokeObjectURL(target.url);
        return prev.filter((p) => p.id !== item.id);
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleMode = (mode) => {
    if (mode === 'long-term') {
      setLongTermDiscount((prev) => !prev);
      return;
    }
    const key = mode === 'self' ? 'selfDrivePrice' : 'withDriverPrice';
    const otherKey = mode === 'self' ? 'withDriverPrice' : 'selfDrivePrice';
    const isActive = Number(form[key]) > 0;
    if (isActive) {
      if (!(Number(form[otherKey]) > 0)) {
        toast.error('Keep at least one price active');
        return;
      }
      set(key, '');
    } else {
      set(key, mode === 'self' ? '5000' : '7000');
    }
  };

  const toggleBadge = (label) => {
    const current = form.badges || [];
    if (current.includes(label)) {
      setBadgeLimitNote('');
      setForm((prev) => ({ ...prev, badges: current.filter((item) => item !== label) }));
      return;
    }
    if (current.length >= MAX_BADGES) {
      setBadgeLimitNote(`Selected: ${MAX_BADGES}/${MAX_BADGES} — deselect a badge to choose another.`);
      return;
    }
    setBadgeLimitNote('');
    setForm((prev) => ({ ...prev, badges: [...current, label] }));
  };

  const renderBadge = ({ label, icon: Icon, tint, active }) => {
    const selected = (form.badges || []).includes(label);
    return (
      <button
        key={label}
        type="button"
        onClick={() => toggleBadge(label)}
        aria-pressed={selected}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
          selected ? `${active} ring-2 ring-[#ff9500]/40 ring-offset-1` : `${tint} hover:brightness-95`
        }`}
      >
        <Icon size={13} aria-hidden="true" />
        {label}
        {selected && <Check size={12} aria-hidden="true" />}
      </button>
    );
  };

  const selfDriveActive = Number(form.selfDrivePrice) > 0;
  const withDriverActive = Number(form.withDriverPrice) > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!allPreviews.length) {
      toast.error('Please keep or upload at least one car photo');
      scrollToStep(2);
      return;
    }
    const selfDrivePrice = Number(form.selfDrivePrice);
    const withDriverPrice = Number(form.withDriverPrice);
    const hasSelfDrive = form.selfDrivePrice !== '' && Number.isFinite(selfDrivePrice) && selfDrivePrice > 0;
    const hasWithDriver = form.withDriverPrice !== '' && Number.isFinite(withDriverPrice) && withDriverPrice > 0;
    if (!hasSelfDrive && !hasWithDriver) {
      toast.error('Enter a valid positive Self Drive or With Driver price');
      scrollToStep(1);
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'badges') payload.append('badges', JSON.stringify(value || []));
      else if (key === 'title') payload.append('title', String(value || '').trim());
      else payload.append(key, value);
    });
    payload.append('keepImages', JSON.stringify(existingImages));
    newPreviews.forEach(({ file }) => payload.append('images', file));

    setSubmitting(true);
    try {
      const { data } = await api.patch(`/rentals/${listing._id}`, payload);
      onSave(data.rental);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update rental listing');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-neutral-900/60 px-4 py-5 backdrop-blur-[3px]">
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#fcfcfd] shadow-[0_24px_90px_rgba(15,23,42,0.35)]">
        <div className="shrink-0 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ff9500] text-white shadow-sm shadow-orange-200">
                <CarFront size={22} />
              </span>
              <div>
                <h3 className="text-lg font-bold leading-tight text-slate-900">Edit Rental Listing</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Update your rental ad details, pricing, and photos.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close edit rental listing"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-1.5 sm:gap-2">
            {STEPS.map((label, index) => (
              <div key={label} className="flex flex-1 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => scrollToStep(index)}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-2 py-1 text-xs font-semibold transition-colors ${
                    activeStep === index
                      ? 'bg-orange-50 text-[#ea7c00]'
                      : activeStep > index
                      ? 'text-emerald-600'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      activeStep === index
                        ? 'bg-[#ff9500] text-white'
                        : activeStep > index
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {activeStep > index ? <Check size={12} /> : index + 1}
                  </span>
                  <span className="hidden whitespace-nowrap sm:inline">{label}</span>
                </button>
                {index < STEPS.length - 1 && <span className="h-px flex-1 bg-slate-200" />}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div ref={scrollRef} onScroll={handleScroll} className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            <div className="relative min-h-[120px] w-full overflow-hidden rounded-xl bg-[#f7f8fa] sm:min-h-[145px] md:min-h-[160px]">
              <img
                src="/images/background.webp"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 block h-full w-auto max-w-full object-contain object-right"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#f7f8fa] via-[#f7f8fa]/85 to-transparent sm:w-[56%]" />
              <div className="relative z-10 flex min-h-[120px] flex-col justify-center py-4 pl-5 sm:min-h-[145px] sm:pl-8 md:min-h-[160px]">
                <div className="max-w-[60%] sm:max-w-[50%]">
                  <h4 className="text-xl font-extrabold leading-[1.08] tracking-tight text-[#0b1320] sm:text-3xl">
                    Edit Your Rental Ad
                  </h4>
                  <p className="mt-1 text-lg font-bold leading-[1.15] text-[#ff8c00] sm:text-[26px]">
                    Keep It Up To Date
                  </p>
                  <p className="mt-2 text-[11px] leading-snug text-[#334155] sm:text-sm">
                    Update the details below and save your changes.
                  </p>
                  <span className="mt-2.5 block h-1 w-12 rounded-full bg-[#ff8c00]" />
                </div>
              </div>
            </div>

            <section
              ref={(el) => { sectionRefs.current[0] = el; }}
              className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-xs"
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ff9500] text-white shadow-sm shadow-orange-200">
                  <CarFront size={18} />
                </span>
                <div>
                  <h5 className="text-sm font-bold text-slate-900 sm:text-base">1. Vehicle Information</h5>
                  <p className="text-xs text-slate-500">Review and update your car details</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="relative sm:col-span-2">
                  <span className={labelClass}>Rental Title *</span>
                  <div className="relative">
                    <input
                      required
                      value={form.title}
                      onChange={(e) => set('title', e.target.value)}
                      placeholder="e.g. Toyota Corolla Altis 1.6 - Immaculate Condition"
                      className={`${inputWithIcon} pr-10`}
                    />
                    <FieldIcon icon={CarFront} />
                    <Info size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Make *</span>
                  <div className="relative">
                    <select value={form.make} onChange={(e) => set('make', e.target.value)} className={`${inputWithIcon} appearance-none`}>
                      {MAKES.map((make) => (
                        <option key={make} value={make}>{make}</option>
                      ))}
                    </select>
                    <FieldIcon icon={CarFront} />
                    <SelectChevron />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Model *</span>
                  <div className="relative">
                    <input
                      required
                      value={form.model}
                      onChange={(e) => set('model', e.target.value)}
                      placeholder="e.g. Altis"
                      className={inputWithIcon}
                    />
                    <FieldIcon icon={BadgeCheck} />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Variant</span>
                  <div className="relative">
                    <input
                      value={form.variant}
                      onChange={(e) => set('variant', e.target.value)}
                      placeholder="e.g. 1.6 AT"
                      className={inputWithIcon}
                    />
                    <FieldIcon icon={Star} />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Year *</span>
                  <div className="relative">
                    <input
                      required
                      type="number"
                      min="1980"
                      max={CURRENT_YEAR + 1}
                      step="1"
                      value={form.year}
                      onChange={(e) => set('year', e.target.value)}
                      placeholder="e.g. 2023"
                      className={inputWithIcon}
                    />
                    <FieldIcon icon={CalendarDays} />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Category *</span>
                  <div className="relative">
                    <select value={form.category} onChange={(e) => set('category', e.target.value)} className={`${inputWithIcon} appearance-none`}>
                      {VEHICLE_TYPES.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                    <FieldIcon icon={Tag} />
                    <SelectChevron />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Transmission *</span>
                  <div className="relative">
                    <select value={form.transmission} onChange={(e) => set('transmission', e.target.value)} className={`${inputWithIcon} appearance-none`}>
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                    </select>
                    <FieldIcon icon={Settings2} />
                    <SelectChevron />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Fuel Type *</span>
                  <div className="relative">
                    <select value={form.fuelType} onChange={(e) => set('fuelType', e.target.value)} className={`${inputWithIcon} appearance-none`}>
                      {FUEL_TYPES.map((fuel) => (
                        <option key={fuel} value={fuel}>{fuel.charAt(0).toUpperCase() + fuel.slice(1)}</option>
                      ))}
                    </select>
                    <FieldIcon icon={Fuel} />
                    <SelectChevron />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Color *</span>
                  <div className="relative">
                    <select value={form.color} onChange={(e) => set('color', e.target.value)} className={`${inputWithIcon} appearance-none`}>
                      {COLORS.map((color) => (
                        <option key={color} value={color}>{color}</option>
                      ))}
                    </select>
                    <FieldIcon icon={Palette} />
                    <SelectChevron />
                  </div>
                </label>

                <label className="relative sm:col-span-2">
                  <span className={labelClass}>City *</span>
                  <div className="relative">
                    <select value={form.city} onChange={(e) => set('city', e.target.value)} className={`${inputWithIcon} appearance-none`}>
                      {CITIES.filter((city) => city !== 'Other').map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                    <FieldIcon icon={MapPin} />
                    <SelectChevron />
                  </div>
                </label>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-5">
                <h6 className="text-sm font-semibold text-slate-900">Vehicle Category Badges / Tags (Select up to 3) *</h6>
                <p className="mt-0.5 mb-3 text-xs text-slate-500">Select badges that highlight your vehicle's best features for renters.</p>

                <div className="flex flex-wrap items-center gap-2">
                  {VEHICLE_BADGES.map(renderBadge)}
                  <button
                    type="button"
                    onClick={() => setShowAllBadges((prev) => !prev)}
                    aria-expanded={showAllBadges}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#ff9500]/40 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-[#ea7c00] transition hover:bg-orange-100"
                  >
                    Browse All Vehicle Badges
                    <ChevronDown size={13} className={showAllBadges ? 'rotate-180 transition-transform' : 'transition-transform'} />
                  </button>
                </div>

                {showAllBadges && (
                  <div className="mt-4 space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    {BADGE_GROUPS.map((group) => (
                      <div key={group.title}>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{group.title}</p>
                        <div className="flex flex-wrap gap-2">
                          {group.labels.map((label) => renderBadge(VEHICLE_BADGES.find((badge) => badge.label === label)))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className={`mt-2.5 text-xs ${badgeLimitNote ? 'font-medium text-[#ea7c00]' : 'text-slate-400'}`}>
                  {badgeLimitNote || `Selected: ${(form.badges || []).length}/${MAX_BADGES}`}
                </p>
              </div>
            </section>

            <section
              ref={(el) => { sectionRefs.current[1] = el; }}
              className="relative mt-5 overflow-hidden rounded-2xl border border-amber-200/70 bg-gradient-to-br from-[#fff7ed] to-[#fef3c7]/70 p-5 shadow-xs"
            >
              <img
                src={PRICING_CAR_ART}
                alt=""
                className="pointer-events-none absolute -right-2 top-1 hidden w-48 opacity-85 sm:block"
                aria-hidden="true"
              />
              <div className="relative z-10 mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ff9500] text-white shadow-sm shadow-orange-200">
                  <Gauge size={18} />
                </span>
                <div>
                  <h5 className="text-sm font-bold text-slate-900 sm:text-base">2. Pricing &amp; Rental Terms</h5>
                  <p className="text-xs text-slate-500">Update daily rates, status, and contact details</p>
                </div>
              </div>

              <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="relative">
                  <span className={labelClass}>Self-Drive Price (PKR / day) *</span>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.selfDrivePrice}
                      onChange={(e) => set('selfDrivePrice', e.target.value)}
                      placeholder="6500"
                      className={`${inputWithIcon} pr-20`}
                    />
                    <FieldIcon icon={Gauge} />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                      per day
                    </span>
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>With-Driver Price (PKR / day)</span>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.withDriverPrice}
                      onChange={(e) => set('withDriverPrice', e.target.value)}
                      placeholder="8500"
                      className={`${inputWithIcon} pr-20`}
                    />
                    <FieldIcon icon={UserRound} />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                      per day
                    </span>
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>WhatsApp Number *</span>
                  <div className="relative">
                    <input
                      required
                      value={form.whatsappNumber}
                      onChange={(e) => set('whatsappNumber', e.target.value)}
                      placeholder="+92 300 1234567"
                      className={inputWithIcon}
                    />
                    <FieldIcon icon={Phone} className="text-emerald-500" />
                  </div>
                </label>

                <label className="relative">
                  <span className={labelClass}>Status</span>
                  <div className="relative">
                    <select value={form.status} onChange={(e) => set('status', e.target.value)} className={`${inputWithIcon} appearance-none`}>
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                      ))}
                    </select>
                    <FieldIcon icon={BadgeCheck} />
                    <SelectChevron />
                  </div>
                </label>

                <div className="sm:col-span-2">
                  <span className={`${labelClass} flex items-center gap-1.5`}>
                    <CalendarDays size={14} className="text-[#ff9500]" />
                    Availability / Rental Type
                  </span>
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {[
                      { key: 'self', label: 'Self Drive', active: selfDriveActive },
                      { key: 'driver', label: 'With Driver', active: withDriverActive },
                      { key: 'long-term', label: 'Long-Term Discount', active: longTermDiscount },
                    ].map((toggle) => (
                      <button
                        key={toggle.key}
                        type="button"
                        onClick={() => toggleMode(toggle.key)}
                        aria-pressed={toggle.active}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${
                          toggle.active
                            ? 'border-[#ff9500] bg-[#ff9500] text-white shadow-xs'
                            : 'border-amber-200 bg-white/85 text-slate-600 hover:border-[#ff9500] hover:text-[#ea7c00]'
                        }`}
                      >
                        {toggle.active && <Check size={12} />}
                        {toggle.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section
              ref={(el) => { sectionRefs.current[2] = el; }}
              className="mt-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-xs"
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ff9500] text-white shadow-sm shadow-orange-200">
                  <Info size={18} />
                </span>
                <div>
                  <h5 className="text-sm font-bold text-slate-900 sm:text-base">3. Description</h5>
                  <p className="text-xs text-slate-500">Highlight features, conditions, and pickup details</p>
                </div>
              </div>

              <label className="relative block">
                <span className={labelClass}>Description</span>
                <div className="relative">
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={form.description}
                    onChange={(e) => set('description', e.target.value)}
                    placeholder="Describe your car's condition, features, mileage, and any rental terms..."
                    className={`${fieldClass} pb-6 pr-6`}
                  />
                  <ResizeGrip />
                </div>
                <span className="mt-1 block text-right text-[11px] font-medium text-slate-400">
                  {form.description.length}/1000
                </span>
              </label>

              <div className="mt-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-900">Car Photos * (up to 10)</span>
                  <span className="text-xs text-slate-400">{allPreviews.length}/10</span>
                </div>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    addFiles(e.dataTransfer?.files);
                  }}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed px-6 py-7 text-center transition hover:border-amber-400 ${
                    dragActive ? 'border-amber-400 bg-[#fffaf2]' : 'border-amber-300/90 bg-[#fffdf9]'
                  }`}
                  onClick={(e) => { if (e.target === e.currentTarget && !featured) openFilePicker(); }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(e) => addFiles(e.target.files)}
                    className="sr-only"
                    id="edit-rental-image-upload"
                  />

                  {!featured ? (
                    <button type="button" onClick={openFilePicker} className="mx-auto block w-full max-w-2xl">
                      <div className="relative mx-auto max-w-[330px] rounded-xl border border-slate-200 bg-gradient-to-r from-[#fdf4e7] via-[#f8fafc] to-[#eef5fc] p-4 shadow-sm">
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-xs">
                          ★ Main Exterior Photo
                        </span>
                        <div className="flex items-center justify-center pt-6">
                          <svg viewBox="0 0 320 140" className="h-auto w-full max-w-[280px]" aria-hidden="true">
                            <defs>
                              <linearGradient id="editSedanBody" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#ffffff" />
                                <stop offset="100%" stopColor="#e5e7eb" />
                              </linearGradient>
                              <linearGradient id="editSedanGlass" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#dbeafe" />
                                <stop offset="100%" stopColor="#94a3b8" />
                              </linearGradient>
                            </defs>
                            <ellipse cx="160" cy="118" rx="132" ry="10" fill="#d1d5db" opacity="0.55" />
                            <path d="M58 92 L78 62 C86 52 96 46 118 44 L176 42 C198 42 214 50 232 66 L272 72 C286 74 294 82 296 94 L296 104 L58 104 Z" fill="url(#editSedanBody)" stroke="#94a3b8" strokeWidth="2.2" strokeLinejoin="round" />
                            <path d="M120 48 L172 46 C192 46 206 54 224 68 L120 68 Z" fill="url(#editSedanGlass)" stroke="#94a3b8" strokeWidth="1.8" />
                            <line x1="168" y1="47" x2="168" y2="68" stroke="#94a3b8" strokeWidth="1.5" />
                            <path d="M64 94 L86 66 C92 58 100 54 118 52 L118 68 L72 72 Z" fill="url(#editSedanGlass)" stroke="#94a3b8" strokeWidth="1.4" opacity="0.9" />
                            <rect x="246" y="76" width="38" height="10" rx="4" fill="#fde68a" stroke="#f59e0b" strokeWidth="1" />
                            <rect x="62" y="82" width="18" height="8" rx="3" fill="#fecaca" stroke="#f87171" strokeWidth="1" />
                            <line x1="126" y1="74" x2="146" y2="74" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
                            <line x1="186" y1="74" x2="206" y2="74" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
                            <circle cx="102" cy="104" r="20" fill="#1f2937" />
                            <circle cx="102" cy="104" r="12" fill="#6b7280" />
                            <circle cx="102" cy="104" r="5" fill="#d1d5db" />
                            <circle cx="244" cy="104" r="20" fill="#1f2937" />
                            <circle cx="244" cy="104" r="12" fill="#6b7280" />
                            <circle cx="244" cy="104" r="5" fill="#d1d5db" />
                            <path d="M58 92 L296 92" stroke="#cbd5e1" strokeWidth="1" />
                          </svg>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-center gap-3">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ff9500] text-white">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 16V4" />
                            <path d="m8 8 4-4 4 4" />
                            <path d="M20 20H4" />
                          </svg>
                        </span>
                        <div className="text-left">
                          <p className="text-base font-bold text-slate-900">Click to upload or drag &amp; drop car images</p>
                          <p className="mt-0.5 text-xs text-slate-500">Front, rear, interior, or side views • JPG, PNG, WebP (Max 5MB each)</p>
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                      <div className="relative h-40 flex-1 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-r from-[#fdf4e7] via-[#f8fafc] to-[#eef5fc] p-1.5 shadow-sm sm:h-44">
                        <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-xs">
                          ★ Main Exterior Photo
                        </span>
                        <img src={featured.url} alt={featured.file?.name || 'Current rental photo'} className="h-full w-full rounded-lg object-cover" />
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); removePreview(featured); }}
                          aria-label="Remove featured photo"
                          className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/85"
                        >
                          <X size={13} />
                        </button>
                      </div>

                      <div className="grid flex-1 grid-cols-3 gap-2">
                        {stripItems.map((item) => (
                          <div key={item.key} className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
                            <img src={item.url} alt={item.file?.name || 'Current rental photo'} className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); removePreview(item); }}
                              aria-label="Remove photo"
                              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/85"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        {allPreviews.length < MAX_IMAGES && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); openFilePicker(); }}
                            aria-label="Add more car photos"
                            className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-amber-400 bg-amber-50/50 text-amber-500 transition-colors hover:border-[#ff9500] hover:text-[#ff9500]"
                          >
                            <Plus size={20} />
                            <span className="text-[11px] font-semibold">Add Photo</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {featured && (
                    <p className="mt-4 text-xs text-slate-500">Drag &amp; drop more images here, or use the <span className="font-semibold text-[#ea7c00]">Add Photo</span> tile.</p>
                  )}
                </div>

                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <Info size={13} className="shrink-0 text-[#ff9500]" />
                  {allPreviews.length === 0
                    ? 'No photos uploaded yet. High-quality exterior & interior photos get 3x more inquiries.'
                    : `${allPreviews.length} photo(s) selected (up to 10). High-quality exterior & interior photos get 3x more inquiries.`}
                </p>
              </div>
            </section>
          </div>

          <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-3.5 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <X size={15} /> Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff9500] to-[#f59e0b] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-orange-200 transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Save Changes →'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
