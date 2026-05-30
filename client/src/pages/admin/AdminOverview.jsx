import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Car, MessageCircle, TrendingUp, Eye, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../../utils/axios';

function KpiCard({ icon: Icon, label, value, color, bg, delay, loading }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      style={{ background: '#fff', borderRadius: 16, border: '1px solid #f1f5f9', padding: '20px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
    >
      <div style={{ width: 48, height: 48, borderRadius: 14, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500, marginBottom: 2 }}>{label}</div>
        {loading
          ? <div style={{ height: 26, width: 56, borderRadius: 6, background: '#f1f5f9', animation: 'pulse 1.5s ease-in-out infinite' }} />
          : <div style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-0.5px' }}>{(value ?? 0).toLocaleString()}</div>
        }
      </div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0f172a', borderRadius: 10, padding: '8px 14px', fontSize: 12, color: '#fff' }}>
      <div style={{ color: '#94a3b8', marginBottom: 2 }}>{label}</div>
      <div style={{ fontWeight: 700 }}>{payload[0].value} new users</div>
    </div>
  );
};

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data.stats)).finally(() => setLoading(false));
  }, []);

  const chartData = (stats?.recentUsers || []).slice().reverse().map(d => ({
    date: d._id.slice(5),
    users: d.count,
  }));

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif' }}>Platform Overview</h1>
        <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Real-time platform analytics and moderation.</p>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
        <KpiCard icon={Users}         label="Total Users"    value={stats?.totalUsers}    color="#3b82f6" bg="#eff6ff" delay={0}    loading={loading} />
        <KpiCard icon={Car}           label="Total Vehicles" value={stats?.totalVehicles}  color="#16a34a" bg="#f0fdf4" delay={0.05} loading={loading} />
        <KpiCard icon={MessageCircle} label="Total Messages" value={stats?.totalMessages}  color="#8b5cf6" bg="#f5f3ff" delay={0.1}  loading={loading} />
        <KpiCard icon={Activity}      label="Active Listings" value={stats?.activeListings} color="#f59e0b" bg="#fffbeb" delay={0.15} loading={loading} />
      </div>

      {/* Chart */}
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', padding: '24px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp size={16} color="#f59e0b" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>New Users (Last 30 days)</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Daily registration trend</div>
          </div>
        </div>

        {loading ? (
          <div style={{ height: 200, background: '#f8fafc', borderRadius: 12, animation: 'pulse 1.5s ease-in-out infinite' }} />
        ) : chartData.length === 0 ? (
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 13 }}>
            No data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
              <Bar dataKey="users" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
