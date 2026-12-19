import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CarFront, RotateCcw, SlidersHorizontal } from 'lucide-react';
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
  RENTAL_TYPES,
  colorCounts,
  conditionOf,
  rateFor,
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
  rentalType: 'Daily',
  topRated: false,
};

const toggleValue = (list, value) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

const isBooked = (car) => Boolean(car.isReserved) || car.status === 'reserved';

function combine(date, time) {
  const d = new Date(date);
  const [h, m] = (time || '10:00').split(':').map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}

const COUNTS = { colors: colorCounts(RENTAL_CARS) };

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
      if (filters.types.length) {
        const carType = String(car.type || '').trim().toLowerCase();
        const selectedTypes = filters.types.map((t) => String(t).trim().toLowerCase());
        if (!selectedTypes.some((t) => carType === t || carType.includes(t))) return false;
      }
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
      if (filters.rentalType === 'Wedding / Event' && !car.chauffeur) return false;
      if (filters.topRated && Number(car.rating) < 4.8) return false;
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

  const quickChips = [
    {
      key: 'top-rated',
      label: 'Top Rated',
      active: Boolean(filters.topRated),
      icon: <StarChipIcon />,
      onClick: () => setFilters({ ...filters, topRated: !filters.topRated }),
    },
    {
      key: 'sedan',
      label: 'Sedan',
      active: filters.types.includes('Sedan'),
      icon: <SedanChipIcon />,
      onClick: () => setFilters({ ...filters, types: toggleValue(filters.types, 'Sedan') }),
    },
    {
      key: 'suv',
      label: 'SUV',
      active: filters.types.includes('SUV'),
      icon: <SuvChipIcon />,
      onClick: () => setFilters({ ...filters, types: toggleValue(filters.types, 'SUV') }),
    },
    {
      key: 'hiace',
      label: 'Hiace',
      active: filters.types.includes('Van / Hiace'),
      icon: <HiaceChipIcon />,
      onClick: () => setFilters({ ...filters, types: toggleValue(filters.types, 'Van / Hiace') }),
    },
    {
      key: 'hatchback',
      label: 'Hatchback',
      active: filters.types.includes('Hatchback'),
      icon: <HatchbackChipIcon />,
      onClick: () => setFilters({ ...filters, types: toggleValue(filters.types, 'Hatchback') }),
    },
    {
      key: 'under-5000',
      label: 'Under PKR 5,000/day',
      active: filters.priceMax <= 5000,
      icon: <PriceChipIcon />,
      onClick: () =>
        setFilters({
          ...filters,
          priceMax: filters.priceMax <= 5000 ? PRICE_MAX : 5000,
          priceMin: filters.priceMax <= 5000 ? filters.priceMin : Math.min(filters.priceMin, 4500),
        }),
    },
    {
      key: 'luxury-wedding',
      label: 'Luxury / Wedding',
      active: filters.types.includes('Luxury'),
      icon: <CrownChipIcon />,
      onClick: () => setFilters({ ...filters, types: toggleValue(filters.types, 'Luxury') }),
    },
  ];

  return (
    <div className="w-full min-h-screen bg-white overflow-x-hidden">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full rounded-2xl border border-[#334155] bg-[#222d3d]/90 p-3 shadow-xl sm:p-3.5"
        >
          <div className="flex w-full flex-col gap-2.5 lg:flex-row lg:items-stretch">
            {/* Pickup Location */}
            <div className="min-w-0 flex-1 lg:flex-[1.4]">
              <PickupLocationInput
                value={location}
                onChange={handleLocationChange}
                onOpenMap={() => openLocation(false)}
              />
              {locationWarning && !location?.address && (
                <p className="mt-1.5 px-1 text-[11px] font-medium text-amber-300">
                  Please select a pick-up location to continue.
                </p>
              )}
            </div>

            {/* Dates */}
            <div className="flex min-h-[46px] min-w-0 flex-1 items-center gap-3 rounded-xl bg-white px-4 py-2 text-[#1e293b] lg:flex-[1.6]">
              <CalendarFieldIcon />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] leading-tight text-[#64748b]">Dates</div>
                <div className="flex min-w-0 items-center gap-1">
                  <DateTimePicker
                    variant="inline"
                    placeholder="Pickup"
                    value={pickup.date}
                    time={pickup.time}
                    minDate={today}
                    onChange={handlePickupChange}
                  />
                  <span className="shrink-0 text-[12px] text-[#94a3b8]" aria-hidden="true">→</span>
                  <DateTimePicker
                    variant="inline"
                    placeholder="Return"
                    value={dropoff.date}
                    time={dropoff.time}
                    minDate={pickup.date}
                    align="right"
                    onChange={(date, time) => setDropoff({ date, time })}
                  />
                </div>
              </div>
            </div>

            {/* Service Type */}
            <div className="flex min-h-[46px] min-w-0 flex-1 items-center gap-3 rounded-xl bg-white px-4 py-2 text-[#1e293b]">
              <CarFieldIcon />
              <div className="min-w-0 flex-1">
                <label htmlFor="service-type" className="block text-[11px] leading-tight text-[#64748b]">
                  Service Type
                </label>
                <div className="relative">
                  <select
                    id="service-type"
                    value={filters.bookingType}
                    onChange={(e) => setFilters({ ...filters, bookingType: e.target.value })}
                    className="w-full cursor-pointer appearance-none truncate bg-transparent pr-4 text-[13px] font-medium text-[#1e293b] outline-none"
                  >
                    {BOOKING_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <ChevronFieldIcon />
                </div>
              </div>
            </div>

            {/* Rental Type */}
            <div className="flex min-h-[46px] min-w-0 flex-1 items-center gap-3 rounded-xl bg-white px-4 py-2 text-[#1e293b]">
              <TagFieldIcon />
              <div className="min-w-0 flex-1">
                <label htmlFor="rental-type" className="block text-[11px] leading-tight text-[#64748b]">
                  Rental Type
                </label>
                <div className="relative">
                  <select
                    id="rental-type"
                    value={filters.rentalType}
                    onChange={(e) => setFilters({ ...filters, rentalType: e.target.value })}
                    className="w-full cursor-pointer appearance-none truncate bg-transparent pr-4 text-[13px] font-medium text-[#1e293b] outline-none"
                  >
                    {RENTAL_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <ChevronFieldIcon />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToResults}
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#f59300] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#e08400]"
            >
              <SearchFieldIcon /> Search
            </button>
          </div>

          {/* Quick-filter chips */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {quickChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClick}
                aria-pressed={chip.active}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
                  chip.active
                    ? 'border-amber-400 bg-[#f59300] text-white hover:bg-[#e08400]'
                    : 'border-[#3b495e] bg-[#253041] text-[#e2e8f0] hover:bg-[#2f3c52]'
                }`}
              >
                {chip.icon}
                {chip.label}
              </button>
            ))}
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
              ) : filters.status === 'booked' ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff3e0]">
                    <BookedEmptyIcon />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#1e293b] sm:text-xl">No booked vehicles right now</h3>
                  <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-slate-500">
                    All {counts.statuses.available} vehicles are currently available for rent. Switch to Available or reset filters to browse.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFilters({ ...filters, status: 'available' })}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#ff9500] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#e68600]"
                    >
                      Show Available ({counts.statuses.available})
                    </button>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700"
                    >
                      <ResetFiltersIcon /> Reset Filters
                    </button>
                  </div>
                  <div className="mt-6 flex items-center gap-3 text-[11px] font-medium text-slate-400">
                    <span className="h-px w-10 bg-slate-200" aria-hidden="true" />
                    Or explore popular vehicles available to rent now
                    <span className="h-px w-10 bg-slate-200" aria-hidden="true" />
                  </div>
                </div>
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

const fieldSvg = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: '#f59300',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'shrink-0',
};

const chipSvg = {
  width: 14,
  height: 14,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'shrink-0',
};

function CalendarFieldIcon() {
  return (
    <svg {...fieldSvg}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

function CarFieldIcon() {
  return (
    <svg {...fieldSvg}>
      <path d="M4 15.5v-2.2c0-.6.4-1.1 1-1.3l2-.7 1.8-2.3c.4-.5 1-.8 1.6-.8h5.2c.6 0 1.2.3 1.6.8l1.8 2.3 2 .7c.6.2 1 .7 1 1.3v2.2" />
      <path d="M3.5 15.5h17" />
      <circle cx="7.5" cy="15.5" r="1.7" />
      <circle cx="16.5" cy="15.5" r="1.7" />
    </svg>
  );
}

function TagFieldIcon() {
  return (
    <svg {...fieldSvg}>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-7-7A2 2 0 0 1 3 12.2V5a2 2 0 0 1 2-2h7.2c.5 0 1 .2 1.4.6l7 7a2 2 0 0 1 0 2.8z" />
      <circle cx="8" cy="8" r="1.4" />
    </svg>
  );
}

function ChevronFieldIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#94a3b8"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function SearchFieldIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function StarChipIcon() {
  return (
    <svg {...chipSvg}>
      <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5z" />
    </svg>
  );
}

function SedanChipIcon() {
  return (
    <svg {...chipSvg}>
      <path d="M3 15.5v-2.7c0-.5.3-.9.7-1.1l2.5-1 2.4-2.4c.4-.4.9-.6 1.5-.6h5.8c.6 0 1.1.2 1.5.6l2.4 2.4 2.5 1c.4.2.7.6.7 1.1v2.7" />
      <path d="M2.5 15.5h19" />
      <circle cx="7" cy="15.5" r="1.6" />
      <circle cx="17" cy="15.5" r="1.6" />
    </svg>
  );
}

function SuvChipIcon() {
  return (
    <svg {...chipSvg}>
      <path d="M4 15.5v-2.2c0-.6.4-1.1 1-1.3l2-.7 1.8-2.3c.4-.5 1-.8 1.6-.8h5.2c.6 0 1.2.3 1.6.8l1.8 2.3 2 .7c.6.2 1 .7 1 1.3v2.2" />
      <path d="M3.5 15.5h17" />
      <circle cx="7.5" cy="15.5" r="1.7" />
      <circle cx="16.5" cy="15.5" r="1.7" />
    </svg>
  );
}

function HatchbackChipIcon() {
  return (
    <svg {...chipSvg}>
      <path d="M4 15.5v-3.2c0-.5.3-1 .8-1.2l2.4-1 2.6-2.6c.4-.4.9-.6 1.4-.6h3.6c.5 0 1 .2 1.4.6l2.6 2.6 2.4 1c.5.2.8.7.8 1.2v3.2" />
      <path d="M3.5 15.5h17" />
      <circle cx="7.5" cy="15.5" r="1.6" />
      <circle cx="16.5" cy="15.5" r="1.6" />
    </svg>
  );
}

function HiaceChipIcon() {
  return (
    <svg {...chipSvg}>
      <path d="M3.5 15.5v-5c0-.6.4-1 1-1h2l1.5-2.6c.2-.3.5-.4.9-.4h8.3c.7 0 1.3.6 1.3 1.3v7.7" />
      <path d="M3.5 15.5h16.5" />
      <circle cx="7" cy="15.5" r="1.6" />
      <circle cx="16.5" cy="15.5" r="1.6" />
      <path d="M8 8.5v3M11.5 8.5v3" />
    </svg>
  );
}

function PriceChipIcon() {
  return (
    <svg {...chipSvg}>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-7-7A2 2 0 0 1 3 12.2V5a2 2 0 0 1 2-2h7.2c.5 0 1 .2 1.4.6l7 7a2 2 0 0 1 0 2.8z" />
      <circle cx="8" cy="8" r="1.4" />
    </svg>
  );
}

function CrownChipIcon() {
  return (
    <svg {...chipSvg}>
      <path d="M4 7.5 8 11l4-6 4 6 4-3.5-1.5 9h-13L4 7.5z" />
      <path d="M6.5 19.5h11" />
    </svg>
  );
}

function BookedEmptyIcon() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#ff9500"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 15.5v-2.4c0-.6.4-1.1 1-1.3l2-.7 1.8-2.3c.4-.5 1-.8 1.7-.8h4.2" />
      <path d="M3.5 15.5h13" />
      <circle cx="7.5" cy="15.5" r="1.7" />
      <circle cx="16.5" cy="15.5" r="1.7" />
      <circle cx="18" cy="6.8" r="4.3" fill="#fff3e0" stroke="#ea8c00" />
      <path d="M18 4.6v2.4l1.6 1" stroke="#ea8c00" />
    </svg>
  );
}

function ResetFiltersIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}
