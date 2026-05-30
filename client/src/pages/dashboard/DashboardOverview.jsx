import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Car, Eye, MessageCircle, TrendingUp, Plus, ArrowRight, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/axios';
import { formatPrice, timeAgo } from '../../utils/formatters';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=200&q=60';

function StatCard({ icon: Icon, label, value, color, bg, delay, loading }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      style={{ background: '#fff', borderRadius: 16, border: '1px solid #f1f5f9', padding: '20px 20px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
    >
      <div style={{ width: 48, height: 48, borderRadius: 14, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500, marginBottom: 2 }}>{label}</div>
        {loading
          ? <div style={{ height: 28, width: 60, borderRadius: 8, background: '#f1f5f9', animation: 'pulse 1.5s ease-in-out infinite' }} />
          : <div style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-0.5px' }}>{(value ?? 0).toLocaleString()}</div>
        }
      </div>
    </motion.div>
  );
}

const STATUS_CONFIG = {
  active: { icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4', label: 'Active' },
  sold:   { icon: XCircle,     color: '#dc2626', bg: '#fef2f2', label: 'Sold'   },
  draft:  { icon: Clock,       color: '#64748b', bg: '#f8fafc', label: 'Draft'  },
};

export default function DashboardOverview() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/vehicles?limit=5&sort=-createdAt'),
    ]).then(([statsRes, vehiclesRes]) => {
      setStats(statsRes.data.stats);
      setRecent(vehiclesRes.data.vehicles || []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-0.4px' }}>
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Here's how your listings are performing today.</p>
        </div>
        <button
          onClick={() => navigate('/vehicles/new')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 20px', fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 8px rgba(245,158,11,0.35)' }}
          onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
          onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}
        >
          <Plus size={15} /> Post New Ad
        </button>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard icon={Car}          label="Total Listings" value={stats?.totalListings}  color="#3b82f6" bg="#eff6ff" delay={0}    loading={loading} />
        <StatCard icon={TrendingUp}   label="Active"         value={stats?.activeListings} color="#16a34a" bg="#f0fdf4" delay={0.05} loading={loading} />
        <StatCard icon={Eye}          label="Total Views"    value={stats?.totalViews}      color="#8b5cf6" bg="#f5f3ff" delay={0.1}  loading={loading} />
        <StatCard icon={MessageCircle} label="Inquiries"     value={stats?.totalInquiries}  color="#f59e0b" bg="#fffbeb" delay={0.15} loading={loading} />
      </div>

      {/* Secondary stats + quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
        {[
          { label: 'Sold',   value: stats?.soldListings,  color: '#dc2626', bg: '#fef2f2' },
          { label: 'Drafts', value: stats?.draftListings, color: '#64748b', bg: '#f8fafc' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} style={{ background: bg, borderRadius: 14, padding: '16px 18px', border: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color, fontFamily: 'Sora, sans-serif' }}>{loading ? '—' : (value ?? 0)}</div>
          </div>
        ))}
        <Link
          to="/vehicles/new"
          style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', borderRadius: 14, padding: '16px 18px', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quick Action</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Post New Ad</span>
            <Plus size={18} color="#fff" />
          </div>
        </Link>
      </div>

      {/* Recent listings */}
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Recent Listings</h2>
          <Link to="/dashboard/vehicles" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: '#f59e0b', textDecoration: 'none' }}>
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {loading ? (
          <div style={{ padding: 20 }}>
            {Array(3).fill(0).map((_, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 16, alignItems: 'center' }}>
                <div style={{ width: 64, height: 48, borderRadius: 10, background: '#f1f5f9', animation: 'pulse 1.5s ease-in-out infinite', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: 14, width: '60%', background: '#f1f5f9', borderRadius: 6, marginBottom: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
                  <div style={{ height: 12, width: '35%', background: '#f1f5f9', borderRadius: 6, animation: 'pulse 1.5s ease-in-out infinite' }} />
                </div>
              </div>
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div style={{ padding: '48px 20px', textAlign: 'center' }}>
            <Car size={36} color="#e2e8f0" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: 14, color: '#94a3b8' }}>No listings yet.</p>
            <Link to="/vehicles/new" style={{ display: 'inline-block', marginTop: 12, fontSize: 13, fontWeight: 600, color: '#f59e0b', textDecoration: 'none' }}>
              Post your first vehicle →
            </Link>
          </div>
        ) : (
          <div>
            {recent.map((v, i) => {
              const s = STATUS_CONFIG[v.status] || STATUS_CONFIG.active;
              const StatusIcon = s.icon;
              return (
                <motion.div
                  key={v._id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', borderBottom: i < recent.length - 1 ? '1px solid #f8fafc' : 'none', transition: 'background 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <Link to={`/vehicles/${v._id}`} style={{ display: 'block', flexShrink: 0, textDecoration: 'none' }}>
                    <img
                      src={v.images?.[0]?.url || PLACEHOLDER}
                      alt=""
                      style={{ width: 72, height: 52, objectFit: 'cover', borderRadius: 10, display: 'block' }}
                      onError={e => e.currentTarget.src = PLACEHOLDER}
                    />
                  </Link>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link to={`/vehicles/${v._id}`} style={{ textDecoration: 'none' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>
                        {v.title}
                      </div>
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>{formatPrice(v.price)}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#94a3b8' }}>
                        <Eye size={11} /> {v.views}
                      </span>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>{timeAgo(v.createdAt)}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 20, background: s.bg, color: s.color }}>
                      <StatusIcon size={11} /> {s.label}
                    </span>
                    <Link
                      to={`/vehicles/${v._id}/edit`}
                      style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textDecoration: 'none', padding: '3px 10px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = '#f59e0b'; e.currentTarget.style.color = '#f59e0b'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#64748b'; }}
                    >
                      Edit
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
