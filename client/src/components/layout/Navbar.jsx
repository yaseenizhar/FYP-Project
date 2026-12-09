import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { Car, CarFront, CalendarDays, Menu, X, Bell, Heart, MessageCircle, ChevronDown, LogOut, User, LayoutDashboard, Shield, Plus, Search } from 'lucide-react';
import { logoutUser } from '../../features/auth/authSlice';
import { toast } from 'sonner';
import api from '../../utils/axios';
import useDebounce from '../../hooks/useDebounce';
import { formatPrice } from '../../utils/formatters';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchFocus, setSearchFocus] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const searchRef = useRef(null);
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const debouncedQ = useDebounce(searchQ, 300);
  const location = useLocation();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => { setMobileOpen(false); setUserMenuOpen(false); setSearchQ(''); setSuggestions([]); }, [location.pathname]);

  // Poll unread notification count
  useEffect(() => {
    if (!isAuthenticated) { setUnreadNotifs(0); return; }
    const fetch = () => api.get('/notifications').then(r => setUnreadNotifs(r.data.unreadCount || 0)).catch(() => {});
    fetch();
    const t = setInterval(fetch, 30000);
    return () => clearInterval(t);
  }, [isAuthenticated]);

  useEffect(() => {
    if (debouncedQ.length < 2) { setSuggestions([]); return; }
    api.get('/vehicles', { params: { search: debouncedQ, limit: 5 } })
      .then(r => setSuggestions(r.data.vehicles || []))
      .catch(() => setSuggestions([]));
  }, [debouncedQ]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQ.trim()) return;
    navigate(`/vehicles?search=${encodeURIComponent(searchQ.trim())}`);
    setSearchFocus(false);
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <nav
      className="w-full"
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40,
        background: '#fff',
        borderBottom: scrolled ? 'none' : '1px solid #f1f5f9',
        boxShadow: scrolled ? '0 1px 16px rgba(0,0,0,0.10)' : 'none',
        transition: 'box-shadow 0.25s',
      }}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 34, height: 34, background: '#f59e0b', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(245,158,11,0.35)' }}>
            <Car size={18} color="#fff" />
          </div>
          <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 18, color: '#0f172a', letterSpacing: '-0.3px' }}>AutoMarket</span>
        </Link>

        {/* Desktop nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="hidden-mobile shrink-0 lg:gap-2 xl:gap-3">
          <PillNavLink to="/vehicles" icon={<CarFront size={16} className="shrink-0" />} chevron>Browse Vehicles</PillNavLink>
          <PillNavLink
            to="/rentals"
            icon={
              <span className="relative inline-flex shrink-0 items-center justify-center">
                <CalendarDays size={16} />
                <CarFront size={8} className="absolute -right-1 -bottom-0.5 rounded-full bg-amber-50" />
              </span>
            }
          >
            Car Rental
          </PillNavLink>
          {isAuthenticated && user?.role === 'seller' && <NavLink to="/dashboard">Dashboard</NavLink>}
        </div>

        {/* Search bar */}
        <div ref={searchRef} style={{ position: 'relative', flex: '1 1 180px', maxWidth: 340, minWidth: 140, margin: '0 8px' }} className="hidden-mobile">
          <form onSubmit={handleSearch}>
            <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: `1.5px solid ${searchFocus ? '#f59e0b' : '#e2e8f0'}`, borderRadius: 12, padding: '0 12px', height: 38, transition: 'border-color 0.15s', gap: 8 }}>
              <Search size={15} color="#94a3b8" style={{ flexShrink: 0 }} />
              <input
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                onFocus={() => setSearchFocus(true)}
                onBlur={() => setTimeout(() => setSearchFocus(false), 200)}
                placeholder="Search make, model..."
                style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 13, color: '#0f172a', outline: 'none' }}
              />
              {searchQ && (
                <button type="button" onClick={() => { setSearchQ(''); setSuggestions([]); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', lineHeight: 1 }}>
                  <X size={13} />
                </button>
              )}
            </div>
          </form>

          {/* Autocomplete dropdown */}
          {searchFocus && suggestions.length > 0 && (
            <div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, background: '#fff', borderRadius: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid #f1f5f9', overflow: 'hidden', zIndex: 100 }}>
              {suggestions.map(v => (
                <button
                  key={v._id}
                  onMouseDown={() => navigate(`/vehicles/${v._id}`)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 14px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  <div style={{ width: 36, height: 28, borderRadius: 6, overflow: 'hidden', flexShrink: 0, background: '#f1f5f9' }}>
                    <img src={v.images?.[0]?.url || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=100'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.title}</div>
                    <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 600 }}>{formatPrice(v.price)}</div>
                  </div>
                </button>
              ))}
              <button
                onMouseDown={handleSearch}
                style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 14px', border: 'none', background: '#fafafa', cursor: 'pointer', borderTop: '1px solid #f1f5f9', fontSize: 12, color: '#475569', fontWeight: 500 }}
              >
                <Search size={12} /> Search all results for "{searchQ}"
              </button>
            </div>
          )}
        </div>

        {/* Desktop right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} className="hidden-mobile shrink-0 lg:gap-2">
          {isAuthenticated ? (
            <>
              <IconBtn to="/favorites" icon={<Heart size={18} />} label="Favorites" />
              <IconBtn to="/chat" icon={<MessageCircle size={18} />} label="Messages" />
              <IconBtnBadge to="/notifications" icon={<Bell size={18} />} label="Notifications" count={unreadNotifs} />

              {/* Avatar dropdown */}
              <div style={{ position: 'relative', marginLeft: 4 }} className="shrink-0">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  onBlur={() => setTimeout(() => setUserMenuOpen(false), 160)}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap"
                  style={{ padding: '6px 10px', borderRadius: 12, border: 'none', background: 'transparent', cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
                    {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.name?.[0]?.toUpperCase()}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#334155', maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={13} color="#94a3b8" style={{ transform: userMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0 }} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.12 }}
                      style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 210, background: '#fff', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.13)', border: '1px solid #f1f5f9', overflow: 'hidden', zIndex: 50 }}
                    >
                      <div style={{ padding: '10px 16px 10px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
                      </div>
                      <DropItem to="/dashboard/profile" icon={<User size={14} />} label="Profile" />
                      {user?.role === 'seller' && <DropItem to="/dashboard" icon={<LayoutDashboard size={14} />} label="Dashboard" />}
                      {user?.role === 'admin' && <DropItem to="/admin" icon={<Shield size={14} />} label="Admin Panel" />}
                      <div style={{ borderTop: '1px solid #f1f5f9' }}>
                        <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 16px', fontSize: 13, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                          onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                          <LogOut size={14} /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {user?.role === 'seller' && (
                <Link to="/vehicles/new" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" style={{ background: '#f59e0b', color: '#fff', fontWeight: 600, fontSize: 13, padding: '8px 14px', borderRadius: 10, textDecoration: 'none', marginLeft: 4, boxShadow: '0 2px 8px rgba(245,158,11,0.3)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                  onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}
                >
                  <Plus size={15} className="shrink-0" /> Post Ad
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className="inline-flex shrink-0 items-center whitespace-nowrap" style={{ padding: '8px 14px', borderRadius: 10, fontSize: 13, fontWeight: 500, color: '#475569', textDecoration: 'none', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >Login</Link>
              <Link to="/register" className="inline-flex shrink-0 items-center whitespace-nowrap" style={{ padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600, background: '#f59e0b', color: '#fff', textDecoration: 'none', boxShadow: '0 2px 8px rgba(245,158,11,0.3)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}
              >Register</Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ display: 'none', padding: 8, borderRadius: 10, border: 'none', background: 'transparent', cursor: 'pointer', color: '#334155' }}
          className="show-mobile"
          aria-label="Menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden', borderTop: '1px solid #f1f5f9', background: '#fff' }}
          >
            <div style={{ padding: '12px 16px 16px' }}>
              {isAuthenticated && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: '#f8fafc', borderRadius: 12, marginBottom: 8 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, overflow: 'hidden' }}>
                    {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.name?.[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{user?.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b', textTransform: 'capitalize' }}>{user?.role}</div>
                  </div>
                </div>
              )}
              {[
                { to: '/vehicles', label: 'Browse Vehicles' },
                { to: '/rentals', label: 'Car Rental' },
                ...(isAuthenticated ? [
                  { to: '/favorites', label: 'Favorites' },
                  { to: '/chat', label: 'Messages' },
                  { to: '/notifications', label: 'Notifications' },
                  { to: '/dashboard/profile', label: 'Profile' },
                  ...(user?.role === 'seller' ? [{ to: '/dashboard', label: 'Dashboard' }, { to: '/vehicles/new', label: '+ Post Ad', highlight: true }] : []),
                  ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin Panel' }] : []),
                ] : [
                  { to: '/login', label: 'Login' },
                  { to: '/register', label: 'Register', highlight: true },
                ]),
              ].map(({ to, label, highlight }) => (
                <Link key={to} to={to} style={{
                  display: 'block', padding: '10px 12px', borderRadius: 10, fontSize: 13, fontWeight: 500,
                  textDecoration: 'none', marginBottom: 2,
                  background: highlight ? '#f59e0b' : 'transparent',
                  color: highlight ? '#fff' : '#334155',
                  textAlign: highlight ? 'center' : 'left',
                }}>{label}</Link>
              ))}
              {isAuthenticated && (
                <button onClick={handleLogout} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', borderRadius: 10, fontSize: 13, fontWeight: 500, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', marginTop: 4 }}>
                  Sign Out
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 767px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}

function PillNavLink({ to, icon, children, chevron = false }) {
  const { pathname } = useLocation();
  const active = pathname === to || pathname.startsWith(`${to}/`);

  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? 'border-amber-300 bg-amber-100 text-neutral-900'
          : 'border-amber-200/60 bg-[#FDF2E3] text-neutral-700 hover:bg-amber-100/80'
      }`}
    >
      {icon}
      <span>{children}</span>
      {chevron && <ChevronDown size={14} className="shrink-0 text-neutral-500" />}
    </Link>
  );
}

function NavLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap"
      style={{ padding: '8px 14px', borderRadius: 10, fontSize: 13, fontWeight: 500, color: '#475569', textDecoration: 'none', transition: 'background 0.15s, color 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#0f172a'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#475569'; }}
    >{children}</Link>
  );
}

function IconBtn({ to, icon, label }) {
  return (
    <Link to={to} aria-label={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 10, color: '#64748b', textDecoration: 'none', transition: 'background 0.15s, color 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#0f172a'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748b'; }}
    >{icon}</Link>
  );
}

function IconBtnBadge({ to, icon, label, count }) {
  return (
    <Link to={to} aria-label={label} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 10, color: '#64748b', textDecoration: 'none', transition: 'background 0.15s, color 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#0f172a'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748b'; }}
    >
      {icon}
      {count > 0 && (
        <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, background: '#ef4444', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid #fff' }}>
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  );
}

function DropItem({ to, icon, label }) {
  return (
    <Link to={to} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 16px', fontSize: 13, color: '#334155', textDecoration: 'none', transition: 'background 0.12s' }}
      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >{icon}{label}</Link>
  );
}
