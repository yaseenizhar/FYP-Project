import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Shield, Zap, Users, ArrowRight, Star, Heart, BadgeCheck, Gauge, MapPin, Calendar, Settings2 } from 'lucide-react';
import { MAKES, CITIES } from '../utils/formatters';
import bmwLogo from '../assets/bmw-logo.svg';

const TESTIMONIALS = [
  {
    name: 'Raza K.',
    city: 'Lahore',
    initials: 'RK',
    avatar: '/images/reviews/raza-k.jpg',
    quote: 'I rented a car for my trip and the process was super smooth, on-time delivery and great rates. Best marketplace in Pakistan!',
  },
  {
    name: 'Ayesha M.',
    city: 'Karachi',
    initials: 'AM',
    avatar: '/images/reviews/ayesha-m.jpg',
    quote: 'Found a genuine buyer for my car within 3 days without any commission. Extremely transparent and easy to use platform.',
  },
  {
    name: 'Hamza K.',
    city: 'Islamabad',
    initials: 'HK',
    avatar: '/images/reviews/hamza-k.jpg',
    quote: 'Great experience renting a vehicle. Inspected cars, verified sellers, and direct chat made it very safe for my family.',
  },
];

const POPULAR_MAKES = ['Toyota', 'Honda', 'Suzuki', 'Kia', 'Hyundai'];
const MAKES_BROWSE = [
  { name: 'Toyota', logo: 'https://cdn.simpleicons.org/toyota/EB0A1E' },
  { name: 'Honda', logo: 'https://cdn.simpleicons.org/honda/E40521' },
  { name: 'Suzuki', logo: 'https://cdn.simpleicons.org/suzuki/E30613' },
  { name: 'Kia', logo: 'https://cdn.simpleicons.org/kia/05141F' },
  { name: 'Hyundai', logo: 'https://cdn.simpleicons.org/hyundai/002C5F' },
  { name: 'Nissan', logo: 'https://cdn.simpleicons.org/nissan/C3002F' },
  { name: 'Mitsubishi', logo: 'https://cdn.simpleicons.org/mitsubishi/E60012' },
  { name: 'BMW', logo: bmwLogo },
  { name: 'Mercedes-Benz', logo: 'https://upload.wikimedia.org/wikipedia/commons/9/90/Mercedes-Logo.svg' },
  { name: 'Audi', logo: 'https://cdn.simpleicons.org/audi/BB0A30' },
];

const FEATURED_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80';

const FEATURED_LISTINGS = [
  {
    _id: '6b2d82c3b36a1f391a2a22fb',
    id: '6b2d82c3b36a1f391a2a22fb',
    title: 'MG HS 2022 Trophy',
    priceLabel: 'PKR 5,100,000',
    year: 2022,
    mileage: '44,167 km',
    city: 'Karachi',
    transmission: 'Automatic',
    make: 'Other',
    model: 'MG HS',
    image: 'https://cache4.pakwheels.com/ad_pictures/1563/mg-hs-2-trophy-2022-156359327.webp',
  },
  {
    _id: '6b2d81b7885bde59e7cba0e2',
    id: '6b2d81b7885bde59e7cba0e2',
    title: 'Toyota Corolla Altis Grande CVT-i 1.8',
    priceLabel: 'PKR 5,995,000',
    year: 2019,
    mileage: '43,000 km',
    city: 'Lahore',
    transmission: 'Automatic',
    make: 'Toyota',
    model: 'Corolla',
    image: 'https://cache4.pakwheels.com/ad_pictures/1557/toyota-corolla-altis-1-8-grande-automatic-2019-155741825.webp',
  },
  {
    _id: '6b2d81be885bde59e7cba3d5',
    id: '6b2d81be885bde59e7cba3d5',
    title: 'Suzuki Alto 2023 VXR',
    priceLabel: 'PKR 2,900,000',
    year: 2023,
    mileage: '54,000 km',
    city: 'Peshawar',
    transmission: 'Manual',
    make: 'Suzuki',
    model: 'Alto',
    image: 'https://cache2.pakwheels.com/ad_pictures/1577/suzuki-alto-vxr-2-2023-157788743.webp',
  },
  {
    _id: '6b2d81ca885bde59e7cba585',
    id: '6b2d81ca885bde59e7cba585',
    title: 'Hyundai Tucson AWD',
    priceLabel: 'PKR 7,650,000',
    year: 2022,
    mileage: '24,000 km',
    city: 'Rawalpindi',
    transmission: 'Automatic',
    make: 'Hyundai',
    model: 'Tucson',
    image: 'https://images.weserv.nl/?url=cache3.pakwheels.com%2Fad_pictures%2F1566%2Fhyundai-tucson-awd-a-t-ultimate-2021-156665812.webp&w=900&output=jpg&q=75&il',
  },
];

