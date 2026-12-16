import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CarFront, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import api from '../utils/axios';
import LocationPickerModal from '../components/rentals/LocationPickerModal';
import PickupLocationInput from '../components/rentals/PickupLocationInput';
import DateTimePicker from '../components/rentals/DateTimePicker';
import RentalFilters from '../components/rentals/RentalFilters';
import RentalVehicleCard from '../components/rentals/RentalVehicleCard';
import BookingModal from '../components/rentals/BookingModal';
import TotalVehicleBadge from '../components/ui/TotalVehicleBadge';
import PromoTrustBanner from '../components/ui/PromoTrustBanner';
import {
  BOOKING_TYPES,
  PRICE_MAX,
  PRICE_MIN,
  RENTAL_CARS,
  colorCounts,
  conditionOf,
  rateFor,
  typeCounts,
} from '../components/rentals/rentalData';

const EMPTY_FILTERS = {
  search: '',
  types: [],
  makes: [],
  transmission: [],
  colors: [],
  status: '',
  condition: 'All',
  priceMin: PRICE_MIN,
  priceMax: PRICE_MAX,
  bookingType: 'Self Drive',
};

const isBooked = (car) => Boolean(car.isReserved) || car.status === 'reserved';

function combine(date, time) {
  const d = new Date(date);
  const [h, m] = (time || '10:00').split(':').map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}

const COUNTS = { ...typeCounts(RENTAL_CARS), colors: colorCounts(RENTAL_CARS) };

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
  const [vehicleState, setVehicleState] = useState({});
  const resultsRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/rental-vehicles')
      .then(({ data }) => {
        if (cancelled) return;
        const map = {};
        (data.vehicles || []).forEach((v) => {
          const key = v.slug || v.id || v.name;
          if (key) map[key] = v;
        });
        setVehicleState(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const cars = useMemo(
    () =>
      RENTAL_CARS.map((car) => {
        const state = vehicleState[car.id];
        if (!state) return car;
        const reserved = Boolean(state.isReserved) || state.status === 'reserved';
        return {
          ...car,
          ...(state.condition ? { condition: state.condition } : {}),
          isReserved: reserved,
          status: reserved ? 'reserved' : 'available',
        };
      }),
    [vehicleState]
  );

  const handleBooked = (car) => {
    setVehicleState((prev) => ({
      ...prev,
      [car.id]: { ...(prev[car.id] || {}), slug: car.id, isReserved: true, status: 'reserved' },
    }));
  };

  const counts = useMemo(
    () => ({
      ...COUNTS,
      statuses: {
        available: cars.filter((car) => !isBooked(car)).length,
        booked: cars.filter((car) => isBooked(car)).length,
      },
    }),
    [cars]
  );

  const days = Math.max(
    1,
    Math.ceil((combine(dropoff.date, dropoff.time) - combine(pickup.date, pickup.time)) / 86400000)
  );

  const filteredCars = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    return cars.filter((car) => {
      if (search && !`${car.name} ${car.make} ${car.year} ${car.type}`.toLowerCase().includes(search)) {
        return false;
      }
      if (filters.types.length && !filters.types.includes(car.type)) return false;
      if (filters.makes.length && !filters.makes.includes(car.make)) return false;
      if (filters.transmission.length && !filters.transmission.includes(car.transmission)) return false;
      if (filters.colors.length) {
        const carColor = (car.color || '').trim().toLowerCase();
        const selectedColors = filters.colors.map((c) => c.trim().toLowerCase());
        if (!selectedColors.includes(carColor)) return false;
      }
      if (filters.status === 'available' && isBooked(car)) return false;
      if (filters.status === 'booked' && !isBooked(car)) return false;
      if (filters.condition && filters.condition !== 'All' && conditionOf(car) !== filters.condition) return false;
      if (filters.bookingType === 'Out of City / Chauffeur' && !car.chauffeur) return false;
      const rate = rateFor(car, filters.bookingType);
      if (rate < filters.priceMin || rate > filters.priceMax) return false;
      return true;
    });
  }, [filters, cars]);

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

  const handleLocationChange = (selected) => {
    setLocation(selected);
    if (selected) {
      setLocationWarning(false);
      if (pendingBooking) {
        setBooking({ ...pendingBooking });
        setPendingBooking(null);
      }
    }
  };

  const handleBook = (car, mode) => {
    if (!location?.address) {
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
    <div className="w-full min-h-screen bg-white overflow-x-hidden">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
        >
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="min-w-0">
              <PickupLocationInput
                value={location}
                onChange={handleLocationChange}
                onOpenMap={() => openLocation(false)}
              />
              {locationWarning && !location?.address && (
                <p className="mt-1.5 text-[11px] font-medium text-amber-700">
                  Please select a pick-up location to continue.
                </p>
              )}
            </div>

            <div className="flex min-h-[52px] w-full flex-col justify-center gap-0.5 rounded-lg border border-slate-200 bg-white px-3 py-2 transition-colors hover:border-amber-400 focus-within:border-amber-400">
              <label htmlFor="booking-type" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Rental type
              </label>
              <select
                id="booking-type"
                value={filters.bookingType}
                onChange={(e) => setFilters({ ...filters, bookingType: e.target.value })}
                className="w-full cursor-pointer appearance-none bg-transparent text-[13px] font-medium text-slate-800 outline-none"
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
              className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 text-[13px] font-semibold text-white transition-colors hover:bg-amber-600"
            >
              <Search size={15} /> Search
            </button>
          </div>
        </motion.div>

        <PromoTrustBanner className="mt-6" />

        <section ref={resultsRef} className="mt-8 w-full">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
            <div className="ml-auto">
              <TotalVehicleBadge count={filteredCars.length} />
            </div>
          </div>

          <div className="flex w-full flex-col items-start gap-6 lg:flex-row lg:gap-8">
            <div className="w-full shrink-0 lg:w-72 xl:w-80">
              <RentalFilters
                filters={filters}
                onChange={setFilters}
                counts={counts}
                onClear={clearFilters}
                mobileOpen={mobileFiltersOpen}
                onClose={() => setMobileFiltersOpen(false)}
              />
            </div>

            <div className="w-full flex-1">
              {filteredCars.length > 0 ? (
                <>
                  <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
                    {filteredCars.map((car) => (
                      <RentalVehicleCard key={car.id} car={car} onBook={handleBook} />
                    ))}
                  </div>
             
                </>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <CarFront size={26} />
                  </div>
                  <h3 className="mt-4 text-[15px] font-semibold text-slate-900">No vehicles match your filters</h3>
                  <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-slate-500">
                    Try widening your price range, clearing a few filters, or searching a different model.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-amber-600"
                  >
                    <RotateCcw size={14} /> Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="h-8 sm:h-12" aria-hidden="true" />
      </div>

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
          onBooked={handleBooked}
          onClose={() => setBooking(null)}
        />
      )}
    </div>
  );
}
