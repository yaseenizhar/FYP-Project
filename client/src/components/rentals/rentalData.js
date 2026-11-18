export const VEHICLE_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Van / Hiace'];
export const MAKES = ['Toyota', 'Honda', 'Suzuki', 'Kia', 'Hyundai'];
export const BOOKING_TYPES = ['Self Drive', 'With Driver', 'Out of City / Chauffeur'];
export const TRANSMISSIONS = ['Automatic', 'Manual'];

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
    year: 2021,
    type: 'Sedan',
    make: 'Toyota',
    transmission: 'Automatic',
    seats: 5,
    image: WIKI(
      '5/53/Toyota_Corolla_Altis_%28E210%29_Singapore_1_September_2021.jpg/1280px-Toyota_Corolla_Altis_%28E210%29_Singapore_1_September_2021.jpg'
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
    year: 2022,
    type: 'Sedan',
    make: 'Honda',
    transmission: 'Automatic',
    seats: 5,
    image: WIKI(
      '6/65/2022_Honda_Civic_RS_1.5_FE1_%2820220317%29_01.jpg/1280px-2022_Honda_Civic_RS_1.5_FE1_%2820220317%29_01.jpg'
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
    image: WIKI(
      '7/78/Suzuki_Celerio_1.0_GLX_Sport_EZ_Drive_2017_%2834739597501%29.jpg/1280px-Suzuki_Celerio_1.0_GLX_Sport_EZ_Drive_2017_%2834739597501%29.jpg'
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
    year: 2021,
    type: 'Sedan',
    make: 'Honda',
    transmission: 'Automatic',
    seats: 5,
    image: WIKI(
      '6/69/Honda_City_1.5_RS_2020_%281%29.jpg/1280px-Honda_City_1.5_RS_2020_%281%29.jpg'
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
    image: WIKI(
      '5/50/2022_Kia_Picanto_GT-Line_1.0_Front.jpg/1280px-2022_Kia_Picanto_GT-Line_1.0_Front.jpg'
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
    image: WIKI(
      '2/29/Mercedes-AMG_C_43_%28W206%29_1X7A0893.jpg/1280px-Mercedes-AMG_C_43_%28W206%29_1X7A0893.jpg'
    ),
    selfDriveRate: 22000,
    withDriverRate: 25000,
    chauffeur: true,
    rating: 5.0,
    trips: 29,
  },
];

export function rateFor(car, bookingType) {
  return bookingType === 'Self Drive' ? car.selfDriveRate : car.withDriverRate;
}

export function typeCounts(cars = RENTAL_CARS) {
  return cars.reduce((acc, car) => {
    acc[car.type] = (acc[car.type] || 0) + 1;
    return acc;
  }, {});
}
