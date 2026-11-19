import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CarFront, ChevronDown, MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import LocationPickerModal from '../components/rentals/LocationPickerModal';
import DateTimePicker from '../components/rentals/DateTimePicker';
import RentalFilters from '../components/rentals/RentalFilters';
import RentalVehicleCard from '../components/rentals/RentalVehicleCard';
import BookingModal from '../components/rentals/BookingModal';
import {
  BOOKING_TYPES,
  PRICE_MAX,
  PRICE_MIN,
  RENTAL_CARS,
  rateFor,
  typeCounts,
} from '../components/rentals/rentalData';

const EMPTY_FILTERS = {
  search: '',
  types: [],
  makes: [],
  transmission: [],
  priceMin: PRICE_MIN,
  priceMax: PRICE_MAX,
  bookingType: 'Self Drive',
};

function combine(date, time) {
  const d = new Date(date);
  const [h, m] = (time || '10:00').split(':').map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}

const COUNTS = typeCounts(RENTAL_CARS);

export default function CarRentalPage() {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const tomorrow = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    return d;
  }, [today]);

  const [location, setLocation] = useState(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationWarning, setLocationWarning] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [booking, setBooking] = useState(null);

  const [pickup, setPickup] = useState({ date: today, time: '10:00' });
  const [dropoff, setDropoff] = useState({ date: tomorrow, time: '10:00' });

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const resultsRef = useRef(null);

  const days = Math.max(
    1,
    Math.ceil((combine(dropoff.date, dropoff.time) - combine(pickup.date, pickup.time)) / 86400000)
  );

  const filteredCars = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    return RENTAL_CARS.filter((car) => {
      if (search && !`${car.name} ${car.make} ${car.year} ${car.type}`.toLowerCase().includes(search)) {
        return false;
      }
      if (filters.types.length && !filters.types.includes(car.type)) return false;
      if (filters.makes.length && !filters.makes.includes(car.make)) return false;
      if (filters.transmission.length && !filters.transmission.includes(car.transmission)) return false;
      if (filters.bookingType === 'Out of City / Chauffeur' && !car.chauffeur) return false;
      const rate = rateFor(car, filters.bookingType);
      if (rate < filters.priceMin || rate > filters.priceMax) return false;
      return true;
    });
  }, [filters]);

  const locationLabel = useMemo(() => {
    const addr = location?.address || '';
    if (!addr) return '';
    const cityMatch = addr.match(/Karachi|Lahore|Islamabad|Rawalpindi|Faisalabad|Multan|Peshawar|Quetta|Sialkot|Gujranwala/i);
    return cityMatch ? cityMatch[0] : addr.split(',')[0].trim();
  }, [location]);

  const handlePickupChange = (date, time) => {
    setPickup({ date, time });
    if (combine(date, time) >= combine(dropoff.date, dropoff.time)) {
      const next = new Date(date);
      next.setDate(next.getDate() + 1);
      setDropoff({ date: next, time });
    }
  };

  const openLocation = (warning = false) => {
    setLocationWarning(warning);
    setLocationOpen(true);
  };

  const handleBook = (car, mode) => {
    if (!location) {
      setPendingBooking({ car, mode });
      openLocation(true);
      return;
    }
    setBooking({ car, mode });
  };

  const handleLocationSubmit = (selected) => {
    setLocation(selected);
    setLocationOpen(false);
    setLocationWarning(false);
    if (pendingBooking) {
      setBooking({ ...pendingBooking });
      setPendingBooking(null);
    } else {
      toast.success('Pick-up location saved');
    }
  };

  const closeLocation = () => {
    setLocationOpen(false);
    setLocationWarning(false);
    setPendingBooking(null);
  };

  const clearFilters = () => {
    setFilters({ ...EMPTY_FILTERS });
    setMobileFiltersOpen(false);
  };

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <section className="relative border-b border-neutral-200 bg-white">
        <div className="relative mx-auto max-w-[1280px] px-4 py-5 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-20 rounded-2xl border border-neutral-200 bg-white p-3 shadow-[0_16px_40px_rgba(15,23,42,0.10)]"
          >
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
              <button
                type="button"
                onClick={() => openLocation(false)}
                className={`flex flex-col items-start gap-0.5 rounded-xl border bg-white px-3.5 py-2.5 text-left shadow-sm transition-colors hover:border-amber-400 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 ${
                  location ? 'border-amber-300' : 'border-neutral-300'
                }`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
                  Enter your city / address
                </span>
                <span className="flex w-full items-center gap-1.5 text-[13px] font-medium text-neutral-800">
                  <MapPin size={14} className="shrink-0 text-amber-500" />
                  <span className="truncate">{location?.address || 'Select pick-up location'}</span>
                  <ChevronDown size={13} className="ml-auto shrink-0 text-neutral-400" />
                </span>
              </button>

              <div className="flex flex-col gap-0.5 rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 shadow-sm transition-colors hover:border-amber-400 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20">
                <label htmlFor="booking-type" className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
                  Booking type
                </label>
                <select
                  id="booking-type"
                  value={filters.bookingType}
                  onChange={(e) => setFilters({ ...filters, bookingType: e.target.value })}
                  className="w-full cursor-pointer appearance-none bg-transparent text-[13px] font-medium text-neutral-800 outline-none"
                >
                  {BOOKING_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <DateTimePicker
                label="Pick-up date & time"
                value={pickup.date}
                time={pickup.time}
                minDate={today}
                onChange={handlePickupChange}
              />

              <DateTimePicker
                label="Drop-off date & time"
                value={dropoff.date}
                time={dropoff.time}
                minDate={pickup.date}
                align="right"
                onChange={(date, time) => setDropoff({ date, time })}
              />

              <button
                type="button"
                onClick={scrollToResults}
                className="flex min-w-[140px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-7 py-3.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(245,158,11,0.35)] transition-colors hover:bg-amber-600"
              >
                <Search size={15} /> Search
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section ref={resultsRef} className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200/80 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-950">
          <span>
            {filteredCars.length} {filteredCars.length === 1 ? 'Vehicle' : 'Vehicles'} Available{locationLabel ? ` in ${locationLabel}` : ''}
          </span>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white/70 px-3 py-1.5 text-[12.5px] font-semibold text-amber-900 transition-colors hover:bg-white lg:hidden"
          >
            <SlidersHorizontal size={14} /> Filters
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <RentalFilters
            filters={filters}
            onChange={setFilters}
            counts={COUNTS}
            onClear={clearFilters}
            mobileOpen={mobileFiltersOpen}
            onClose={() => setMobileFiltersOpen(false)}
          />

          <div>
            {filteredCars.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 xl:grid-cols-3">
                {filteredCars.map((car) => (
                  <RentalVehicleCard key={car.id} car={car} onBook={handleBook} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-white px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <CarFront size={26} />
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-neutral-900">No vehicles match your filters</h3>
                <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-neutral-500">
                  Try widening your price range, clearing a few filters, or searching a different model.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_4px_14px_rgba(245,158,11,0.3)] transition-colors hover:bg-amber-600"
                >
                  <RotateCcw size={14} /> Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {locationOpen && (
        <LocationPickerModal
          warning={locationWarning}
          initialLocation={location}
          onClose={closeLocation}
          onSubmit={handleLocationSubmit}
        />
      )}

      {booking && (
        <BookingModal
          key={`${booking.car.id}-${booking.mode}`}
          car={booking.car}
          mode={booking.mode}
          location={location}
          pickup={pickup}
          dropoff={dropoff}
          days={days}
          onClose={() => setBooking(null)}
        />
      )}
    </div>
  );
}
