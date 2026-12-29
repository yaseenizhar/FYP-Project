import { useState } from 'react';
import { CarFront, Fuel, Gauge, Lock, Snowflake, Star, Users } from 'lucide-react';
import ColorPill from './ColorPill';

const pkr = (n) => `PKR ${Number(n).toLocaleString('en-PK')}`;

const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const IMAGE_BADGES = {
  'mercedes benz c200 amg': { label: 'Luxury Executive', icon: 'diamond' },
  'toyota fortuner legender': { label: 'Luxury 7-Seater', icon: 'crown' },
  'toyota corolla grande 2025': { label: 'Top Pick Sedan', icon: 'award' },
  'toyota hiace grand cabin': { label: 'Family Van (8-Seater)', icon: 'van' },
  'toyota corolla altis 1 6': { label: 'Popular Sedan', icon: 'star' },
  'honda civic rs turbo': { label: 'Premium Sedan', icon: 'flame' },
  'toyota yaris ativ x': { label: 'Fuel Efficient', icon: 'fuel' },
  'kia sportage awd': { label: 'Compact SUV', icon: 'suv' },
  'suzuki alto vxl ags': { label: 'Budget Hatchback', icon: 'bag' },
  'hyundai tucson gls': { label: 'Best Value SUV', icon: 'medal' },
  'suzuki cultus vxl': { label: 'Daily Commuter', icon: 'clover' },
  'kia picanto gt line': { label: 'Sporty Compact', icon: 'bolt' },
  'honda city 1 5 aspire': { label: 'Comfort Sedan', icon: 'sparkles' },
  'honda civic x 2022': { label: 'Sporty Drive', icon: 'boltSolid' },
};

function imageBadgeFor(car) {
  const key = normalize(car.name || car.title || car.model);
  let mapped = IMAGE_BADGES[key] || null;
  if (!mapped && key.includes('c200 amg')) mapped = IMAGE_BADGES['mercedes benz c200 amg'];
  if (!mapped && key.includes('fortuner legender')) mapped = IMAGE_BADGES['toyota fortuner legender'];
  if (!mapped && key.includes('corolla grande')) mapped = IMAGE_BADGES['toyota corolla grande 2025'];
  if (!mapped && (key.includes('hiace') || key.includes('grand cabin'))) mapped = IMAGE_BADGES['toyota hiace grand cabin'];
  if (!mapped && key.includes('corolla altis')) mapped = IMAGE_BADGES['toyota corolla altis 1 6'];
  if (!mapped && (key.includes('civic rs') || key.includes('rs turbo'))) mapped = IMAGE_BADGES['honda civic rs turbo'];
  if (!mapped && key.includes('yaris ativ')) mapped = IMAGE_BADGES['toyota yaris ativ x'];
  if (!mapped && key.includes('sportage')) mapped = IMAGE_BADGES['kia sportage awd'];
  if (!mapped && key.includes('alto')) mapped = IMAGE_BADGES['suzuki alto vxl ags'];
  if (!mapped && key.includes('tucson')) mapped = IMAGE_BADGES['hyundai tucson gls'];
  if (!mapped && key.includes('cultus')) mapped = IMAGE_BADGES['suzuki cultus vxl'];
  if (!mapped && (key.includes('picanto') || key.includes('gt line'))) mapped = IMAGE_BADGES['kia picanto gt line'];
  if (!mapped && key.includes('aspire')) mapped = IMAGE_BADGES['honda city 1 5 aspire'];
  if (!mapped && key.includes('civic x')) mapped = IMAGE_BADGES['honda civic x 2022'];

  const explicit = car.imageBadge || car.tag;
  if (explicit) {
    const base = typeof explicit === 'string' ? { label: explicit } : explicit;
    return { ...mapped, ...base };
  }
  return mapped;
}

