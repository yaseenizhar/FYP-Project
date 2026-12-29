export const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Van / Hiace'];
export const MAKES = ['Toyota', 'Honda', 'Suzuki', 'Kia'];
export const BOOKING_TYPES = ['Self Drive', 'With Driver', 'Out of City / Chauffeur'];
export const RENTAL_TYPES = ['Daily', 'Weekly', 'Monthly', 'Wedding / Event'];
export const TRANSMISSIONS = ['Automatic', 'Manual'];
export const COLORS = ['Black', 'White'];

export const RENTAL_STATUSES = [
  { value: 'available', label: 'Available', dot: 'bg-emerald-500', ring: 'border-emerald-600' },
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
export const PRICE_MAX = 25000;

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

const WIKI = (path) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}`;

export const RENTAL_CARS = [
  {
    id: 'corolla-altis',
    name: 'Toyota Corolla Altis 1.6',
    title: 'Toyota Corolla Altis 1.6 - Black',
    year: 2021,
    type: 'Sedan',
    make: 'Toyota',
    transmission: 'Automatic',
    seats: 5,
    color: 'Black',
    description:
      'Toyota Corolla Altis 1.6 in Black - a comfortable, fuel-efficient sedan available for Self Drive or With Driver bookings.',
    image: WIKI(
      '0/0a/Toyota_Corolla_Altis_ZRE211_1.6_V_Attitude_Black_Mica.jpg/1280px-Toyota_Corolla_Altis_ZRE211_1.6_V_Attitude_Black_Mica.jpg'
    ),
    selfDriveRate: 6500,
    withDriverRate: 8000,
    chauffeur: true,
    rating: 4.9,
    trips: 128,
  },
  {
    id: 'yaris-ativ',
    name: 'Toyota Yaris ATIV X',
    year: 2022,
    type: 'Sedan',
    make: 'Toyota',
    transmission: 'Automatic',
    seats: 5,
    color: 'White',
    image: WIKI(
      'd/d6/2022_Toyota_Yaris_ATIV_1.2_Premium_Luxury.jpg/1280px-2022_Toyota_Yaris_ATIV_1.2_Premium_Luxury.jpg'
    ),
    selfDriveRate: 5500,
    withDriverRate: 7000,
    chauffeur: true,
    rating: 4.8,
    trips: 96,
  },
  {
    id: 'civic-rs',
    name: 'Honda Civic RS Turbo',
    title: 'Honda Civic RS Turbo - White',
    year: 2022,
    type: 'Sedan',
    make: 'Honda',
    transmission: 'Automatic',
    seats: 5,
    color: 'White',
    description:
      'Honda Civic RS Turbo in White - a sporty turbocharged sedan available for Self Drive or With Driver bookings.',
    image: WIKI(
      '6/61/2022_Honda_Civic_Sedan_EX_in_Platinum_White_Pearl%2C_front_left.jpg/1280px-2022_Honda_Civic_Sedan_EX_in_Platinum_White_Pearl%2C_front_left.jpg'
    ),
    selfDriveRate: 9000,
    withDriverRate: 11000,
    chauffeur: true,
    rating: 4.9,
    trips: 74,
  },
  {
    id: 'sportage-awd',
    name: 'Kia Sportage AWD',
    year: 2021,
    type: 'SUV',
    make: 'Kia',
    transmission: 'Automatic',
    seats: 5,
    color: 'Black',
    image: WIKI(
      'c/c5/Kia_Sportage_%28NQ5%3B_2021%29.jpg/1280px-Kia_Sportage_%28NQ5%3B_2021%29.jpg'
    ),
    selfDriveRate: 12000,
    withDriverRate: 14500,
    chauffeur: true,
    rating: 4.7,
    trips: 58,
  },
  {
    id: 'alto-vxl',
    name: 'Suzuki Alto VXL AGS',
    year: 2021,
    type: 'Hatchback',
    make: 'Suzuki',
    transmission: 'Automatic',
    seats: 4,
    color: 'White',
    image: WIKI(
      '9/97/2021-2025_Suzuki_Alto_L.jpg/1280px-2021-2025_Suzuki_Alto_L.jpg'
    ),
    selfDriveRate: 3500,
    withDriverRate: 4500,
    chauffeur: true,
    rating: 4.6,
    trips: 210,
  },
  {
    id: 'fortuner-legender',
    name: 'Toyota Fortuner Legender',
    year: 2022,
    type: 'SUV',
    make: 'Toyota',
    transmission: 'Automatic',
    seats: 7,
    color: 'White',
    imageBadge: 'Luxury 7-Seater',
    image: WIKI(
      '0/0e/Toyota_Fortuner_4x4_Legender_%28LTD%29_2022.jpg/1280px-Toyota_Fortuner_4x4_Legender_%28LTD%29_2022.jpg'
    ),
    selfDriveRate: 18000,
    withDriverRate: 21000,
    chauffeur: true,
    rating: 4.9,
    trips: 41,
  },
  {
    id: 'tucson-gls',
    name: 'Hyundai Tucson GLS',
    year: 2022,
    type: 'SUV',
    make: 'Hyundai',
    transmission: 'Automatic',
    seats: 5,
    color: 'White',
    image: WIKI(
      'f/f1/Hyundai_Tucson_%28NX4%29_1X7A0424.jpg/1280px-Hyundai_Tucson_%28NX4%29_1X7A0424.jpg'
    ),
    selfDriveRate: 11000,
    withDriverRate: 13500,
    chauffeur: true,
    rating: 4.8,
    trips: 63,
  },
  {
    id: 'cultus-vxl',
    name: 'Suzuki Cultus VXL',
    year: 2020,
    type: 'Hatchback',
    make: 'Suzuki',
    transmission: 'Manual',
    seats: 5,
    color: 'Black',
    image: WIKI(
      '8/8d/Suzuki_Celerio_1.0_GLX_Sport_2014.jpg/1280px-Suzuki_Celerio_1.0_GLX_Sport_2014.jpg'
    ),
    selfDriveRate: 4500,
    withDriverRate: 5800,
    chauffeur: false,
    rating: 4.5,
    trips: 143,
  },
  {
    id: 'hiace-grand-cabin',
    name: 'Toyota Hiace Grand Cabin',
    year: 2019,
    type: 'Van / Hiace',
    make: 'Toyota',
    transmission: 'Manual',
    seats: 12,
    color: 'White',
    image: WIKI(
      '8/89/2019_Toyota_HiAce_Commuter.jpg/1280px-2019_Toyota_HiAce_Commuter.jpg'
    ),
    selfDriveRate: 14000,
    withDriverRate: 17000,
    chauffeur: true,
    rating: 4.7,
    trips: 88,
  },
  {
    id: 'city-aspire',
    name: 'Honda City 1.5 Aspire',
    title: 'Honda City 1.5 Aspire - Black',
    year: 2021,
    type: 'Sedan',
    make: 'Honda',
    transmission: 'Automatic',
    seats: 5,
    color: 'Black',
    description:
      'Honda City 1.5 Aspire in Black - a reliable, economical sedan available for Self Drive or With Driver bookings.',
    image: WIKI(
      '6/6e/Honda_City_GN2_FL2_1.5_V_Crystal_Black_Pearl_01.jpg/1280px-Honda_City_GN2_FL2_1.5_V_Crystal_Black_Pearl_01.jpg'
    ),
    selfDriveRate: 6000,
    withDriverRate: 7500,
    chauffeur: true,
    rating: 4.8,
    trips: 117,
  },
  {
    id: 'picanto-gt',
    name: 'Kia Picanto GT-Line',
    year: 2021,
    type: 'Hatchback',
    make: 'Kia',
    transmission: 'Automatic',
    seats: 4,
    color: 'White',
    image: WIKI(
      '9/9f/Moscow%2C_Kia_Picanto_white%2C_Mar_2024_02.jpg/1280px-Moscow%2C_Kia_Picanto_white%2C_Mar_2024_02.jpg'
    ),
    selfDriveRate: 4000,
    withDriverRate: 5200,
    chauffeur: false,
    rating: 4.6,
    trips: 172,
  },
  {
    id: 'mercedes-c200',
    name: 'Mercedes-Benz C200 AMG',
    year: 2021,
    type: 'Luxury',
    make: 'Mercedes-Benz',
    transmission: 'Automatic',
    seats: 5,
    color: 'Black',
    imageBadge: 'Luxury Executive',
    image: WIKI(
      '2/29/Mercedes-AMG_C_43_%28W206%29_1X7A0893.jpg/1280px-Mercedes-AMG_C_43_%28W206%29_1X7A0893.jpg'
    ),
    selfDriveRate: 22000,
    withDriverRate: 25000,
    chauffeur: true,
    rating: 5.0,
    trips: 29,
  },
  {
    id: 'corolla-grande-2025',
    name: 'Toyota Corolla Grande 2025',
    year: 2025,
    type: 'Sedan',
    make: 'Toyota',
    transmission: 'Automatic',
    seats: 5,
    color: 'White',
    ac: true,
    fuel: 'Petrol',
    description:
      'Toyota Corolla Grande 2025 in White - the latest Corolla sedan, available for Self Drive or With Driver bookings.',
    image: WIKI(
      'b/b3/2022_Toyota_Corolla_2.0_XLI_CVT_%28Brazil%29.jpg/1280px-2022_Toyota_Corolla_2.0_XLI_CVT_%28Brazil%29.jpg'
    ),
    selfDriveRate: 7000,
    withDriverRate: 9000,
    chauffeur: true,
    rating: 4.9,
    trips: 36,
  },
  {
    id: 'civic-x-2022',
    name: 'Honda Civic X 2022',
    year: 2022,
    type: 'Sedan',
    make: 'Honda',
    transmission: 'Automatic',
    seats: 5,
    color: 'Black',
    ac: true,
    fuel: 'Petrol',
    description:
      'Honda Civic X 2022 in Black - the tenth-generation Civic sedan, available for Self Drive or With Driver bookings.',
    image: WIKI(
      '5/5f/2018_Honda_Civic_EX%2C_Front_Left%2C_05-09-2021.jpg/1280px-2018_Honda_Civic_EX%2C_Front_Left%2C_05-09-2021.jpg'
    ),
    selfDriveRate: 8500,
    withDriverRate: 10500,
    chauffeur: true,
    rating: 4.8,
    trips: 52,
  },
];

export function rateFor(car, bookingType) {
  const selfDriveRate = Number(car.selfDriveRate) || 0;
  const withDriverRate = Number(car.withDriverRate) || 0;
  return bookingType === 'Self Drive' ? selfDriveRate || withDriverRate : withDriverRate || selfDriveRate;
}

export function typeCounts(cars = RENTAL_CARS) {
  return cars.reduce((acc, car) => {
    acc[car.type] = (acc[car.type] || 0) + 1;
    return acc;
  }, {});
}

export function colorCounts(cars = RENTAL_CARS) {
  return cars.reduce((acc, car) => {
    if (car.color) acc[car.color] = (acc[car.color] || 0) + 1;
    return acc;
  }, {});
}
