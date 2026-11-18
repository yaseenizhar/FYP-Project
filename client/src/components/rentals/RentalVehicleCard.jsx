import { useState } from 'react';
import { CarFront, Fuel, Gauge, Snowflake, Star, Users } from 'lucide-react';

const FALLBACK_IMAGE =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Toyota_Corolla_Altis_%28E210%29_Singapore_1_September_2021.jpg/1280px-Toyota_Corolla_Altis_%28E210%29_Singapore_1_September_2021.jpg';

const pkr = (n) => `PKR ${Number(n).toLocaleString('en-PK')}`;

export default function RentalVehicleCard({ car, onBook }) {
  const [imgSrc, setImgSrc] = useState(car.image);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-100 bg-white pb-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_40px_rgba(15,23,42,0.13)]">
      <div className="relative h-[190px] overflow-hidden bg-neutral-100">
        <img
          src={imgSrc}
          alt={car.name}
          loading="lazy"
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-neutral-700 shadow-sm backdrop-blur">
            {car.type}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-neutral-900/80 px-2 py-1 text-[10.5px] font-semibold text-white backdrop-blur">
            <Star size={10} fill="#fbbf24" stroke="#fbbf24" />
            {car.rating.toFixed(1)}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />
        <div className="absolute inset-x-3 bottom-2 flex items-center gap-3 text-[10.5px] font-medium text-white/95">
          <span className="flex items-center gap-1"><Gauge size={12} /> {car.transmission === 'Automatic' ? 'Auto' : 'Manual'}</span>
          <span className="flex items-center gap-1"><Users size={12} /> {car.seats} Seats</span>
          <span className="flex items-center gap-1"><Snowflake size={12} /> AC</span>
          <span className="flex items-center gap-1"><Fuel size={12} /> Petrol</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-amber-600">
          <CarFront size={12} /> {car.make}
        </div>
        <h3 className="mt-1 text-[14.5px] font-semibold leading-snug text-neutral-900">
          {car.name}
          <span className="ml-1 text-[12px] font-medium text-neutral-400">{car.year}</span>
        </h3>
        <p className="mt-0.5 text-[11.5px] text-neutral-400">{car.trips} trips completed</p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-neutral-100 bg-neutral-50/80 px-2.5 py-2">
            <div className="text-[9.5px] font-semibold uppercase tracking-wide text-neutral-400">Self Drive</div>
            <div className="mt-0.5 text-[12.5px] font-bold text-neutral-900">
              {pkr(car.selfDriveRate)}
              <span className="text-[10px] font-medium text-neutral-400"> / day</span>
            </div>
          </div>
          <div className="rounded-xl border border-amber-100 bg-[#FDF2E3] px-2.5 py-2">
            <div className="text-[9.5px] font-semibold uppercase tracking-wide text-amber-700">With Driver</div>
            <div className="mt-0.5 text-[12.5px] font-bold text-neutral-900">
              {pkr(car.withDriverRate)}
              <span className="text-[10px] font-medium text-amber-700/70"> / day</span>
            </div>
          </div>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4">
          <button
            type="button"
            onClick={() => onBook(car, 'Self Drive')}
            className="rounded-xl bg-neutral-900 py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            Self Drive
          </button>
          <button
            type="button"
            onClick={() => onBook(car, 'With Driver')}
            className="rounded-xl bg-amber-500 py-2.5 text-[12px] font-semibold text-white shadow-[0_4px_12px_rgba(245,158,11,0.3)] transition-colors hover:bg-amber-600"
          >
            With Driver
          </button>
        </div>
      </div>
    </article>
  );
}
