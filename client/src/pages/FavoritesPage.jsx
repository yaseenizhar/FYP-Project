import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/axios';
import VehicleCard from '../components/vehicles/VehicleCard';

function SkeletonCard() {
  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid #f1f5f9' }}>
      <div style={{ height: 200, background: '#f1f5f9', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ padding: 16 }}>
        <div style={{ height: 14, width: '70%', background: '#f1f5f9', borderRadius: 6, marginBottom: 10, animation: 'pulse 1.5s ease-in-out infinite' }} />
        <div style={{ height: 20, width: '40%', background: '#f1f5f9', borderRadius: 6, animation: 'pulse 1.5s ease-in-out infinite' }} />
      </div>
    </div>
  );
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    api.get('/favorites')
      .then(r => setFavorites(r.data.favorites.map(f => f.vehicle).filter(Boolean)))
      .finally(() => setLoading(false));
  }, []);

  const handleFavoriteToggle = (id, isFav) => {
    if (!isFav) setFavorites(prev => prev.filter(v => v._id !== id));
  };

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 60px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-0.4px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Heart size={24} color="#ef4444" fill="#ef4444" />
            My Favorites
          </h1>
          {!loading && (
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              {favorites.length === 0 ? 'No saved vehicles yet' : `${favorites.length} saved vehicle${favorites.length !== 1 ? 's' : ''}`}
            </p>
          )}
        </div>
        {favorites.length > 0 && (
          <Link to="/vehicles"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#f59e0b', textDecoration: 'none' }}
            onMouseEnter={e => e.currentTarget.style.color = '#d97706'}
            onMouseLeave={e => e.currentTarget.style.color = '#f59e0b'}>
            Browse more <ArrowRight size={14} />
          </Link>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : favorites.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', padding: '80px 24px', background: '#fff', borderRadius: 24, border: '1px solid #f1f5f9' }}
        >
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#fff1f2', border: '2px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Heart size={36} color="#f87171" />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>No saved vehicles</h2>
          <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6, maxWidth: 320, margin: '0 auto 28px' }}>
            Browse listings and tap the heart icon to save vehicles you're interested in.
          </p>
          <Link to="/vehicles"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#f59e0b', color: '#fff', fontWeight: 700, fontSize: 14, padding: '12px 24px', borderRadius: 14, textDecoration: 'none', boxShadow: '0 4px 14px rgba(245,158,11,0.35)' }}>
            Browse Vehicles <ArrowRight size={15} />
          </Link>
        </motion.div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {favorites.map((v, i) => (
            <motion.div
              key={v._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <VehicleCard vehicle={{ ...v, isFavorited: true }} onFavoriteToggle={handleFavoriteToggle} />
            </motion.div>
          ))}
        </div>
      )}

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
