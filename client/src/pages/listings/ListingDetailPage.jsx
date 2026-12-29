import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Gauge, Fuel, Calendar, Eye, Heart, MessageCircle,
  ChevronLeft, ChevronRight, X, Phone, Share2, GitCompare,
  Settings2, Layers, Palette, Tag
} from 'lucide-react';
import { useSelector } from 'react-redux';
import api from '../../utils/axios';
import { formatPrice, formatMileage, formatDate, timeAgo } from '../../utils/formatters';
import { toast } from 'sonner';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80';

function SkeletonBox({ h = 20, w = '100%', r = 10 }) {
  return <div style={{ height: h, width: w, borderRadius: r, background: '#f1f5f9', animation: 'pulse 1.5s ease-in-out infinite' }} />;
}

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((s) => s.auth);

  const [vehicle, setVehicle]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [activeImg, setActiveImg]   = useState(0);
  const [lightbox, setLightbox]     = useState(false);
  const [favorited, setFavorited]   = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [related, setRelated]       = useState([]);
  const [sellerMore, setSellerMore] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setActiveImg(0);
      try {
        const res = await api.get(`/vehicles/${id}`);
        const v = res.data.vehicle;
        setVehicle(v);

        // Load related (same make) and seller's other listings in parallel
        const [relRes, sellerRes, favRes] = await Promise.allSettled([
          api.get(`/vehicles?make=${v.make}&limit=4`),
          api.get(`/vehicles/seller/${v.seller?._id}`),
          isAuthenticated ? api.get(`/favorites/${id}/check`) : Promise.resolve(null),
        ]);

        if (relRes.status === 'fulfilled') {
          setRelated(relRes.value.data.vehicles.filter(rv => rv._id !== id).slice(0, 3));
        }
        if (sellerRes.status === 'fulfilled') {
          setSellerMore(sellerRes.value.data.vehicles.filter(sv => sv._id !== id).slice(0, 4));
        }
        if (favRes.status === 'fulfilled' && favRes.value) {
          setFavorited(favRes.value.data.favorited);
        }
      } catch { navigate('/vehicles'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const handleFavorite = async () => {
    if (!isAuthenticated) { toast.info('Please login to save favorites'); return; }
    try {
      const res = await api.post(`/favorites/${id}`);
      setFavorited(res.data.favorited);
      toast.success(res.data.favorited ? 'Added to favorites' : 'Removed from favorites');
    } catch { toast.error('Failed to update favorite'); }
  };

  const handleChat = async () => {
    if (!isAuthenticated) {
      const from = `${location.pathname}${location.search}`;
      navigate(`/login?redirect=${encodeURIComponent(from)}&roleGuide=chat`, { state: { from, roleGuide: 'chat' } });
      return;
    }
    setChatLoading(true);
    try {
      const res = await api.post('/chat/conversations', { vehicleId: id });
      navigate(`/chat/${res.data.conversation._id}`);
    } catch { toast.error('Failed to start chat'); }
    finally { setChatLoading(false); }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: vehicle?.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  const handleCompare = () => {
    navigate(`/compare?id=${id}`);
  };

  if (loading) return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32 }} className="detail-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <SkeletonBox h={420} r={20} />
          <SkeletonBox h={32} w="70%" />
          <SkeletonBox h={24} w="40%" />
          <SkeletonBox h={120} />
        </div>
        <SkeletonBox h={480} r={20} />
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );

  if (!vehicle) return null;

  const images = vehicle.images?.length ? vehicle.images : [{ url: PLACEHOLDER }];
  const isOwner = vehicle.seller?._id === user?._id;

  const specs = [
    { icon: Calendar,  label: 'Year',         value: vehicle.year },
    { icon: Gauge,     label: 'Mileage',       value: vehicle.mileage != null ? formatMileage(vehicle.mileage) : null },
    { icon: Fuel,      label: 'Fuel',          value: vehicle.fuelType },
    { icon: Settings2, label: 'Transmission',  value: vehicle.transmission },
    { icon: Layers,    label: 'Body Type',     value: vehicle.bodyType },
    { icon: Palette,   label: 'Color',         value: vehicle.color },
    { icon: Tag,       label: 'Variant',       value: vehicle.variant },
    { icon: MapPin,    label: 'City',          value: vehicle.city },
  ].filter(s => s.value);

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '28px 24px 60px' }}>

        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, fontSize: 13, color: '#64748b' }}>
          <Link to="/vehicles" style={{ color: '#64748b', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}
            onMouseEnter={e => e.currentTarget.style.color = '#f59e0b'}
            onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
            <ChevronLeft size={14} /> Listings
          </Link>
          <span>/</span>
          <span style={{ color: '#94a3b8' }}>{vehicle.make} {vehicle.model}</span>
          <span>/</span>
          <span style={{ color: '#0f172a', fontWeight: 500, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{vehicle.title}</span>
        </div>

        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }} className="detail-grid">

          {/* ── LEFT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Gallery */}
            <div style={{ borderRadius: 20, overflow: 'hidden', background: '#0f172a', position: 'relative', boxShadow: '0 4px 24px rgba(0,0,0,0.12)' }}>
              <img
                key={activeImg}
                src={images[activeImg]?.url || PLACEHOLDER}
                alt={vehicle.title}
                onClick={() => setLightbox(true)}
                style={{ width: '100%', height: 440, objectFit: 'cover', display: 'block', cursor: 'zoom-in', transition: 'opacity 0.2s' }}
                onError={e => e.currentTarget.src = PLACEHOLDER}
              />

              {/* Nav arrows */}
              {images.length > 1 && (
                <>
                  <button onClick={() => setActiveImg(a => (a - 1 + images.length) % images.length)}
                    style={navBtn('left')}>
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={() => setActiveImg(a => (a + 1) % images.length)}
                    style={navBtn('right')}>
                    <ChevronRight size={20} />
                  </button>
                </>
              )}

              {/* Badges */}
              <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {vehicle.condition && (
                  <span style={{
                    ...badgeStyle,
                    background: vehicle.condition === 'new' ? '#dcfce7' : '#fef3c7',
                    color: vehicle.condition === 'new' ? '#15803d' : '#92400e',
                  }}>
                    {vehicle.condition}
                  </span>
                )}
                {vehicle.isFeatured && (
                  <span style={{ ...badgeStyle, background: '#fef3c7', color: '#92400e' }}>⭐ Featured</span>
                )}
                {vehicle.status === 'sold' && (
                  <span style={{ ...badgeStyle, background: '#fee2e2', color: '#dc2626' }}>Sold</span>
                )}
              </div>

              {/* Counter */}
              <div style={{ position: 'absolute', bottom: 16, right: 16, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', color: '#fff', fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 20 }}>
                {activeImg + 1} / {images.length}
              </div>

              {/* Action icons */}
              <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 8 }}>
                <button onClick={handleShare} style={iconBtn} title="Share">
                  <Share2 size={15} />
                </button>
                <button onClick={handleCompare} style={iconBtn} title="Add to compare">
                  <GitCompare size={15} />
                </button>
              </div>
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    style={{ flexShrink: 0, width: 88, height: 64, borderRadius: 12, overflow: 'hidden', border: `2.5px solid ${i === activeImg ? '#f59e0b' : 'transparent'}`, cursor: 'pointer', transition: 'border-color 0.15s', background: '#f1f5f9', padding: 0 }}
                  >
                    <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} onError={e => e.currentTarget.src = PLACEHOLDER} />
                  </button>
                ))}
              </div>
            )}

            {/* Title + price block */}
            <div style={{ background: '#fff', borderRadius: 20, padding: '28px 28px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 4 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
                    {vehicle.make} {vehicle.model} · {vehicle.year}
                  </div>
                  <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', lineHeight: 1.2, letterSpacing: '-0.5px', fontFamily: 'Sora, sans-serif', margin: 0 }}>
                    {vehicle.title}
                  </h1>
                </div>
                <div style={{ fontSize: 30, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-1px', whiteSpace: 'nowrap' }}>
                  {formatPrice(vehicle.price)}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, paddingTop: 14, borderTop: '1px solid #f1f5f9', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b' }}>
                  <Eye size={13} color="#94a3b8" /> {vehicle.views} views
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b' }}>
                  <Calendar size={13} color="#94a3b8" /> {timeAgo(vehicle.createdAt)}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b' }}>
                  <MapPin size={13} color="#94a3b8" /> {vehicle.city}
                </span>
              </div>
            </div>

            {/* Specs grid */}
            <div style={{ background: '#fff', borderRadius: 20, padding: '24px 28px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 20 }}>Specifications</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 12 }}>
                {specs.map(({ icon: Icon, label, value }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#f8fafc', borderRadius: 12, padding: '12px 14px', border: '1px solid #f1f5f9' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                      <Icon size={15} color="#f59e0b" />
                    </div>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', textTransform: 'capitalize', marginTop: 1 }}>{value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            {vehicle.description && (
              <div style={{ background: '#fff', borderRadius: 20, padding: '24px 28px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 14 }}>Description</h2>
                <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.75, whiteSpace: 'pre-line' }}>{vehicle.description}</p>
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div style={{ position: 'sticky', top: 88, display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Price + CTA card */}
            <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', letterSpacing: '-1px', fontFamily: 'Sora, sans-serif', marginBottom: 20 }}>
                {formatPrice(vehicle.price)}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {isOwner ? (
                  /* Owner actions */
                  <Link
                    to={`/vehicles/${vehicle._id}/edit`}
                    style={{ width: '100%', background: '#f59e0b', color: '#fff', borderRadius: 14, padding: '14px 0', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none', boxShadow: '0 4px 16px rgba(245,158,11,0.3)', transition: 'background 0.15s', boxSizing: 'border-box' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                    onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}
                  >
                    ✏️ Edit This Listing
                  </Link>
                ) : (
                  <button
                    onClick={handleChat}
                    disabled={chatLoading}
                    style={{ width: '100%', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 14, padding: '14px 0', fontSize: 15, fontWeight: 700, cursor: chatLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 16px rgba(245,158,11,0.35)', transition: 'background 0.15s', opacity: chatLoading ? 0.7 : 1 }}
                    onMouseEnter={e => { if (!chatLoading) e.currentTarget.style.background = '#d97706'; }}
                    onMouseLeave={e => { if (!chatLoading) e.currentTarget.style.background = '#f59e0b'; }}
                  >
                    {chatLoading
                      ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg>
                      : <><MessageCircle size={18} /> Chat with Seller</>
                    }
                  </button>
                )}

                <button
                  onClick={handleFavorite}
                  style={{ width: '100%', background: favorited ? '#fff1f2' : '#f8fafc', color: favorited ? '#dc2626' : '#374151', border: `1.5px solid ${favorited ? '#fecaca' : '#e5e7eb'}`, borderRadius: 14, padding: '13px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.15s' }}
                >
                  <Heart size={17} fill={favorited ? '#dc2626' : 'none'} color={favorited ? '#dc2626' : '#6b7280'} />
                  {favorited ? 'Saved to Favorites' : 'Save to Favorites'}
                </button>

                {vehicle.seller?.phone && !isOwner && (
                  <a
                    href={`tel:${vehicle.seller.phone}`}
                    style={{ width: '100%', background: '#f0fdf4', color: '#16a34a', border: '1.5px solid #bbf7d0', borderRadius: 14, padding: '13px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none', transition: 'all 0.15s', boxSizing: 'border-box' }}
                  >
                    <Phone size={16} /> {vehicle.seller.phone}
                  </a>
                )}
              </div>
            </div>

            {/* Seller card */}
            {vehicle.seller && (
              <div style={{ background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>Listed by</div>
                <Link to={`/sellers/${vehicle.seller._id}`} style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', marginBottom: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
                    {vehicle.seller.avatar
                      ? <img src={vehicle.seller.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : vehicle.seller.name?.[0]?.toUpperCase()
                    }
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{vehicle.seller.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      <MapPin size={11} /> {vehicle.seller.city}
                    </div>
                  </div>
                </Link>
                <div style={{ paddingTop: 14, borderTop: '1px solid #f1f5f9', fontSize: 12, color: '#94a3b8' }}>
                  Member since {formatDate(vehicle.seller.createdAt)}
                </div>
              </div>
            )}

            {/* Safety tip */}
            <div style={{ background: '#fffbeb', borderRadius: 16, padding: '14px 16px', border: '1px solid #fde68a' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#92400e', marginBottom: 4 }}>Safety Tips</div>
              <ul style={{ fontSize: 12, color: '#78350f', lineHeight: 1.7, paddingLeft: 16, margin: 0 }}>
                <li>Meet the seller in a safe, public place</li>
                <li>Inspect the vehicle before payment</li>
                <li>Verify all documents are original</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ── More from this seller ── */}
      {sellerMore.length > 0 && (
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px 8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a' }}>More from {vehicle.seller?.name?.split(' ')[0]}</h2>
            <Link to={`/sellers/${vehicle.seller?._id}`} style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b', textDecoration: 'none' }}>
              View all →
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {sellerMore.map((v, i) => (
              <motion.div key={v._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <MiniCard v={v} />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ── Related listings ── */}
      {related.length > 0 && (
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px 40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a' }}>Similar {vehicle.make} Vehicles</h2>
            <Link to={`/vehicles?make=${vehicle.make}`} style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b', textDecoration: 'none' }}>
              Browse all {vehicle.make} →
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {related.map((v, i) => (
              <motion.div key={v._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <MiniCard v={v} />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.96)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
          >
            <button onClick={() => setLightbox(false)}
              style={{ position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
              <X size={22} />
            </button>
            <button onClick={() => setActiveImg(a => (a - 1 + images.length) % images.length)}
              style={{ position: 'absolute', left: 20, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
              <ChevronLeft size={24} />
            </button>
            <motion.img
              key={activeImg}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.18 }}
              src={images[activeImg]?.url}
              alt=""
              style={{ maxHeight: '88vh', maxWidth: '100%', objectFit: 'contain', borderRadius: 12 }}
            />
            <button onClick={() => setActiveImg(a => (a + 1) % images.length)}
              style={{ position: 'absolute', right: 20, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
              <ChevronRight size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 1023px) {
          .detail-grid { grid-template-columns: 1fr !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

const badgeStyle = {
  fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20,
  textTransform: 'capitalize', backdropFilter: 'blur(8px)',
};

function navBtn(side) {
  return {
    position: 'absolute', [side]: 14, top: '50%', transform: 'translateY(-50%)',
    width: 40, height: 40, borderRadius: '50%',
    background: 'rgba(255,255,255,0.92)', border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)', color: '#0f172a', transition: 'background 0.15s',
  };
}

const iconBtn = {
  width: 36, height: 36, borderRadius: '50%',
  background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
  border: '1px solid rgba(255,255,255,0.25)', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: '#fff', transition: 'background 0.15s',
};

function MiniCard({ v }) {
  const ph = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400&q=70';
  return (
    <Link to={`/vehicles/${v._id}`} style={{ display: 'block', textDecoration: 'none', borderRadius: 14, overflow: 'hidden', background: '#fff', border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', transition: 'all 0.18s' }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ height: 140, overflow: 'hidden', background: '#f1f5f9' }}>
        <img src={v.images?.[0]?.url || ph} alt={v.title} onError={e => e.currentTarget.src = ph}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.3s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        />
      </div>
      <div style={{ padding: '12px 14px' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 3 }}>{v.make} {v.model}</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 6 }}>{v.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif' }}>
            {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(v.price)}
          </span>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>{v.city}</span>
        </div>
      </div>
    </Link>
  );
}
