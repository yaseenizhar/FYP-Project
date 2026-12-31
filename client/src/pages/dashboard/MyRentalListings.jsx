import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { CalendarDays, Check, CheckCircle, Clock, Pencil, Plus, Trash2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../utils/axios';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import PostRentalModal from '../../components/rentals/PostRentalModal';
import EditRentalModal from '../../components/rentals/EditRentalModal';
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

function driverLabel(rental) {
  const self = Number(rental.selfDrivePrice ?? rental.selfDriveRate) > 0;
  const driver = Number(rental.withDriverPrice ?? rental.withDriverRate) > 0;
  if (self && driver) return 'Self Drive / With Driver';
  if (self) return 'Self Drive';
  if (driver) return 'With Driver';
  return DRIVER_LABEL[rental.driverOption] || 'Self Drive';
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
  const isSeller = user?.role === 'seller';
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [completingId, setCompletingId] = useState(null);

  const refresh = () => {
    api
      .get('/rentals/my-listings')
      .then(({ data }) => setRentals(data.rentals || []))
      .catch(() => toast.error('Failed to load rental listings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refresh();
  }, []);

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
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete trip');
      refresh();
    } finally {
      setCompletingId(null);
    }
  };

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
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rentals.map((rental, index) => {
            const currentStatus = normalizeStatus(rental.status);
            const s = STATUS_CFG[currentStatus];
            return (
              <motion.div
                key={rental._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                style={{ background: '#fff', borderRadius: 16, border: '1px solid #f1f5f9', padding: '14px 18px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
              >
                <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                  <RentalThumbnail key={getRentalImage(rental)} listing={rental} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-bold leading-snug text-slate-900 sm:text-[17px]">
                        {[rental.make, rental.model, rental.year].filter(Boolean).join(' ') || rental.title} • Rental
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        <Check size={12} aria-hidden="true" />
                        {currentStatus === 'available' ? 'active' : s.label.toLowerCase()}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                      {Number(rental.selfDrivePrice ?? rental.selfDriveRate) > 0 && (
                        <span className="font-semibold text-[#ff9500]">
                          Self Drive Rs {new Intl.NumberFormat('en-PK').format(rental.selfDrivePrice ?? rental.selfDriveRate)}/day
                        </span>
                      )}
                      {Number(rental.withDriverPrice ?? rental.withDriverRate) > 0 && (
                        <span className="font-semibold text-[#ff9500]">
                          With Driver Rs {new Intl.NumberFormat('en-PK').format(rental.withDriverPrice ?? rental.withDriverRate)}/day
                        </span>
                      )}
                      {rental.createdAt && (
                        <span className="text-xs font-normal text-slate-400 sm:text-sm">
                          {new Date(rental.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-slate-500 sm:text-sm">
                      <span>
                        {[rental.city, driverLabel(rental), rental.year].filter(Boolean).join(' • ')} •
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
            setRentals((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
            setEditing(null);
            toast.success('Rental listing updated');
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
