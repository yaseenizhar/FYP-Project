import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, Car, Shield, ChevronRight } from 'lucide-react';

const navItems = [
  { to: '/admin',          icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/admin/users',    icon: Users,            label: 'Users'              },
  { to: '/admin/vehicles', icon: Car,              label: 'Vehicles'           },
];

export default function AdminLayout() {
  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 60px' }}>
      <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>

        {/* Sidebar */}
        <aside style={{ width: 220, flexShrink: 0, display: 'none', position: 'sticky', top: 88 }} className="admin-sidebar">
          <div style={{ background: '#0f172a', borderRadius: 20, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(245,158,11,0.2)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={16} color="#f59e0b" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Admin Panel</div>
                <div style={{ fontSize: 10, color: '#64748b' }}>Moderation & Analytics</div>
              </div>
            </div>

            {/* Nav */}
            <nav style={{ padding: '10px 10px' }}>
              {navItems.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  style={({ isActive }) => ({
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 12px', borderRadius: 12, marginBottom: 2,
                    textDecoration: 'none', fontSize: 13, fontWeight: 600,
                    transition: 'all 0.15s',
                    background: isActive ? '#f59e0b' : 'transparent',
                    color: isActive ? '#fff' : '#94a3b8',
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={16} />
                      <span style={{ flex: 1 }}>{label}</span>
                      {isActive && <ChevronRight size={13} />}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main */}
        <main style={{ flex: 1, minWidth: 0 }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (min-width: 1024px) { .admin-sidebar { display: block !important; } }
      `}</style>
    </div>
  );
}
