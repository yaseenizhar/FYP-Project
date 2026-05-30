import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Edit2, Trash2, Eye, Plus, ChevronDown, CheckCircle, Clock, XCircle } from 'lucide-react';
import api from '../../utils/axios';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import { formatPrice, timeAgo } from '../../utils/formatters';
import { toast } from 'sonner';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=200&q=60';

const STATUS_OPTS = [
  { value: '',       label: 'All Status'  },
  { value: 'active', label: 'Active'      },
  { value: 'sold',   label: 'Sold'        },
  { value: 'draft',  label: 'Draft'       },
];

const STATUS_CFG = {
  active: { icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  sold:   { icon: XCircle,     color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  draft:  { icon: Clock,       color: '#64748b', bg: '#f8fafc', border: '#e2e8f0' },
};

export default function MyListings() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/vehicles', { params: filter ? { status: filter } : {} });
      setVehicles(res.data.vehicles || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/vehicles/${deleteModal._id}`);
      toast.success('Listing deleted');
      setDeleteModal(null);
      fetch();
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/vehicles/${id}/status`, { status });
      toast.success(`Marked as ${status}`);
      fetch();
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif' }}>My Listings</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Status filter */}
          <div style={{ position: 'relative' }}>
            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{ appearance: 'none', padding: '8px 32px 8px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', fontSize: 13, fontWeight: 500, color: '#374151', cursor: 'pointer', outline: 'none', fontFamily: 'inherit' }}
            >
              {STATUS_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown size={13} color="#94a3b8" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          </div>
          <button
            onClick={() => navigate('/vehicles/new')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
            onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}
          >
            <Plus size={15} /> Post Ad
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {Array(4).fill(0).map((_, i) => (
            <div key={i} style={{ height: 88, background: '#f8fafc', borderRadius: 16, animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', padding: '64px 24px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🚗</div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>No listings found</p>
          <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>
            {filter ? `No ${filter} listings.` : 'You haven\'t posted any vehicles yet.'}
          </p>
          <Link to="/vehicles/new" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f59e0b', color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: 13, padding: '10px 20px', borderRadius: 12 }}>
            <Plus size={14} /> Post First Listing
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {vehicles.map((v, i) => {
            const s = STATUS_CFG[v.status] || STATUS_CFG.active;
            const StatusIcon = s.icon;
            return (
              <motion.div
                key={v._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{ background: '#fff', borderRadius: 16, border: '1px solid #f1f5f9', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', transition: 'box-shadow 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.07)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'}
              >
                {/* Thumbnail */}
                <Link to={`/vehicles/${v._id}`} style={{ flexShrink: 0 }}>
                  <img
                    src={v.images?.[0]?.url || PLACEHOLDER}
                    alt={v.title}
                    onError={e => e.currentTarget.src = PLACEHOLDER}
                    style={{ width: 80, height: 60, objectFit: 'cover', borderRadius: 12, display: 'block' }}
                  />
                </Link>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <Link to={`/vehicles/${v._id}`} style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 280 }}>
                      {v.title}
                    </Link>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: s.bg, color: s.color, border: `1px solid ${s.border}`, flexShrink: 0 }}>
                      <StatusIcon size={10} /> {v.status}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#f59e0b' }}>{formatPrice(v.price)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#94a3b8' }}>
                      <Eye size={12} /> {v.views} views
                    </span>
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>{timeAgo(v.createdAt)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
                  {v.status !== 'sold' && (
                    <button
                      onClick={() => handleStatusChange(v._id, 'sold')}
                      style={{ fontSize: 11, fontWeight: 600, padding: '5px 12px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', cursor: 'pointer', transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#fef2f2'; }}
                    >Mark Sold</button>
                  )}
                  {v.status === 'active' && (
                    <button
                      onClick={() => handleStatusChange(v._id, 'draft')}
                      style={{ fontSize: 11, fontWeight: 600, padding: '5px 12px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#64748b', cursor: 'pointer', transition: 'all 0.15s' }}
                    >Draft</button>
                  )}
                  {v.status === 'draft' && (
                    <button
                      onClick={() => handleStatusChange(v._id, 'active')}
                      style={{ fontSize: 11, fontWeight: 600, padding: '5px 12px', borderRadius: 8, border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#16a34a', cursor: 'pointer' }}
                    >Publish</button>
                  )}
                  <Link
                    to={`/vehicles/${v._id}/edit`}
                    style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: '#64748b', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#f59e0b'; e.currentTarget.style.color = '#f59e0b'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#64748b'; }}
                    title="Edit"
                  >
                    <Edit2 size={14} />
                  </Link>
                  <button
                    onClick={() => setDeleteModal(v)}
                    style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #fecaca', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#ef4444', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete modal */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Listing">
        <p style={{ fontSize: 14, color: '#475569', marginBottom: 20 }}>
          Are you sure you want to delete <strong>{deleteModal?.title}</strong>? This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="outline" style={{ flex: 1 }} onClick={() => setDeleteModal(null)}>Cancel</Button>
          <Button variant="danger" style={{ flex: 1 }} onClick={handleDelete} loading={deleting}>Delete</Button>
        </div>
      </Modal>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
