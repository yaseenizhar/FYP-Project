import { useState } from 'react';
import { Fuel, Gauge, Snowflake, Star, Users } from 'lucide-react';

const FALLBACK_IMAGE =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Toyota_Corolla_Altis_%28E210%29_Singapore_1_September_2021.jpg/1280px-Toyota_Corolla_Altis_%28E210%29_Singapore_1_September_2021.jpg';

const pkr = (n) => `PKR ${Number(n).toLocaleString('en-PK')}`;

export default function RentalVehicleCard({ car, onBook }) {
  const [imgSrc, setImgSrc] = useState(car.image);

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5">
      <div className="h-48 w-full overflow-hidden rounded-lg bg-slate-50 sm:h-52">
        <img
          src={imgSrc}
          alt={car.name}
          loading="lazy"
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[17px] font-semibold leading-snug text-slate-900">{car.name}</h3>
            <p className="mt-0.5 text-sm text-slate-500">
              {car.year} <span className="text-slate-300">·</span> {car.make} <span className="text-slate-300">·</span> {car.type}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
            <Star size={12} fill="#f59e0b" stroke="#f59e0b" /> {car.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-slate-600">
          <span className="inline-flex items-center gap-1.5"><Gauge size={14} className="text-slate-400" /> {car.transmission === 'Automatic' ? 'Auto' : 'Manual'}</span>
          <span className="inline-flex items-center gap-1.5"><Users size={14} className="text-slate-400" /> {car.seats} Seats</span>
          <span className="inline-flex items-center gap-1.5"><Snowflake size={14} className="text-slate-400" /> AC</span>
          <span className="inline-flex items-center gap-1.5"><Fuel size={14} className="text-slate-400" /> Petrol</span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500">{car.trips} trips completed</p>

        <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
          <button
            type="button"
            onClick={() => onBook(car, 'Self Drive')}
            className="flex flex-col items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-center transition-colors hover:border-amber-400 hover:bg-amber-50/40"
          >
            <span className="text-[13px] font-semibold text-slate-900">Self Drive</span>
            <span className="mt-0.5 text-[11px] font-medium text-slate-500">{pkr(car.selfDriveRate)}/day</span>
          </button>
          <button
            type="button"
            onClick={() => onBook(car, 'With Driver')}
            className="flex flex-col items-center justify-center rounded-lg bg-amber-500 px-3 py-2.5 text-center text-white transition-colors hover:bg-amber-600"
          >
            <span className="text-[13px] font-semibold">With Driver</span>
            <span className="mt-0.5 text-[11px] font-medium text-amber-100">{pkr(car.withDriverRate)}/day</span>
          </button>
        </div>
      </div>
    </article>
  );
}
