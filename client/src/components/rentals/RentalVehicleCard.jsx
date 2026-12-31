import { useState } from 'react';
import { CarFront, Fuel, Gauge, Lock, Snowflake, Star, Users } from 'lucide-react';
import ColorPill from './ColorPill';
import VehicleBadgePill from './VehicleBadgePill';
import { getPrimaryBadge } from './vehicleBadges';

const pkr = (n) => `PKR ${Number(n).toLocaleString('en-PK')}`;

const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const LEGACY_BADGES = {
  'mercedes benz c200 amg': 'Luxury Executive',
  'toyota fortuner legender': 'Luxury 7-Seater',
  'toyota corolla grande 2025': 'Top Pick Sedan',
  'toyota hiace grand cabin': 'Family Van (8-Seater)',
  'toyota corolla altis 1 6': 'Popular Sedan',
  'honda civic rs turbo': 'Premium Sedan',
  'toyota yaris ativ x': 'Fuel Efficient',
  'kia sportage awd': 'Compact SUV',
  'suzuki alto vxl ags': 'Budget Hatchback',
  'hyundai tucson gls': 'Best Value SUV',
  'suzuki cultus vxl': 'Daily Commuter',
  'kia picanto gt line': 'Sporty Compact',
  'honda city 1 5 aspire': 'Comfort Sedan',
  'honda civic x 2022': 'Sporty Drive',
};

function legacyBadgeLabel(car) {
  const key = normalize(car.name || car.title || car.model);
  let mapped = LEGACY_BADGES[key] || '';
  if (!mapped && key.includes('c200 amg')) mapped = LEGACY_BADGES['mercedes benz c200 amg'];
  if (!mapped && key.includes('fortuner legender')) mapped = LEGACY_BADGES['toyota fortuner legender'];
  if (!mapped && key.includes('corolla grande')) mapped = LEGACY_BADGES['toyota corolla grande 2025'];
  if (!mapped && (key.includes('hiace') || key.includes('grand cabin'))) mapped = LEGACY_BADGES['toyota hiace grand cabin'];
  if (!mapped && key.includes('corolla altis')) mapped = LEGACY_BADGES['toyota corolla altis 1 6'];
  if (!mapped && (key.includes('civic rs') || key.includes('rs turbo'))) mapped = LEGACY_BADGES['honda civic rs turbo'];
  if (!mapped && key.includes('yaris ativ')) mapped = LEGACY_BADGES['toyota yaris ativ x'];
  if (!mapped && key.includes('sportage')) mapped = LEGACY_BADGES['kia sportage awd'];
  if (!mapped && key.includes('alto')) mapped = LEGACY_BADGES['suzuki alto vxl ags'];
  if (!mapped && key.includes('tucson')) mapped = LEGACY_BADGES['hyundai tucson gls'];
  if (!mapped && key.includes('cultus')) mapped = LEGACY_BADGES['suzuki cultus vxl'];
  if (!mapped && (key.includes('picanto') || key.includes('gt line'))) mapped = LEGACY_BADGES['kia picanto gt line'];
  if (!mapped && key.includes('aspire')) mapped = LEGACY_BADGES['honda city 1 5 aspire'];
  if (!mapped && key.includes('civic x')) mapped = LEGACY_BADGES['honda civic x 2022'];

  const explicit = car.imageBadge || car.tag;
  if (typeof explicit === 'string') return explicit;
  if (explicit?.label) return explicit.label;
  return mapped;
}

export default function RentalVehicleCard({ car, onBook, viewMode = 'grid' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const normalizedStatus = String(car.status || '').trim().toLowerCase();
  const isBookedStatus = normalizedStatus === 'booked';
  const statusLabel = isBookedStatus ? 'Booked' : 'Reserved';
  const reserved = Boolean(car.isReserved) || normalizedStatus === 'reserved' || isBookedStatus;
  const primaryBadge = getPrimaryBadge(car, legacyBadgeLabel(car));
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
              <div>{statusLabel}</div>
              <div className="flex items-center justify-center gap-0.5">🔒 {statusLabel}</div>
            </div>
          </div>
        )}
        {primaryBadge && <VehicleBadgePill label={primaryBadge} className="absolute left-3 top-3 z-10" />}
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
              <Lock size={11} /> {statusLabel}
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
        <p className="mt-1.5 text-xs text-slate-500">
          {(() => {
            const count = Number(car.completedTrips ?? car.trips ?? 0);
            return `${count} ${count === 1 ? 'trip' : 'trips'} completed`;
          })()}
        </p>

        {reserved ? (
          <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
            <div className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center">
              <div className="text-xs font-bold uppercase text-[#b91c1c]">{statusLabel.toUpperCase()}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">Unavailable - Already {statusLabel}</div>
            </div>
            <div className="cursor-not-allowed rounded-xl bg-[#b91c1c] px-3 py-2.5 text-center text-white">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold"><Lock size={12} /> {statusLabel}</div>
              <div className="mt-0.5 text-[11px] text-red-100">This vehicle has been {isBookedStatus ? 'booked' : 'reserved'}</div>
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
