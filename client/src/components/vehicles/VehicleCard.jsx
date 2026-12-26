import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, Gauge, Fuel, Heart, Calendar, Settings2, GitCompare } from 'lucide-react';
import { formatPrice, formatMileage, timeAgo } from '../../utils/formatters';
import { useSelector } from 'react-redux';
import api from '../../utils/axios';
import { useState } from 'react';
import { toast } from 'sonner';

export default function VehicleCard({ vehicle, onFavoriteToggle, isVerifiedFeatured = false }) {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [favorited, setFavorited] = useState(vehicle.isFavorited || false);
  const [imgError, setImgError] = useState(false);

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const sp = new URLSearchParams(window.location.search);
    const ids = sp.getAll('id');
    if (ids.includes(vehicle._id)) {
      navigate(`/compare?${ids.map(i => `id=${i}`).join('&')}`);
    } else if (ids.length < 4) {
      const next = [...ids, vehicle._id];
      navigate(`/compare?${next.map(i => `id=${i}`).join('&')}`);
    } else {
      navigate(`/compare?id=${vehicle._id}`);
    }
  };
  const thumbnail = (!imgError && vehicle.images?.[0]?.url) || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80';

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) { toast.info('Please login to save favorites'); return; }
    try {
      const res = await api.post(`/favorites/${vehicle._id}`);
      setFavorited(res.data.favorited);
      onFavoriteToggle?.(vehicle._id, res.data.favorited);
    } catch { toast.error('Failed to update favorite'); }
  };

  const conditionColor = vehicle.condition === 'new'
    ? { bg: '#dcfce7', text: '#16a34a' }
    : { bg: '#fef3c7', text: '#b45309' };

  return (
    <Link
      to={`/vehicles/${vehicle._id}`}
      style={{ display: 'block', textDecoration: 'none', borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', transition: 'box-shadow 0.22s, transform 0.22s' }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.12)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', background: '#f1f5f9', height: 200 }}>
        <img
          src={thumbnail}
          alt={vehicle.title}
          onError={() => setImgError(true)}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.4s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        />

        {/* Top badges */}
        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {vehicle.condition && (
            <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: conditionColor.bg, color: conditionColor.text, textTransform: 'capitalize' }}>
              {vehicle.condition}
            </span>
          )}
          {vehicle.isFeatured && (
            <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: '#fef3c7', color: '#92400e' }}>
              ⭐ Featured
            </span>
          )}
          {vehicle.status === 'sold' && (
            <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: '#fee2e2', color: '#dc2626' }}>
              Sold
            </span>
          )}
        </div>

        {/* Favorite button */}
        <button
          onClick={handleFavorite}
          style={{ position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: favorited ? '#fff1f2' : 'rgba(255,255,255,0.92)', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', transition: 'transform 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          aria-label="Toggle favorite"
        >
          <Heart size={15} style={{ fill: favorited ? '#ef4444' : 'none', color: favorited ? '#ef4444' : '#64748b' }} />
        </button>

        {/* Year badge bottom-left */}
        {vehicle.year && (
          <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(8px)', color: '#fff', fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 20 }}>
            {vehicle.year}
          </div>
        )}
      </div>

      {/* Card body */}
      <div style={{ padding: '14px 16px 16px' }}>
        {/* Make + Model */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 11, fontWeight: 600, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
          <span>{vehicle.make} {vehicle.model}</span>
          {isVerifiedFeatured && (
            <span className="text-[#10b981] text-xs font-semibold flex items-center gap-1" style={{ textTransform: 'none', letterSpacing: 0 }}>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="#10b981" aria-hidden="true">
                <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm3.78 6.28-4.5 4.5a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06l1.47 1.47 3.97-3.97a.75.75 0 1 1 1.06 1.06Z" />
              </svg>
              Verified Listing
            </span>
          )}
        </div>

        {/* Title */}
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', margin: '0 0 8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.4 }}>
          {vehicle.title}
        </h3>

        {/* Price */}
        <div style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-0.5px', marginBottom: 12 }}>
          {formatPrice(vehicle.price)}
        </div>

        {/* Specs row */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {vehicle.mileage != null && (
            <SpecBadge icon={<Gauge size={11} />} label={formatMileage(vehicle.mileage)} />
          )}
          {vehicle.fuelType && (
            <SpecBadge icon={<Fuel size={11} />} label={vehicle.fuelType} />
          )}
          {vehicle.transmission && (
            <SpecBadge icon={<Settings2 size={11} />} label={vehicle.transmission} />
          )}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#64748b' }}>
            <MapPin size={12} color="#94a3b8" /> {vehicle.city}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#94a3b8' }}>
              <Calendar size={11} /> {timeAgo(vehicle.createdAt)}
            </span>
            <button
              onClick={handleCompare}
              title="Add to compare"
              style={{ width: 24, height: 24, borderRadius: 6, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0 }}
              onMouseEnter={e => { e.currentTarget.style.background = '#fffbeb'; e.currentTarget.style.borderColor = '#fde68a'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
            >
              <GitCompare size={12} color="#94a3b8" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}

function SpecBadge({ icon, label }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 500, color: '#475569', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '3px 9px', borderRadius: 20, textTransform: 'capitalize' }}>
      <span style={{ color: '#94a3b8' }}>{icon}</span> {label}
    </span>
  );
}
