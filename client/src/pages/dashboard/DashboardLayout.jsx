import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Car, CalendarDays, User, MessageCircle, PlusCircle, ChevronRight } from 'lucide-react';
import { useSelector } from 'react-redux';

const navItems = [
  { to: '/dashboard',          icon: LayoutDashboard, label: 'Overview',    end: true },
  { to: '/dashboard/vehicles', icon: Car,              label: 'My Listings'          },
  { to: '/dashboard/rentals',  icon: CalendarDays,     label: 'My Rental Listings'   },
  { to: '/dashboard/profile',  icon: User,             label: 'Profile'              },
  { to: '/chat',               icon: MessageCircle,    label: 'Messages'             },
];

export default function DashboardLayout() {
  const { user } = useSelector((s) => s.auth);

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 60px' }}>
      <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>

        {/* ── Desktop sidebar ── */}
        <aside style={{ width: 240, flexShrink: 0, display: 'none', position: 'sticky', top: 88 }} className="dash-sidebar">
          <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            {/* User info */}
            <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 17, fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
                {user?.avatar
                  ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : user?.name?.[0]?.toUpperCase()
                }
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                <div style={{ fontSize: 11, color: '#64748b', textTransform: 'capitalize', marginTop: 1 }}>{user?.role}</div>
              </div>
            </div>

            {/* Nav links */}
            <nav style={{ padding: '10px 10px' }}>
              {navItems.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  style={({ isActive }) => ({
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 12px', borderRadius: 12, marginBottom: 2,
                    textDecoration: 'none', fontSize: 13, fontWeight: 600,
                    transition: 'all 0.15s',
                    background: isActive ? '#fffbeb' : 'transparent',
                    color: isActive ? '#92400e' : '#475569',
                  })}
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={16} color={isActive ? '#f59e0b' : '#94a3b8'} />
                      <span style={{ flex: 1 }}>{label}</span>
                      {isActive && <ChevronRight size={13} color="#f59e0b" />}
                    </>
                  )}
                </NavLink>
              ))}

              {/* Post new ad CTA */}
              <NavLink
                to="/vehicles/new"
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, marginTop: 8, textDecoration: 'none', fontSize: 13, fontWeight: 700, background: '#f59e0b', color: '#fff', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}
              >
                <PlusCircle size={15} /> Post New Ad
              </NavLink>
            </nav>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main style={{ flex: 1, minWidth: 0, paddingBottom: 72 }} className="dash-main">
          <Outlet />
        </main>
      </div>

      {/* ── Mobile bottom tab bar ── */}
      <div style={{ display: 'none', position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid #f1f5f9', zIndex: 40 }} className="dash-tabbar">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            style={({ isActive }) => ({
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: '10px 0 8px', textDecoration: 'none', fontSize: 10, fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8', transition: 'color 0.15s',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon size={20} color={isActive ? '#f59e0b' : '#94a3b8'} />
                <span style={{ marginTop: 3 }}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .dash-sidebar { display: block !important; }
          .dash-tabbar  { display: none !important; }
          .dash-main    { padding-bottom: 0 !important; }
        }
        @media (max-width: 1023px) {
          .dash-tabbar { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
