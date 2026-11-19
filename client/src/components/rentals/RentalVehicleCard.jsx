import { useState } from 'react';
import { CarFront, Fuel, Gauge, Snowflake, Star, Users } from 'lucide-react';

const FALLBACK_IMAGE =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Toyota_Corolla_Altis_%28E210%29_Singapore_1_September_2021.jpg/1280px-Toyota_Corolla_Altis_%28E210%29_Singapore_1_September_2021.jpg';

const pkr = (n) => `PKR ${Number(n).toLocaleString('en-PK')}`;

export default function RentalVehicleCard({ car, onBook }) {
  const [imgSrc, setImgSrc] = useState(car.image);

  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_40px_rgba(15,23,42,0.13)]">
      <div className="relative h-[190px] shrink-0 overflow-hidden bg-neutral-100">
        <img
          src={imgSrc}
          alt={car.name}
          loading="lazy"
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-2.5 top-2.5 whitespace-nowrap rounded-full bg-black/50 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-white shadow-sm backdrop-blur-sm">
          {car.type}
        </span>
        <span className="absolute right-2.5 top-2.5 flex items-center gap-1 whitespace-nowrap rounded-full bg-black/55 px-2 py-1 text-[10.5px] font-semibold text-white backdrop-blur-sm">
          <Star size={10} fill="#fbbf24" stroke="#fbbf24" />
          {car.rating.toFixed(1)}
        </span>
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
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h3 className="text-[14.5px] font-bold leading-snug text-neutral-900">{car.name}</h3>
          <span className="shrink-0 rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600">{car.year}</span>
        </div>
        <p className="mt-0.5 text-[11.5px] text-neutral-400">{car.trips} trips completed</p>

        <div className="mt-auto grid grid-cols-1 gap-2.5 pt-5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onBook(car, 'Self Drive')}
            className="w-full rounded-xl bg-neutral-900 px-3 py-3 text-[12px] font-semibold text-white transition-colors hover:bg-neutral-800 active:scale-[0.99]"
          >
            Self Drive - {pkr(car.selfDriveRate)}
          </button>
          <button
            type="button"
            onClick={() => onBook(car, 'With Driver')}
            className="w-full rounded-xl bg-amber-500 px-3 py-3 text-[12px] font-semibold text-white shadow-[0_4px_12px_rgba(245,158,11,0.3)] transition-colors hover:bg-amber-600 active:scale-[0.99]"
          >
            With Driver - {pkr(car.withDriverRate)}
          </button>
        </div>
      </div>
    </article>
  );
}
