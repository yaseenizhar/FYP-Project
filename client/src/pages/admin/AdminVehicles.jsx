import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, ExternalLink, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../utils/axios';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import { formatPrice, formatDate } from '../../utils/formatters';
import { toast } from 'sonner';
import useDebounce from '../../hooks/useDebounce';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=80';
const STATUS_CFG = {
  active: { color: '#16a34a', bg: '#f0fdf4' },
  sold:   { color: '#dc2626', bg: '#fef2f2' },
  draft:  { color: '#64748b', bg: '#f8fafc' },
};

export default function AdminVehicles() {
  const [vehicles, setVehicles]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting]   = useState(false);
  const [search, setSearch]       = useState('');
  const dSearch = useDebounce(search, 350);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const params = dSearch ? { search: dSearch, status: undefined } : {};
      const res = await api.get('/admin/vehicles', { params });
      setVehicles(res.data.vehicles || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchVehicles(); }, [dSearch]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/admin/vehicles/${deleteModal._id}`);
      setVehicles(prev => prev.filter(v => v._id !== deleteModal._id));
      toast.success('Listing removed');
      setDeleteModal(null);
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif' }}>All Vehicles</h1>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{vehicles.length} listings on platform</p>
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search listings..."
            style={{ paddingLeft: 36, paddingRight: 14, paddingTop: 9, paddingBottom: 9, borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', fontSize: 13, width: 240, outline: 'none', fontFamily: 'inherit' }}
          />
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.5fr 1.2fr 1fr 1fr 80px', gap: 12, padding: '12px 20px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
          {['Vehicle', 'Seller', 'Price', 'Status', 'Posted', ''].map(h => (
            <div key={h} style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</div>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: 20 }}>
            {Array(5).fill(0).map((_, i) => (
              <div key={i} style={{ height: 56, background: '#f8fafc', borderRadius: 10, marginBottom: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>No listings found.</div>
        ) : (
          vehicles.map((v, i) => {
            const s = STATUS_CFG[v.status] || STATUS_CFG.active;
            return (
              <motion.div
                key={v._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                style={{ display: 'grid', gridTemplateColumns: '3fr 1.5fr 1.2fr 1fr 1fr 80px', gap: 12, padding: '12px 20px', borderBottom: '1px solid #f8fafc', alignItems: 'center', transition: 'background 0.12s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src={v.images?.[0]?.url || PLACEHOLDER}
                    alt=""
                    onError={e => e.currentTarget.src = PLACEHOLDER}
                    style={{ width: 52, height: 38, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
                  />
                  <Link to={`/vehicles/${v._id}`} target="_blank" style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {v.title}
                  </Link>
                </div>
                <span style={{ fontSize: 13, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.seller?.name || '—'}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>{formatPrice(v.price)}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: s.bg, color: s.color, textTransform: 'capitalize', width: 'fit-content' }}>
                  {v.status}
                </span>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{formatDate(v.createdAt)}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to={`/vehicles/${v._id}`} target="_blank"
                    style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: '#64748b', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#f59e0b'; e.currentTarget.style.color = '#f59e0b'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#64748b'; }}
                  ><ExternalLink size={13} /></Link>
                  <button
                    onClick={() => setDeleteModal(v)}
                    style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid #fecaca', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#ef4444', transition: 'all 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                    onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                  ><Trash2 size={13} /></button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Remove Listing">
        <p style={{ fontSize: 14, color: '#475569', marginBottom: 20 }}>
          Remove <strong>{deleteModal?.title}</strong> from the platform? This action is permanent.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="outline" style={{ flex: 1 }} onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger"  style={{ flex: 1 }} onClick={handleDelete} loading={deleting}>Remove</Button>
        </div>
      </Modal>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
