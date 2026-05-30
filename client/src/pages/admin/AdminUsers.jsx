import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ShieldOff, Shield, UserCheck } from 'lucide-react';
import api from '../../utils/axios';
import { formatDate } from '../../utils/formatters';
import { toast } from 'sonner';
import useDebounce from '../../hooks/useDebounce';

const ROLE_CFG = {
  seller: { color: '#2563eb', bg: '#eff6ff' },
  buyer:  { color: '#7c3aed', bg: '#f5f3ff' },
  admin:  { color: '#fff',    bg: '#0f172a' },
};

export default function AdminUsers() {
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const dSearch = useDebounce(search, 350);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', { params: dSearch ? { search: dSearch } : {} });
      setUsers(res.data.users || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [dSearch]);

  const toggleBan = async (id, isBanned) => {
    try {
      await api.patch(`/admin/users/${id}/ban`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isBanned: !u.isBanned } : u));
      toast.success(isBanned ? 'User unbanned' : 'User banned');
    } catch { toast.error('Failed to update user'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif' }}>Users</h1>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{users.length} registered users</p>
        </div>
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            style={{ paddingLeft: 36, paddingRight: 14, paddingTop: 9, paddingBottom: 9, borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', fontSize: 13, width: 260, outline: 'none', fontFamily: 'inherit' }}
          />
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        {/* Table header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 1fr', gap: 12, padding: '12px 20px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
          {['Name', 'Email', 'Role', 'Joined', 'Status', 'Action'].map(h => (
            <div key={h} style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</div>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: 20 }}>
            {Array(5).fill(0).map((_, i) => (
              <div key={i} style={{ height: 48, background: '#f8fafc', borderRadius: 10, marginBottom: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>No users found.</div>
        ) : (
          users.map((u, i) => {
            const role = ROLE_CFG[u.role] || ROLE_CFG.buyer;
            return (
              <motion.div
                key={u._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 1fr', gap: 12, padding: '14px 20px', borderBottom: '1px solid #f8fafc', alignItems: 'center', transition: 'background 0.12s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
                    {u.avatar ? <img src={u.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : u.name?.[0]}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</span>
                </div>
                <span style={{ fontSize: 13, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 20, background: role.bg, color: role.color, textTransform: 'capitalize', width: 'fit-content' }}>
                  {u.role}
                </span>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{formatDate(u.createdAt)}</span>
                <span>
                  {u.isBanned
                    ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: '#fef2f2', color: '#dc2626' }}><ShieldOff size={10} /> Banned</span>
                    : <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: '#f0fdf4', color: '#16a34a' }}><UserCheck size={10} /> Active</span>
                  }
                </span>
                <div>
                  {u.role !== 'admin' && (
                    <button
                      onClick={() => toggleBan(u._id, u.isBanned)}
                      style={{ fontSize: 11, fontWeight: 600, padding: '5px 12px', borderRadius: 8, border: `1px solid ${u.isBanned ? '#bbf7d0' : '#fecaca'}`, background: u.isBanned ? '#f0fdf4' : '#fef2f2', color: u.isBanned ? '#16a34a' : '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.15s' }}
                    >
                      {u.isBanned ? <><Shield size={11} /> Unban</> : <><ShieldOff size={11} /> Ban</>}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
