import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, CarFront, Check, CheckCircle, Clock, Pencil, Plus, Search, Trash2, TrendingUp, Wallet, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../utils/axios';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import PostRentalModal from '../../components/rentals/PostRentalModal';
import EditRentalModal from '../../components/rentals/EditRentalModal';
import SellerBookingAlertBanner from '../../components/rentals/SellerBookingAlertBanner';
import VehicleBadgePill from '../../components/rentals/VehicleBadgePill';
import { getPrimaryBadge } from '../../components/rentals/vehicleBadges';
import { getRentalImage } from '../../utils/rentalImage';

const STATUS_CFG = {
  available: { label: 'Available', bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', icon: CheckCircle },
  reserved: { label: 'Reserved', bg: '#fffbeb', color: '#d97706', border: '#fde68a', icon: Clock },
  booked: { label: 'Booked', bg: '#fef2f2', color: '#dc2626', border: '#fecaca', icon: XCircle },
};

function normalizeStatus(value) {
  const status = String(value || '').trim().toLowerCase();
  if (status === 'active' || status === 'available') return 'available';
  if (status === 'reserved') return 'reserved';
  if (status === 'booked') return 'booked';
  return 'available';
}

const COLOR_DOT_HEX = {
  White: '#f8fafc',
  Silver: '#cbd5e1',
  Grey: '#6b7280',
  Black: '#111827',
  Beige: '#d6c7b2',
  Gray: '#6b7280',
  Red: '#dc2626',
  Blue: '#2563eb',
};

const DRIVER_LABEL = {
  'self-drive': 'Self Drive',
  'with-driver': 'With Driver',
  both: 'Self Drive / With Driver',
};

function cleanText(value) {
  if (value == null) return '';
  return String(value)
    .replace(/â€¢/g, '•')
    .replace(/â€”/g, '-')
    .replace(/â€“/g, '-')
    .replace(/\uFFFD/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function rentalTitleText(rental) {
  const displayTitle = cleanText(rental?.title) || cleanText([rental?.make, rental?.model, rental?.year].filter(Boolean).join(' ')) || cleanText(rental?.name) || 'Rental Vehicle';
  return displayTitle;
}

function rentalMetaParts(rental) {
  return [
    cleanText(rental?.city),
    cleanText(driverLabel(rental)),
    rental?.year ? String(rental.year) : '',
    cleanText(rental?.transmission),
    cleanText(rental?.fuelType || rental?.fuel),
  ]
    .map((v) => cleanText(v))
    .filter(Boolean);
}

function driverLabel(rental) {
  const self = Number(rental.selfDrivePrice ?? rental.selfDriveRate) > 0;
  const driver = Number(rental.withDriverPrice ?? rental.withDriverRate) > 0;
  if (self && driver) return 'Self Drive / With Driver';
  if (self) return 'Self Drive';
  if (driver) return 'With Driver';
  return DRIVER_LABEL[rental.driverOption] || 'Self Drive';
}

function CalendarClockIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="4" width="14" height="15" rx="2" />
      <path d="M7 2v4M13 2v4M3 8h14" />
      <circle cx="17.5" cy="17.5" r="3.5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="17.5" cy="17.5" r="3.5" />
      <path d="M17.5 15.8v1.9l1.2.7" />
    </svg>
  );
}

function CalendarLockIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="4" width="14" height="15" rx="2" />
      <path d="M7 2v4M13 2v4M3 8h14" />
      <rect x="14.5" y="16" width="6" height="5" rx="1.2" fill="currentColor" fillOpacity="0.12" />
      <rect x="14.5" y="16" width="6" height="5" rx="1.2" />
      <path d="M16 16v-1.6a1.5 1.5 0 0 1 3 0V16" />
      <path d="M17.5 18.1h0.01" />
    </svg>
  );
}