export default function RentalVehicleCard({ car, onBook, viewMode = 'grid' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const reserved = Boolean(car.isReserved) || car.status === 'reserved';
  const imageBadge = imageBadgeFor(car);
  const hasSelfDrive = Number(car.selfDriveRate) > 0;
  const hasWithDriver = Number(car.withDriverRate) > 0;
  const isList = viewMode === 'list';

  return (
    <article
      className={
        isList
          ? 'flex flex-col md:flex-row items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white'
          : 'flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5'
      }
    >
      <div
        className={
          isList
            ? 'relative w-full h-52 md:h-auto md:min-h-[210px] md:w-72 lg:w-80 shrink-0 bg-slate-100 overflow-hidden flex items-center justify-center'
            : 'relative h-48 w-full overflow-hidden rounded-lg bg-slate-50 sm:h-52'
        }
      >
        {reserved && (
          <div className="pointer-events-none absolute right-0 top-0 z-20 h-[100px] w-[100px] overflow-hidden" aria-hidden="true">
            <div className="absolute right-[-35px] top-[20px] w-[140px] rotate-45 bg-[#b91c1c] py-1 text-center text-[11px] font-bold uppercase leading-tight tracking-wide text-white shadow-md">
              <div>Reserved</div>
              <div className="flex items-center justify-center gap-0.5">🔒 Booked</div>
            </div>
          </div>
        )}
        {imageBadge &&
          (imageBadge.icon === 'crown' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-white/80 backdrop-blur-md border border-white/90 px-3 py-1 shadow-sm ${
                'pointer-events-none top-3 left-3'
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="#182230"
                style={{ display: 'inline-block', verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path d="M3.5 7.5 8 11l4-6 4 6 4.5-3.5L19 16.5H5L3.5 7.5Z" />
                <rect x="5" y="18" width="14" height="2" rx="1" />
              </svg>
              <span className="text-[11px] sm:text-xs font-medium text-[#1e293b] tracking-tight whitespace-nowrap leading-none">
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'award' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#fdb913] px-3 py-1 shadow-xs border border-[#eab308]/60 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#fdb913', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path
                  fill="#4a1d00"
                  d="M18.5 2.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6.6-1.4zM4.2 12.2l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5.5-1.1z"
                />
                <path fill="#5c2400" d="M8.2 14.5L6 19.5l2.3-1.2 1.1 2.2 1.7-4.8zM15.8 14.5L18 19.5l-2.3-1.2-1.1 2.2-1.7-4.8z" />
                <path
                  fill="#ffe066"
                  stroke="#4a1d00"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  d="M12 3.5l2.35 4.76 4.9.4-3.7 3.2 1.1 4.8L12 14.2l-4.65 2.46 1.1-4.8-3.7-3.2 4.9-.4L12 3.5z"
                />
              </svg>
              <span className="whitespace-nowrap text-[11px] sm:text-xs font-semibold leading-none text-[#4a1d00]">
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'van' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#7c3aed] px-3 py-1 shadow-sm border border-[#8b5cf6]/50 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#7c3aed', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path d="M3 15V9.5a2 2 0 0 1 2-2h11.5a2 2 0 0 1 1.7 1l2.3 3.8a2 2 0 0 1 .3 1V15h-1.8" />
                <path d="M8.2 15h7.6" />
                <path d="M6.5 7.5v3.5M10.5 7.5v3.5M14.5 7.5v3.5M6 11h11" />
                <circle cx="6.5" cy="15.5" r="1.8" fill="#7c3aed" />
                <circle cx="17.5" cy="15.5" r="1.8" fill="#7c3aed" />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'star' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#ef3b2d] px-3 py-1 shadow-sm border border-[#f87171]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#ef3b2d', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path fill="#facc15" d="M18.2 3.2l.55 1.25 1.25.55-1.25.55-.55 1.25-.55-1.25-1.25-.55 1.25-.55.55-1.25z" />
                <path fill="#facc15" d="M4.3 15.8l.45 1.05 1.05.45-1.05.45-.45 1.05-.45-1.05-1.05-.45 1.05-.45.45-1.05z" />
                <path
                  fill="#facc15"
                  d="M11.6 5.2l2.15 4.35 4.8.7-3.47 3.38.82 4.78-4.3-2.26-4.3 2.26.82-4.78L4.65 10.25l4.8-.7L11.6 5.2z"
                />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'flame' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full px-3 py-1 shadow-sm ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{
                background: 'linear-gradient(90deg, #ef2323 0%, #e11d48 100%)',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path
                  fill="#ff7b00"
                  d="M12 2.2c.3 2.5-.8 4.4-2.2 5.9C8.2 9.8 7 11.4 7 13.8 7 17.2 9.5 20 12.8 20c3.4 0 5.7-2.6 5.7-6.1 0-2.6-1.4-4.9-3.1-6.5.2 1.5-.3 2.7-1.1 3.5.3-2.9-.7-6.2-2.3-8.7Z"
                />
                <path
                  fill="#fde047"
                  d="M12.3 11.5c.2 1.3-.4 2.3-1.1 3.1-.7.8-1.2 1.6-1.2 2.7 0 1.5 1.1 2.7 2.6 2.7 1.6 0 2.7-1.2 2.7-2.8 0-1.4-.8-2.6-1.7-3.4.1.7-.2 1.2-.5 1.6.1-1.3-.2-2.7-.8-3.9Z"
                />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'fuel' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#139a5b] px-3 py-1 shadow-sm border border-[#10b981]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#139a5b', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path fill="#ffffff" stroke="none" d="M5 5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V19H5V5.5zm2 1.5v4h5V7H7z" />
                <path d="M4 19h11" />
                <path d="M14 9.5h1.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 0 3 0V8.8l-2-2" />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'suv' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#1d5be6] px-3 py-1 shadow-sm border border-[#3b82f6]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#1d5be6', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="16"
                height="14"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path d="M3.5 15.5v-3.2c0-.7.3-1.4.8-1.9l2.4-2.4c.5-.5 1.1-.8 1.8-.8h6.8c.7 0 1.4.3 1.9.8l2.2 2.2c.5.5.7 1.1.7 1.8v3.6h-2" />
                <path d="M8.5 15.5h6.5" />
                <circle cx="6.8" cy="16" r="1.9" fill="#1d5be6" />
                <circle cx="16.7" cy="16" r="1.9" fill="#1d5be6" />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'bag' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#0d9478] px-3 py-1 shadow-sm border border-[#14b8a6]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#0d9478', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path
                  fill="#ffffff"
                  d="M9.8 3.5h4.4l-1.1 2.2 2.1 1.3c1.6 1 2.6 2.9 2.6 5.2 0 4.2-2.7 7.3-7.6 7.3s-7.6-3.1-7.6-7.3c0-2.3 1-4.2 2.6-5.2l2.1-1.3-1.1-2.2z"
                />
                <path
                  fill="#0d9478"
                  d="M12.5 8.8v.8c1 .1 1.7.7 1.7 1.6h-1.3c0-.3-.2-.5-.6-.5-.4 0-.7.2-.7.5 0 .4.4.6 1.1.8 1 .3 1.7.8 1.7 1.8 0 1-.7 1.6-1.7 1.8v.8h-1.1v-.8c-1.1-.1-1.8-.8-1.9-1.8h1.3c0 .4.3.7.8.7.4 0 .7-.2.7-.5 0-.4-.4-.6-1.1-.8-1-.3-1.7-.8-1.7-1.8 0-1 .7-1.6 1.7-1.8v-.8h1.1z"
                />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'medal' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#e08205] px-3 py-1 shadow-sm border border-[#f59e0b]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#e08205', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path
                  fill="#ffffff"
                  d="M8.5 13.5 6.8 20.5l3.2-1.8 1.5 1.8 1.1-5.8zM15.5 13.5l1.7 7-3.2-1.8-1.5 1.8-1.1-5.8z"
                />
                <circle cx="12" cy="9.2" r="5.6" fill="#ffffff" />
                <path
                  fill="#e08205"
                  d="M12 6.2l.95 1.92 2.12.31-1.53 1.5.36 2.11L12 11.04l-1.9 1 .36-2.11-1.53-1.5 2.12-.31L12 6.2z"
                />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'clover' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#079663] px-3 py-1 shadow-sm border border-[#10b981]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#079663', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path
                  fill="#ffffff"
                  d="M11.6 10.6c-1.4-2.1-.6-5.2 1.7-5.8 2-.5 3.6 1.2 3.1 3.2-.4 1.6-2.3 2.5-4.8 2.6z"
                />
                <path
                  fill="#ffffff"
                  d="M11.6 10.6c-2.1 1.4-5.2.6-5.8-1.7-.5-2 1.2-3.6 3.2-3.1 1.6.4 2.5 2.3 2.6 4.8z"
                />
                <path
                  fill="#ffffff"
                  d="M11.6 10.6c1.4 2.1.6 5.2-1.7 5.8-2 .5-3.6-1.2-3.1-3.2.4-1.6 2.3-2.5 4.8-2.6z"
                />
                <path
                  fill="#ffffff"
                  d="M11.6 10.6c2.1-1.4 5.2-.6 5.8 1.7.5 2-1.2 3.6-3.2 3.1-1.6-.4-2.5-2.3-2.6-4.8z"
                />
                <path
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  d="M11.6 12.2c.2 3.2 1.2 6 3.1 7.8"
                />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'bolt' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#ef3e36] px-3 py-1 shadow-sm border border-[#f87171]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#ef3e36', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path d="M13.5 2.5 5 13h6.5l-1 8.5L19 11h-6.5l1-8.5z" />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'diamond' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#27278a] px-3 py-1 shadow-sm border border-[#4338ca]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#27278a', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path fill="#eab308" d="M6.6 4.5h10.8L21.5 9.6 12 20.2 2.5 9.6l4.1-5.1z" />
                <path
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                  d="M2.5 9.6h19M6.6 4.5 9.2 9.6 12 20.2M17.4 4.5l-2.6 5.1L12 20.2M9.2 9.6 12 4.5l2.8 5.1"
                />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'sparkles' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full px-3 py-1 shadow-sm ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{
                background: 'linear-gradient(90deg, #f97316 0%, #ef2b36 60%, #e11d48 100%)',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="15"
                height="15"
                fill="#ffffff"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path d="M13.5 4.2l1.6 4.2 4.2 1.6-4.2 1.6-1.6 4.2-1.6-4.2-4.2-1.6 4.2-1.6 1.6-4.2z" />
                <path d="M6.2 3.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z" />
                <path d="M6.5 15.2l.65 1.65 1.65.65-1.65.65-.65 1.65-.65-1.65-1.65-.65 1.65-.65.65-1.65z" />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : imageBadge.icon === 'boltSolid' ? (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-[#ef2b2b] px-3 py-1 shadow-sm border border-[#f87171]/40 ${
                'pointer-events-none top-3 left-3'
              }`}
              style={{ backgroundColor: '#ef2b2b', display: 'inline-flex', alignItems: 'center' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="#ffffff"
                style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle' }}
                aria-hidden="true"
              >
                <path d="M13.5 2L5 13h6.5L10.5 22 19 11h-6.5L13.5 2z" />
              </svg>
              <span
                className="text-[11px] sm:text-xs font-semibold text-white tracking-tight whitespace-nowrap leading-none"
                style={{ color: '#ffffff' }}
              >
                {imageBadge.label}
              </span>
            </span>
          ) : (
            <span
              className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/95 px-3 py-1 shadow-xs backdrop-blur-xs ${
                'pointer-events-none top-3 left-3'
              }`}
            >
              <span className="whitespace-nowrap text-[11px] font-semibold leading-none text-slate-800 sm:text-xs">
                {imageBadge.label}
              </span>
            </span>
          ))}
        {imgFailed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
            <CarFront size={40} strokeWidth={1.5} />
            <span className="text-xs font-medium">Image unavailable</span>
          </div>
        ) : (
          <img
            src={car.image}
            alt={car.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={
              isList
                ? 'h-full w-full bg-slate-50 object-contain p-2 md:absolute md:inset-0'
                : 'h-full w-full object-cover'
            }
          />
        )}
      </div>

      <div className={isList ? 'flex flex-1 min-w-0 flex-col p-5' : 'mt-4 flex flex-1 flex-col'}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[17px] font-semibold leading-snug text-slate-900">{car.name}</h3>
            <p className="mt-0.5 text-sm text-slate-500">
              {car.year} <span className="text-slate-300">·</span> {car.make} <span className="text-slate-300">·</span> {car.type}
            </p>
            <ColorPill color={car.color} />
          </div>
          {reserved ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-[#b91c1c]">
              <Lock size={11} /> Booked • Reserved
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
              <Star size={12} fill="#f59e0b" stroke="#f59e0b" /> {car.rating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-slate-600">
          <span className="inline-flex items-center gap-1.5"><Gauge size={14} className="text-slate-400" /> {car.transmission === 'Automatic' ? 'Auto' : 'Manual'}</span>
          <span className="inline-flex items-center gap-1.5"><Users size={14} className="text-slate-400" /> {car.seats} Seats</span>
          <span className="inline-flex items-center gap-1.5"><Snowflake size={14} className="text-slate-400" /> AC</span>
          <span className="inline-flex items-center gap-1.5"><Fuel size={14} className="text-slate-400" /> Petrol</span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500">{car.trips} trips completed</p>

        {reserved ? (
          <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
            <div className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center">
              <div className="text-xs font-bold uppercase text-[#b91c1c]">RESERVED / BOOKED</div>
              <div className="mt-0.5 text-[11px] text-slate-500">Unavailable - Already Booked</div>
            </div>
            <div className="cursor-not-allowed rounded-xl bg-[#b91c1c] px-3 py-2.5 text-center text-white">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold"><Lock size={12} /> Reserved</div>
              <div className="mt-0.5 text-[11px] text-red-100">This vehicle has been booked</div>
            </div>
          </div>
        ) : (
          <div className={`mt-auto grid gap-3 pt-5 ${hasSelfDrive && hasWithDriver ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {hasSelfDrive && (
              <button
                type="button"
                onClick={() => onBook(car, 'Self Drive')}
                className="flex flex-col items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-center transition-colors hover:border-amber-400 hover:bg-amber-50/40"
              >
                <span className="text-[13px] font-semibold text-slate-900">Self Drive</span>
                <span className="mt-0.5 text-[11px] font-medium text-slate-500">{pkr(car.selfDriveRate)}/day</span>
              </button>
            )}
            {hasWithDriver && (
              <button
                type="button"
                onClick={() => onBook(car, 'With Driver')}
                className="flex flex-col items-center justify-center rounded-lg bg-amber-500 px-3 py-2.5 text-center text-white transition-colors hover:bg-amber-600"
              >
                <span className="text-[13px] font-semibold">With Driver</span>
                <span className="mt-0.5 text-[11px] font-medium text-amber-100">{pkr(car.withDriverRate)}/day</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