const CATEGORIES = [
  { title: 'Sedan', subtitle: '3,420+ Cars', to: '/vehicles?bodyType=sedan', Icon: SedanIcon },
  { title: 'SUV', subtitle: '1,650+ SUVs', to: '/vehicles?bodyType=suv', Icon: SuvIcon },
  { title: 'Hatchback', subtitle: '1,250+ Cars', to: '/vehicles?bodyType=hatchback', Icon: HatchbackIcon },
  { title: 'Hybrid & EV', subtitle: '2,240+ Cars', to: '/vehicles?fuelType=hybrid', Icon: EvIcon },
  { title: 'Van / MPV', subtitle: '850+ Vans', to: '/vehicles?bodyType=van', Icon: VanIcon },
];

function CategoryIcon({ className, children }) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      stroke="#0f172a"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

function SedanIcon(props) {
  return (
    <CategoryIcon {...props}>
      <path d="M4 35v-2.5l2.3-5.7a3 3 0 0 1 2.8-1.8h6.2l6-7a3.5 3.5 0 0 1 2.7-1.3h13.6a3.5 3.5 0 0 1 2.8 1.4l5.4 6.9h4.8a3 3 0 0 1 2.8 1.8L59 32.5V35" />
      <path d="M4 35h7.5M21.5 35h21M52.5 35H59" />
      <path d="M24 18.6h13.4l4 6.4H19.2l4.8-6.4z" />
      <path d="M31 18.6V25" />
      <circle cx="16.5" cy="35" r="5" />
      <circle cx="47.5" cy="35" r="5" />
    </CategoryIcon>
  );
}

function SuvIcon(props) {
  return (
    <CategoryIcon {...props}>
      <path d="M4 35v-6l2-4.2a3 3 0 0 1 2.8-1.8h4.3l2.7-7.5a3 3 0 0 1 2.8-1.9h22.8a3 3 0 0 1 2.8 1.9l2.7 7.5h4.3a3 3 0 0 1 2.8 1.8L60 29v6" />
      <path d="M4 35h7.5M21.5 35h21M52.5 35H60" />
      <path d="M19 15.5h26l2.2 7.5H16.8l2.2-7.5z" />
      <path d="M27.5 15.5v7.5M36.5 15.5v7.5" />
      <circle cx="16.5" cy="35" r="5" />
      <circle cx="47.5" cy="35" r="5" />
    </CategoryIcon>
  );
}

function HatchbackIcon(props) {
  return (
    <CategoryIcon {...props}>
      <path d="M7 35v-2.5l1.9-5.3a3 3 0 0 1 2.8-1.9h4.6l5.1-7a3.5 3.5 0 0 1 2.8-1.3h10.5a3.5 3.5 0 0 1 2.8 1.4l5.7 7.8h4.3a3 3 0 0 1 2.8 1.9L57 32.5V35" />
      <path d="M7 35h4.7M21.3 35h20.4M51.7 35H57" />
      <path d="M24.5 18.8h10l4.6 6.4H19.8l4.7-6.4z" />
      <path d="M30 18.8v6.4" />
      <circle cx="16.5" cy="35" r="4.8" />
      <circle cx="46.5" cy="35" r="4.8" />
    </CategoryIcon>
  );
}