function RentalThumbnail({ listing }) {
  const src = getRentalImage(listing);
  const [failed, setFailed] = useState(false);
  const primaryBadge = getPrimaryBadge(listing, listing.imageBadge || listing.tag || '');

  const boxStyle = {
    width: 92,
    height: 68,
    objectFit: 'cover',
    borderRadius: 12,
    flexShrink: 0,
    display: 'block',
    background: '#f1f5f9',
  };

  let content;
  if (!src) {
    content = (
      <div
        style={{ ...boxStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 10, fontWeight: 600, textAlign: 'center', padding: 4 }}
        title={`No uploaded image on ${listing.title}`}
      >
        No photo
      </div>
    );
  } else if (failed) {
    content = (
      <div
        style={{ ...boxStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b91c1c', fontSize: 10, fontWeight: 600, textAlign: 'center', padding: 4, border: '1px solid #fecaca' }}
        title={`Broken image URL: ${src}`}
      >
        Image unavailable
      </div>
    );
  } else {
    content = (
      <img
        src={src}
        alt={listing.title}
        onError={() => {
          console.warn(`[rental-thumbnail] failed to load uploaded image for "${listing.title}": ${src}`);
          setFailed(true);
        }}
        style={boxStyle}
      />
    );
  }

  return (
    <div style={{ position: 'relative', width: 92, height: 68, flexShrink: 0 }}>
      {content}
      {primaryBadge && (
        <VehicleBadgePill label={primaryBadge} className="absolute left-3 top-3 z-10 origin-top-left scale-[0.6]" />
      )}
    </div>
  );
}

export default function MyRentalListings() {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const navigate = useNavigate();
  const isSeller = user?.role === 'seller';
  const [rentals, setRentals] = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [completingId, setCompletingId] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [highlightVehicleId, setHighlightVehicleId] = useState(null);
  const rowRefs = useRef({});
  const highlightTimerRef = useRef(null);
  const handledHighlightRef = useRef(null);

  const refresh = () => {
    api
      .get('/rentals/my-listings')
      .then(({ data }) => {
        setRentals(data.rentals || []);
        setTotalEarnings(Number(data?.stats?.totalEarnings ?? data?.totalEarnings ?? 0));
      })
      .catch(() => toast.error('Failed to load rental listings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => () => { if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current); }, []);

  const handleViewBookingAlert = useCallback((booking) => {
    const targetId = booking?.vehicleId ? String(booking.vehicleId) : null;
    if (!targetId) return;

    // Clear filters that could hide the target row, then highlight/scroll.
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');

    setHighlightVehicleId(targetId);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = setTimeout(() => setHighlightVehicleId(null), 3000);

    // Scroll after state updates/render.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const node = rowRefs.current[targetId];
        if (node && typeof node.scrollIntoView === 'function') {
          node.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }, []);

  useEffect(() => {
    if (loading || !rentals.length) return;
    const params = new URLSearchParams(location.search);
    const rawTarget = location.state?.highlightVehicleId || params.get('highlightVehicleId');
    if (!rawTarget) return;
    const bookingId = location.state?.bookingId || params.get('bookingId') || '';
    const token = `${rawTarget}:${bookingId}`;
    if (handledHighlightRef.current === token) return;

    const matched = rentals.find((r) =>
      [r._id, r.slug, r.id].filter(Boolean).map(String).includes(String(rawTarget))
    );
    if (!matched) return;
    handledHighlightRef.current = token;

    const targetId = String(matched._id);
    const rafId = requestAnimationFrame(() => {
      handleViewBookingAlert({ vehicleId: targetId });
      params.delete('highlightVehicleId');
      params.delete('bookingId');
      const nextSearch = params.toString();
      navigate(`${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`, { replace: true, state: null });
    });
    return () => cancelAnimationFrame(rafId);
  }, [loading, rentals, location.pathname, location.search, location.state, handleViewBookingAlert, navigate]);

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try {
      const { data } = await api.patch(`/rentals/${id}/status`, { status });
      if (data?.rental) {
        setRentals((prev) => prev.map((item) => (item._id === id ? data.rental : item)));
      }
      toast.success(`Rental marked as ${STATUS_CFG[status].label.toLowerCase()}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
      refresh();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCompleteTrip = async (id) => {
    if (completingId) return;
    setCompletingId(id);
    try {
      const { data } = await api.patch(`/rentals/${id}/complete-trip`);
      setRentals((prev) => prev.map((item) => (item._id === id ? data.rental : item)));
      toast.success('Trip completed');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete trip');
      refresh();
    } finally {
      setCompletingId(null);
    }
  };

  const stats = useMemo(() => {
    const allCount = rentals.length;
    const activeCount = rentals.filter((r) => ['available', 'active'].includes(String(r.status || '').toLowerCase())).length;
    const bookedCount = rentals.filter((r) => String(r.status || '').toLowerCase() === 'booked').length;
    const reservedCount = rentals.filter((r) => String(r.status || '').toLowerCase() === 'reserved').length;
    const totalTrips = rentals.reduce((sum, item) => sum + (Number(item.completedTrips) || 0), 0);
    return { allCount, activeCount, bookedCount, reservedCount, totalTrips };
  }, [rentals]);

  const visibleRentals = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = rentals.filter((rental) => {
      const status = normalizeStatus(rental.status);
      const hay = [rental.title, rental.name, rental.make, rental.model, rental.year, rental.city].filter(Boolean).join(' ').toLowerCase();
      const matchesSearch = !q || hay.includes(q);
      const cat = String(rental.category || rental.type || '').trim().toLowerCase();
      const matchesCategory =
        categoryFilter === 'all' ||
        (categoryFilter === 'van' ? (cat.includes('van') || cat.includes('hiace')) : cat === categoryFilter);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? status === 'available' : status === statusFilter);
      return matchesSearch && matchesCategory && matchesStatus;
    });

    const rateOf = (r) => Math.max(Number(r.selfDriveRate ?? r.selfDrivePrice ?? 0) || 0, Number(r.withDriverRate ?? r.withDriverPrice ?? 0) || 0);
    const timeOf = (r) => new Date(r.createdAt || 0).getTime() || 0;
    filtered.sort((a, b) => {
      if (sortBy === 'oldest') return timeOf(a) - timeOf(b);
      if (sortBy === 'most-trips') return (Number(b.completedTrips) || 0) - (Number(a.completedTrips) || 0);
      if (sortBy === 'highest-rate') return rateOf(b) - rateOf(a);
      if (sortBy === 'lowest-rate') return rateOf(a) - rateOf(b);
      return timeOf(b) - timeOf(a);
    });
    return filtered;
  }, [rentals, search, categoryFilter, statusFilter, sortBy]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/rentals/${deleteTarget._id}`);
      toast.success('Rental ad deleted');
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete rental ad');
    } finally {
      setDeleting(false);
    }
  };

  const formatPkr = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', margin: 0 }}>
            My Rental Listings
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>
            Manage the cars you have listed for rent.
          </p>
        </div>
        {isSeller && (
          <button
            type="button"
            onClick={() => setPostModalOpen(true)}
            className="bg-[#ff9500] hover:bg-[#e68600] text-white font-semibold rounded-xl px-4 py-2.5 inline-flex items-center gap-2 shadow-sm whitespace-nowrap transition-colors"
          >
            <Plus size={16} /> Post Rental Ad
          </button>
        )}
      </div>

      {isSeller && (
        <SellerBookingAlertBanner
          sellerId={user?._id || user?.id}
          onViewDetails={handleViewBookingAlert}
        />
      )}

      {!loading && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Total Vehicles</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.allCount}</p>
                <p className="mt-1 text-xs text-slate-500">Cars Listed ({stats.activeCount} Active, {stats.bookedCount} Booked)</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#ff9500] flex items-center justify-center shrink-0">
                <CarFront size={20} />
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Total Trips Completed</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.totalTrips}</p>
                <p className="mt-1 text-xs text-slate-500">Total successful rentals</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <TrendingUp size={20} />
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Total Earnings</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatPkr(totalEarnings)}</p>
                <p className="mt-1 text-xs text-slate-500">Total rental revenue</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Wallet size={20} />
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Ongoing Bookings</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.bookedCount} Active</p>
                <p className="mt-1 text-xs text-slate-500">Vehicles currently on rent</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#ff9500] flex items-center justify-center shrink-0">
                <CalendarDays size={20} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search listings..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-800 outline-none focus:border-amber-400"
              />
            </div>
            <select
              aria-label="Category filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-amber-400 min-w-[160px]"
            >
              <option value="all">All Categories</option>
              <option value="sedan">Sedan</option>
              <option value="suv">SUV</option>
              <option value="hatchback">Hatchback</option>
              <option value="luxury">Luxury</option>
              <option value="van">Van / Hiace</option>
            </select>
            <select
              aria-label="Rental status filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-amber-400 min-w-[140px]"
            >
              <option value="all">All ({stats.allCount})</option>
              <option value="active">Active ({stats.activeCount})</option>
              <option value="booked">Booked ({stats.bookedCount})</option>
              <option value="reserved">Reserved ({stats.reservedCount})</option>
            </select>
            <select
              aria-label="Sort listings"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-amber-400 min-w-[170px]"
            >
              <option value="latest">Latest Listed</option>
              <option value="oldest">Oldest First</option>
              <option value="most-trips">Most Trips Completed</option>
              <option value="highest-rate">Highest Rate</option>
              <option value="lowest-rate">Lowest Rate</option>
            </select>
          </div>
        </>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {Array(3).fill(0).map((_, i) => (
            <div key={i} style={{ height: 96, background: '#f8fafc', borderRadius: 16, animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : rentals.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', padding: '64px 24px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', color: '#ff9500' }}>
            <CalendarDays size={26} />
          </div>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#334155', marginBottom: 6 }}>No rental cars posted yet</p>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>
            Upload photos of your car and start earning with AutoMarket rentals.
          </p>
        </div>
      ) : visibleRentals.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #f1f5f9', padding: '40px 24px', textAlign: 'center' }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#334155', margin: 0 }}>No listings match your filters.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {visibleRentals.map((rental, index) => {
            const currentStatus = normalizeStatus(rental.status);
            const s = STATUS_CFG[currentStatus];
            return (
              <motion.div
                key={rental._id}
                ref={(node) => { rowRefs.current[String(rental._id)] = node; }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className={highlightVehicleId === String(rental._id) ? 'ring-2 ring-[#ff9500] bg-[#fffaf3]' : ''}
                style={{ background: highlightVehicleId === String(rental._id) ? '#fffaf3' : '#fff', borderRadius: 16, border: '1px solid #f1f5f9', padding: '14px 18px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
              >
                <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                  <RentalThumbnail key={getRentalImage(rental)} listing={rental} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-bold leading-snug text-slate-900 break-words sm:text-[17px]">
                        {rentalTitleText(rental)}
                      </span>
                      {currentStatus === 'booked' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f59e0b] bg-[#fff8eb] px-3 py-0.5 text-xs font-bold text-[#c25e00]">
                          <CalendarClockIcon className="w-3.5 h-3.5 text-[#d97706]" />
                          Booked
                        </span>
                      ) : currentStatus === 'reserved' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2563eb] bg-[#f0f7ff] px-3 py-0.5 text-xs font-bold text-[#1d4ed8]">
                          <CalendarLockIcon className="w-3.5 h-3.5 text-[#2563eb]" />
                          Reserved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <Check size={12} aria-hidden="true" />
                          {currentStatus === 'available' ? 'active' : s.label.toLowerCase()}
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1.5 text-sm">
                      {(() => {
                        const normMode = (v) => {
                          const raw = String(v || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
                          if (!raw) return null;
                          if (raw.includes('self')) return 'self_drive';
                          if (raw.includes('driver') || raw.includes('chauffeur')) return 'with_driver';
                          return null;
                        };
                        const activeMode = normMode(rental.activeBookingType);
                        const isBookedActive = normalizeStatus(rental.status) === 'booked' && Boolean(rental.hasActiveBooking) && !!activeMode;
                        const selfRate = Number(rental.selfDrivePrice ?? rental.selfDriveRate);
                        const driverRate = Number(rental.withDriverPrice ?? rental.withDriverRate);
                        const selfHighlighted = isBookedActive && activeMode === 'self_drive';
                        const driverHighlighted = isBookedActive && activeMode === 'with_driver';
                        const pill = 'inline-flex items-center rounded-full bg-[#0f172a] px-3 py-0.5 text-xs font-semibold text-white';
                        const normal = 'font-semibold text-[#ff9500]';
                        const muted = 'text-sm font-semibold text-slate-500';
                        return (
                          <>
                            {selfRate > 0 && (
                              <span className={selfHighlighted ? pill : (isBookedActive ? muted : normal)}>
                                Self Drive Rs {new Intl.NumberFormat('en-PK').format(selfRate)}/day
                              </span>
                            )}
                            {driverRate > 0 && (
                              <span className={driverHighlighted ? pill : (isBookedActive ? muted : normal)}>
                                With Driver Rs {new Intl.NumberFormat('en-PK').format(driverRate)}/day
                              </span>
                            )}
                          </>
                        );
                      })()}
                      {rental.createdAt && (
                        <span className="text-xs font-normal text-slate-400 sm:text-sm">
                          {new Date(rental.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-slate-500 sm:text-sm">
                      <span>
                        {rentalMetaParts(rental).join(' • ')}
                      </span>
                      {rental.color && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: COLOR_DOT_HEX[rental.color] || '#64748b',
                              ...(rental.color === 'White' ? { border: '1px solid #cbd5e1' } : {}),
                            }}
                            aria-hidden="true"
                          />
                          {rental.color}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="ml-auto flex items-center gap-2 shrink-0 flex-wrap">
                    <select
                      aria-label={`Status for ${rental.title}`}
                      value={currentStatus}
                      disabled={updatingId === rental._id}
                      onChange={(e) => handleStatusChange(rental._id, e.target.value)}
                      style={{ padding: '7px 10px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#fff', fontSize: 12, fontWeight: 600, color: '#374151', cursor: 'pointer', outline: 'none' }}
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="booked">Booked</option>
                    </select>
                    {(() => {
                      const canCompleteTrip = currentStatus === 'booked' && Boolean(rental.hasActiveBooking);
                      const isCompleting = completingId === rental._id;
                      return (
                        <button
                          type="button"
                          onClick={() => handleCompleteTrip(rental._id)}
                          disabled={!canCompleteTrip || isCompleting}
                          title="Mark booked trip as completed"
                          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shadow-sm transition ${
                            canCompleteTrip && !isCompleting
                              ? 'bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer'
                              : 'bg-emerald-500/45 text-white/90 cursor-not-allowed opacity-75'
                          }`}
                        >
                          <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                          {isCompleting ? 'Completing...' : 'Trip Completed'}
                          <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-emerald-600">
                            {rental.completedTrips ?? 0}
                          </span>
                        </button>
                      );
                    })()}
                    <button
                      type="button"
                      onClick={() => setEditing(rental)}
                      title="Edit rental ad"
                      aria-label={`Edit ${rental.title}`}
                      style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', transition: 'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(rental)}
                      title="Delete rental ad"
                      aria-label={`Delete ${rental.title}`}
                      style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid #fecaca', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#ef4444', transition: 'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                      onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {postModalOpen && isSeller && (
        <PostRentalModal
          onClose={() => setPostModalOpen(false)}
          onCreate={(created) => {
            setPostModalOpen(false);
            if (created?._id) {
              setRentals((prev) => [created, ...prev.filter((item) => item._id !== created._id)]);
            }
            toast.success('Rental ad posted successfully');
            refresh();
          }}
        />
      )}

      {editing && (
        <EditRentalModal
          listing={editing}
          onClose={() => setEditing(null)}
              onSave={(updated) => {
                setRentals((prev) => prev.map((item) => (item._id === updated._id ? { ...item, ...updated } : item)));
                setEditing(null);
                toast.success('Rental listing updated');
                refresh();
              }}
        />
      )}

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Rental Ad">
        <p style={{ fontSize: 14, color: '#475569', marginBottom: 20 }}>
          Are you sure you want to delete <strong>{deleteTarget?.title}</strong>? This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="outline" style={{ flex: 1 }} onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" style={{ flex: 1 }} onClick={handleDelete} loading={deleting}>Delete</Button>
        </div>
      </Modal>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}


