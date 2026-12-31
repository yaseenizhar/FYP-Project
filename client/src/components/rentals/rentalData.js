export const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Van / Hiace'];
export const MAKES = ['Toyota', 'Honda', 'Suzuki', 'Kia'];
export const BOOKING_TYPES = ['Self Drive', 'With Driver', 'Out of City / Chauffeur'];
export const RENTAL_TYPES = ['Daily', 'Weekly', 'Monthly', 'Wedding / Event'];
export const TRANSMISSIONS = ['Automatic', 'Manual'];
export const COLORS = ['Black', 'White', 'Grey', 'Beige'];

export const RENTAL_STATUSES = [
  { value: 'available', label: 'Available', dot: 'bg-emerald-500', ring: 'border-emerald-600' },
  { value: 'reserved', label: 'Reserved', dot: 'bg-amber-500', ring: 'border-amber-500' },
  { value: 'booked', label: 'Booked', dot: 'bg-[#b91c1c]', ring: 'border-[#b91c1c]' },
];

export const CONDITIONS = ['All', 'Used', 'New'];

export function conditionOf(car) {
  if (car?.condition) return car.condition;
  if (typeof car?.isNew === 'boolean') return car.isNew ? 'New' : 'Used';
  const year = Number(car?.year);
  if (!year) return 'Used';
  return year >= new Date().getFullYear() - 1 ? 'New' : 'Used';
}

export const PRICE_MIN = 0;
export const PRICE_MAX = 500000;

export const LOCATION_PRESETS = [
  { label: 'DHA Phase 5, Lahore', address: 'DHA Phase 5, Lahore, Punjab', lat: 31.4697, lng: 74.4088 },
  { label: 'Gulberg III, Lahore', address: 'Gulberg III, Lahore, Punjab', lat: 31.5204, lng: 74.3587 },
  { label: 'Clifton Block 5, Karachi', address: 'Clifton Block 5, Karachi, Sindh', lat: 24.8138, lng: 67.0300 },
  { label: 'DHA Phase 6, Karachi', address: 'DHA Phase 6, Karachi, Sindh', lat: 24.8010, lng: 67.0630 },
  { label: 'Blue Area, Islamabad', address: 'Blue Area, Islamabad, Capital Territory', lat: 33.7294, lng: 73.0931 },
  { label: 'F-7 Markaz, Islamabad', address: 'F-7 Markaz, Islamabad, Capital Territory', lat: 33.7215, lng: 73.0583 },
  { label: 'Satellite Town, Rawalpindi', address: 'Satellite Town, Rawalpindi, Punjab', lat: 33.6300, lng: 73.0700 },
  { label: 'University Road, Peshawar', address: 'University Road, Peshawar, Khyber Pakhtunkhwa', lat: 34.0000, lng: 71.5400 },
];

export function rateFor(car, bookingType) {
  const selfDriveRate = Number(car.selfDriveRate) || 0;
  const withDriverRate = Number(car.withDriverRate) || 0;
  return bookingType === 'Self Drive' ? selfDriveRate || withDriverRate : withDriverRate || selfDriveRate;
}

export function typeCounts(cars = []) {
  return cars.reduce((acc, car) => {
    acc[car.type] = (acc[car.type] || 0) + 1;
    return acc;
  }, {});
}

function normalizeColor(value) {
  const raw = String(value || '').trim().toLowerCase();
  if (raw === 'gray') return 'grey';
  return raw;
}

export function colorCounts(cars = []) {
  return cars.reduce((acc, car) => {
    const values = [car.color, ...(Array.isArray(car.availableColors) ? car.availableColors : [])];
    [...new Set(values.map(normalizeColor).filter(Boolean))].forEach((color) => {
      acc[color] = (acc[color] || 0) + 1;
    });
    return acc;
  }, {});
}