function EvIcon(props) {
  return (
    <CategoryIcon {...props}>
      <path d="M4 35v-2.5l1.8-5.2a3 3 0 0 1 2.8-1.8h4.5l4.9-6.8a3.5 3.5 0 0 1 2.7-1.3h9.8a3.5 3.5 0 0 1 2.8 1.4l4.9 6.7h4.4a3 3 0 0 1 2.8 1.8L45 32.5V35" />
      <path d="M4 35h4.5M18.5 35h17M44.5 35H48" />
      <path d="M21 19h9.2l4 6.5H17l4-6.5z" />
      <path d="M26 19v6.5" />
      <circle cx="13.5" cy="35" r="4.5" />
      <circle cx="39.5" cy="35" r="4.5" />
      <path d="M52 5v3.5M58 5v3.5" />
      <path d="M49.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3z" />
      <path d="M55 17v3.5" />
    </CategoryIcon>
  );
}

function VanIcon(props) {
  return (
    <CategoryIcon {...props}>
      <path d="M4 35V24a4 4 0 0 1 4-4h1.5l2.8-6.2A3 3 0 0 1 15 12h26a3 3 0 0 1 2.7 1.8l3.5 6.2H56a4 4 0 0 1 4 4v11" />
      <path d="M4 35h7.5M21.5 35h21.5M53 35H60" />
      <path d="M15 15.5h26l3.2 6.5H15v-6.5z" />
      <path d="M24.5 15.5v19M34.5 15.5v19" />
      <path d="M27.5 25.5h4" />
      <circle cx="16.5" cy="35" r="5" />
      <circle cx="16.5" cy="35" r="1.8" />
      <circle cx="48" cy="35" r="5" />
      <circle cx="48" cy="35" r="1.8" />
    </CategoryIcon>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState({ make: '', city: '', maxPrice: '' });
  const [testimonialOffset, setTestimonialOffset] = useState(0);
  const [savedFeatured, setSavedFeatured] = useState({});

  const visibleTestimonials = TESTIMONIALS.map((_, i) => TESTIMONIALS[(i + testimonialOffset) % TESTIMONIALS.length]);
  const nextTestimonial = () => setTestimonialOffset(o => (o + 1) % TESTIMONIALS.length);
  const prevTestimonial = () => setTestimonialOffset(o => (o - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  const handleSearch = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (search.make) p.set('make', search.make);
    if (search.city) p.set('city', search.city);
    if (search.maxPrice) p.set('maxPrice', search.maxPrice);
    navigate(`/vehicles?${p.toString()}`);
  };

  return (
    <div>
      {/* ══ HERO ══ */}
      <section style={{ position: 'relative', minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center' }}>
        {/* BG image */}
        <img
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1800&q=85"
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}
        />
        {/* Overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(105deg, rgba(2,6,23,0.96) 0%, rgba(15,23,42,0.85) 45%, rgba(15,23,42,0.25) 100%)', zIndex: 1 }} />

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: 1280, margin: '0 auto', padding: '80px 24px 100px' }}>
          <div style={{ maxWidth: 540 }}>
            {/* Badge */}
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.4)', color: '#fbbf24', fontSize: 11, fontWeight: 600, padding: '5px 12px', borderRadius: 20, marginBottom: 24, letterSpacing: '0.04em' }}>
              <Star size={11} fill="currentColor" /> PAKISTAN'S #1 VEHICLE MARKETPLACE
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              style={{ fontSize: 'clamp(2.2rem, 5.5vw, 4rem)', fontWeight: 800, color: '#fff', lineHeight: 1.1, margin: '0 0 20px', letterSpacing: '-1px' }}>
              Find Your{' '}
              <span style={{ color: '#f59e0b' }}>Perfect</span>
              <br />Vehicle
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
              style={{ fontSize: 16, color: '#94a3b8', lineHeight: 1.75, marginBottom: 36, maxWidth: 420 }}>
              Thousands of verified listings across every city in Pakistan.
              Buy and sell with confidence — zero middlemen.
            </motion.p>

            {/* Search card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
              style={{ background: '#fff', borderRadius: 18, boxShadow: '0 20px 60px rgba(0,0,0,0.28)', overflow: 'hidden' }}>
              <form onSubmit={handleSearch}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }} className="search-grid">
                  <SearchField label="Make" borderRight>
                    <select value={search.make} onChange={e => setSearch({ ...search, make: e.target.value })}
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 14, fontWeight: 500, color: '#0f172a', outline: 'none', cursor: 'pointer', appearance: 'none' }}>
                      <option value="">Any Make</option>
                      {MAKES.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </SearchField>
                  <SearchField label="City" borderRight>
                    <select value={search.city} onChange={e => setSearch({ ...search, city: e.target.value })}
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 14, fontWeight: 500, color: '#0f172a', outline: 'none', cursor: 'pointer', appearance: 'none' }}>
                      <option value="">Any City</option>
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </SearchField>
                  <SearchField label="Max Budget (PKR)">
                    <input type="number" placeholder="Any price" value={search.maxPrice}
                      onChange={e => setSearch({ ...search, maxPrice: e.target.value })}
                      style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 14, fontWeight: 500, color: '#0f172a', outline: 'none' }}
                    />
                  </SearchField>
                </div>
                <div style={{ padding: '12px 16px 16px' }}>
                  <button type="submit"
                    style={{ width: '100%', background: '#f59e0b', color: '#fff', fontWeight: 700, fontSize: 15, padding: '13px 0', borderRadius: 12, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.15s', letterSpacing: '0.01em' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                    onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}>
                    <Search size={16} /> Search Vehicles
                  </button>
                </div>
              </form>
            </motion.div>

            {/* Popular */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
              style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 20 }}>
              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>Popular:</span>
              {POPULAR_MAKES.map(make => (
                <button key={make} onClick={() => navigate(`/vehicles?make=${make}`)}
                  style={{ fontSize: 12, color: '#cbd5e1', background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.18)', padding: '4px 12px', borderRadius: 20, cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#f59e0b'; e.currentTarget.style.borderColor = 'rgba(245,158,11,0.5)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#cbd5e1'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'; }}>
                  {make}
                </button>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Stats bar */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)', borderTop: '1px solid rgba(255,255,255,0.1)', zIndex: 2 }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '16px 24px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[{ v: '10,000+', l: 'Listings' }, { v: '50+', l: 'Cities' }, { v: '5,000+', l: 'Happy Buyers' }].map(({ v, l }) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#fff', fontFamily: 'Sora, sans-serif' }}>{v}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] mb-6">Browse by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map(({ title, subtitle, to, Icon }) => (
              <Link
                key={title}
                to={to}
                className="bg-white border border-[#e5e7eb] rounded-xl px-4 py-6 flex flex-col items-center justify-center text-center shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:border-[#ff9500] hover:shadow-sm transition cursor-pointer"
              >
                <Icon className="w-11 h-11 mb-3" />
                <span className="text-sm font-bold text-[#0f172a]">{title}</span>
                <span className="text-xs text-[#64748b] mt-1">{subtitle}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-0 pb-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#16a34a]">VERIFIED CARS</div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">Featured Verified Listings</h2>
            </div>
            <Link
              to="/vehicles"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f59e0b] transition hover:text-[#d97706] no-underline"
            >
              View All Listings <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURED_LISTINGS.map((car) => (
              <Link
                key={car.id}
                to={`/vehicles?featured=${encodeURIComponent(car._id || car.id)}&featuredId=${encodeURIComponent(car._id || car.id)}&verifiedCarId=${encodeURIComponent(car._id || car.id)}&make=${encodeURIComponent(car.make)}&model=${encodeURIComponent(car.model)}&year=${car.year}`}
                state={{ featuredCar: car, featuredId: car._id || car.id, verifiedCarId: car._id || car.id }}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:-translate-y-0.5 hover:border-[#ff9500] hover:shadow-md no-underline"
              >
                <div className="relative h-44 w-full overflow-hidden bg-[#f1f5f9]">
                  <img
                    src={car.image}
                    alt={car.title}
                    loading="lazy"
                    onError={(e) => {
                      if (!e.currentTarget.src.includes('images.unsplash.com')) {
                        e.currentTarget.src = FEATURED_FALLBACK_IMAGE;
                      }
                    }}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute left-2.5 top-2.5 flex items-center gap-0.5 rounded-lg bg-black/80 px-2 py-1" aria-label="Rated 5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} size={11} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold leading-snug text-[#0f172a]">{car.title}</h3>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-semibold text-[#16a34a]">
                      <BadgeCheck size={11} /> Verified
                    </span>
                  </div>
                  <div className="mt-2 text-base font-bold text-[#f59e0b]">{car.priceLabel}</div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <FeaturedChip icon={<Calendar size={11} />} label={String(car.year)} />
                    <FeaturedChip icon={<Gauge size={11} />} label={car.mileage} />
                    <FeaturedChip icon={<MapPin size={11} />} label={car.city} />
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-[#f1f5f9] pt-3">
                    <FeaturedChip icon={<Settings2 size={11} />} label={car.transmission} />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSavedFeatured((prev) => ({ ...prev, [car.id]: !prev[car.id] }));
                      }}
                      aria-label={`Save ${car.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5e7eb] bg-white transition hover:border-[#ef4444] hover:bg-[#fff1f2]"
                    >
                      <Heart
                        size={14}
                        fill={savedFeatured[car.id] ? '#ef4444' : 'none'}
                        color={savedFeatured[car.id] ? '#ef4444' : '#64748b'}
                      />
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══ WHY AUTOMARKET ══ */}
      <section style={{ padding: '80px 0', background: '#fff' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>Why AutoMarket?</div>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px', lineHeight: 1.2 }}>
              Built for Pakistan's<br />Vehicle Market
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {[
              { icon: Shield, title: 'Verified Listings', desc: 'Every listing is reviewed before going live. Real vehicles, real sellers, guaranteed.', color: '#3b82f6', bg: '#eff6ff' },
              { icon: Zap, title: 'Post in Minutes', desc: 'Multi-step form with photo upload. Your ad goes live instantly for free.', color: '#f59e0b', bg: '#fffbeb' },
              { icon: Users, title: 'Direct Chat', desc: 'Real-time messaging with buyers and sellers. No middlemen, no commission.', color: '#10b981', bg: '#f0fdf4' },
            ].map(({ icon: Icon, title, desc, color, bg }, i) => (
              <motion.div key={title}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                style={{ padding: 32, borderRadius: 20, border: '1px solid #f1f5f9', background: '#fafafa', transition: 'all 0.25s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.boxShadow = '0 8px 40px rgba(0,0,0,0.08)'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fafafa'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = '#f1f5f9'; }}>
                <div style={{ width: 52, height: 52, background: bg, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                  <Icon size={24} color={color} />
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.65 }}>{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section style={{ padding: '80px 0', background: '#0f172a', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-100px', left: '20%', width: 400, height: 400, background: 'rgba(245,158,11,0.12)', borderRadius: '50%', filter: 'blur(80px)' }} />
        <div style={{ position: 'absolute', bottom: '-80px', right: '15%', width: 300, height: 300, background: 'rgba(245,158,11,0.08)', borderRadius: '50%', filter: 'blur(80px)' }} />
        <div style={{ position: 'relative', maxWidth: 680, margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span style={{ fontSize: 40, display: 'block', marginBottom: 16 }}>🚗</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 800, color: '#fff', marginBottom: 16, letterSpacing: '-0.5px' }}>
              Ready to sell your vehicle?
            </h2>
            <p style={{ fontSize: 16, color: '#64748b', lineHeight: 1.7, marginBottom: 36 }}>
              Reach thousands of buyers across Pakistan. Post your first ad — completely free.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
              <Link to="/register"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#f59e0b', color: '#fff', fontWeight: 700, fontSize: 15, padding: '14px 28px', borderRadius: 12, textDecoration: 'none', boxShadow: '0 4px 20px rgba(245,158,11,0.4)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}>
                Get Started Free <ArrowRight size={16} />
              </Link>
              <Link to="/vehicles"
                style={{ fontSize: 14, color: '#64748b', textDecoration: 'none', fontWeight: 500, transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
                Browse listings instead →
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
      {/* ══ BROWSE BY MAKE ══ */}
      <section style={{ padding: '64px 0', background: '#f8fafc' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Browse by Make</h2>
            <Link to="/vehicles" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600, color: '#f59e0b', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.color = '#d97706'}
              onMouseLeave={e => e.currentTarget.style.color = '#f59e0b'}>
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }} className="make-grid">
            {MAKES_BROWSE.map((make, i) => (
              <motion.button key={make.name}
                initial={{ opacity: 0, scale: 0.93 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}
                onClick={() => navigate(`/vehicles?make=${encodeURIComponent(make.name)}`)}
                aria-label={`Browse ${make.name} vehicles`}
                style={{ background: '#fff', borderRadius: 16, padding: '16px 8px', border: '1px solid #e2e8f0', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = '#fde68a'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = '#e2e8f0'; }}>
                <div style={{ width: 48, height: 48, background: '#f8fafc', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', padding: 9 }}>
                  <img
                    src={make.logo}
                    alt={`${make.name} logo`}
                    width={30}
                    height={30}
                    loading="lazy"
                    decoding="async"
                    style={{ width: 30, height: 30, objectFit: 'contain' }}
                  />
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{make.name}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ══ */}
      <section className="bg-[#f8f9fb]" style={{ padding: '48px 0 64px' }}>
        <div className="mx-auto w-full max-w-7xl px-6">
          <h2 className="mb-5 text-xl font-bold text-[#111827] sm:text-2xl">What Pakistan&apos;s Drivers Say</h2>
          <div className="relative grid grid-cols-1 gap-5 md:grid-cols-3">
            {visibleTestimonials.map((t) => (
              <article
                key={t.name}
                className="flex flex-col justify-between rounded-xl border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ReviewerAvatar name={t.name} initials={t.initials} src={t.avatar} />
                      <div>
                        <div className="text-sm font-bold leading-tight text-[#111827]">{t.name}</div>
                        <div className="text-xs text-[#6b7280]">{t.city}</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5" role="img" aria-label="Rated 5 out of 5 stars">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <svg key={i} viewBox="0 0 20 20" fill="#f59e0b" className="h-3.5 w-3.5" aria-hidden="true">
                          <path d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.51L10 14.22l-4.94 2.6.94-5.51-4-3.9 5.53-.8L10 1.6z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3.5 text-[13px] leading-relaxed text-[#374151]">&ldquo;{t.quote}&rdquo;</p>
                </div>
              </article>
            ))}
            {testimonialOffset > 0 && (
              <button
                type="button"
                onClick={prevTestimonial}
                aria-label="Previous testimonials"
                className="absolute left-0 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm transition hover:bg-gray-50"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-[#374151]" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 5l-7 7 7 7" />
                </svg>
              </button>
            )}
            <button
              type="button"
              onClick={nextTestimonial}
              aria-label="Next testimonials"
              className="absolute right-0 top-1/2 flex h-9 w-9 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm transition hover:bg-gray-50"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-[#374151]" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </section>


      <style>{`
        @media (max-width: 640px) {
          .search-grid { grid-template-columns: 1fr !important; }
          .make-grid { grid-template-columns: repeat(3, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .make-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  );
}

function FeaturedChip({ icon, label }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#e5e7eb] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
      <span className="text-[#94a3b8]">{icon}</span>
      {label}
    </span>
  );
}

function ReviewerAvatar({ name, initials, src }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        aria-label={`${name} avatar`}
        className="flex w-10 h-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-[#fff3e0] text-xs font-bold text-[#ea8c00]"
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} avatar`}
      className="w-10 h-10 rounded-full object-cover object-top shrink-0 border border-gray-200"
      onError={() => setFailed(true)}
    />
  );
}

function SearchField({ label, children, borderRight }) {
  return (
    <div style={{ padding: '14px 20px 12px', borderRight: borderRight ? '1px solid #f1f5f9' : 'none' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{label}</div>
      {children}
    </div>
  );
}
