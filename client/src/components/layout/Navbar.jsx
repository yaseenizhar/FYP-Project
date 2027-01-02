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
import { SELLER_NOTIF_EVENT, mergeSellerNotifications } from '../../utils/sellerNotifications';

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

  const isSeller = isAuthenticated && user?.role?.toLowerCase() === 'seller';
  const isBuyer = isAuthenticated && user?.role?.toLowerCase() === 'buyer';

  // Poll unread notification count
  useEffect(() => {
    if (!isAuthenticated) { setUnreadNotifs(0); return; }
    if (isSeller) {
      const fetchSellerNotifs = () => {
        api.get('/rentals/notifications')
          .then((r) => {
            const merged = mergeSellerNotifications(r.data?.notifications || [], user?._id || user?.id);
            setUnreadNotifs(merged.filter((n) => n.unread).length);
          })
          .catch(() => {});
      };
      const onSellerNotifUpdate = (e) => {
        if (typeof e?.detail?.unreadCount === 'number') {
          setUnreadNotifs(Math.max(0, e.detail.unreadCount));
        } else {
          fetchSellerNotifs();
        }
      };
      fetchSellerNotifs();
      window.addEventListener(SELLER_NOTIF_EVENT, onSellerNotifUpdate);
      const t = setInterval(fetchSellerNotifs, 18000);
      return () => {
        window.removeEventListener(SELLER_NOTIF_EVENT, onSellerNotifUpdate);
        clearInterval(t);
      };
    }
    const fetch = () => api.get('/notifications').then(r => setUnreadNotifs(r.data.unreadCount || 0)).catch(() => {});
    fetch();
    const t = setInterval(fetch, 30000);
    return () => clearInterval(t);
  }, [isAuthenticated, isSeller, user?._id, user?.id]);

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

  const DARK_HEADER_ROUTES = ['/', '/rentals', '/vehicles'];
  const pathname = location.pathname.length > 1 ? location.pathname.replace(/\/+$/, '') : location.pathname;
  const isHome = DARK_HEADER_ROUTES.some((route) =>
    route === '/' ? pathname === '/' : pathname === route || pathname.startsWith(`${route}/`)
  );

  return (
    <nav
      className="w-full"
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40,
        background: isSeller || isBuyer ? (isSeller ? '#0d1522' : '#101622') : isHome ? '#090d16' : '#fff',
        borderBottom: isSeller
          ? '1px solid #1e293b'
          : isBuyer
          ? '1px solid #1f293a'
          : isHome
          ? '1px solid #1a2130'
          : scrolled
          ? 'none'
          : '1px solid #f1f5f9',
        boxShadow: scrolled ? (isSeller || isBuyer || isHome ? '0 1px 16px rgba(0,0,0,0.45)' : '0 1px 16px rgba(0,0,0,0.10)') : 'none',
        transition: 'box-shadow 0.25s',
      }}
    >
      {isSeller ? (
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-4 px-4 sm:px-6 lg:px-8 xl:max-w-[1280px]">
          {/* Brand */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap" style={{ textDecoration: 'none' }}>
            <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-[#f59300] shadow-[0_0_16px_rgba(245,147,0,0.35)]">
              <HomeVanIcon />
            </span>
            <span className="relative text-lg font-bold tracking-tight text-white sm:text-[19px]" style={{ fontFamily: 'Sora, sans-serif' }}>
              AutoMarket
              <span className="absolute -right-2 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#f59300]" aria-hidden="true" />
            </span>
          </Link>

          {/* Nav items */}
          <div className="ml-2 hidden shrink-0 items-center gap-3 xl:flex">
            <Link
              to="/vehicles"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#2d3748] bg-[#161e2b] px-3 py-1.5 text-sm font-medium text-[#f1f5f9] transition hover:brightness-125"
            >
              <HomeBrowseCarIcon /> Browse Vehicles <HomeChevron color="#94a3b8" />
            </Link>
            <Link
              to="/rentals"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#2d3748] bg-[#161e2b] px-3 py-1.5 text-sm font-medium text-[#e2e8f0] transition hover:text-white"
            >
              <HomeCalendarCarIcon /> Car Rental
            </Link>
            <Link
              to="/dashboard"
              className="whitespace-nowrap px-1.5 text-sm font-medium text-[#e2e8f0] transition hover:text-white"
            >
              Dashboard
            </Link>
          </div>

          {/* Search */}
          <div ref={searchRef} className="hidden-mobile relative mx-auto min-w-[180px] max-w-[340px] flex-1">
            <form onSubmit={handleSearch}>
              <div
                className="flex items-center gap-2 rounded-lg border bg-[#111927] px-3.5 py-1.5"
                style={{ borderColor: searchFocus ? '#f59300' : '#2a3447', transition: 'border-color 0.15s' }}
              >
                <HomeSearchIcon color="#7c8aa0" />
                <input
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  onFocus={() => setSearchFocus(true)}
                  onBlur={() => setTimeout(() => setSearchFocus(false), 200)}
                  placeholder="Search make, model..."
                  aria-label="Search make, model"
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#7c8aa0]"
                />
                {searchQ && (
                  <button type="button" onClick={() => { setSearchQ(''); setSuggestions([]); }} aria-label="Clear search" className="text-[#7c8aa0] hover:text-white">
                    <X size={13} />
                  </button>
                )}
              </div>
            </form>

            {searchFocus && suggestions.length > 0 && (
              <div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, background: '#0f141d', borderRadius: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.45)', border: '1px solid #262d3d', overflow: 'hidden', zIndex: 100 }}>
                {suggestions.map(v => (
                  <button
                    key={v._id}
                    onMouseDown={() => navigate(`/vehicles/${v._id}`)}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[#182030]"
                  >
                    <span className="h-7 w-9 shrink-0 overflow-hidden rounded-md bg-[#182030]">
                      <img src={v.images?.[0]?.url || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=100'} alt="" className="h-full w-full object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-white">{v.title}</span>
                      <span className="block text-[11px] font-semibold text-[#f59e0b]">{formatPrice(v.price)}</span>
                    </span>
                  </button>
                ))}
                <button
                  onMouseDown={handleSearch}
                  className="flex w-full items-center gap-2 border-t border-[#262d3d] bg-[#0b1018] px-3.5 py-2.5 text-xs font-medium text-[#cbd5e1]"
                >
                  <HomeSearchIcon color="#cbd5e1" /> Search all results for "{searchQ}"
                </button>
              </div>
            )}
          </div>

          {/* Right controls */}
          <div className="hidden-mobile ml-auto flex shrink-0 items-center gap-3.5 text-[#cbd5e1]">
            <Link to="/favorites" aria-label="Wishlist" title="Wishlist" className="transition hover:text-white">
              <HomeHeartIcon />
            </Link>
            <Link to="/chat" aria-label="Messages" title="Messages" className="transition hover:text-white">
              <HomeChatIcon />
            </Link>
            <Link
              to="/notifications"
              aria-label={unreadNotifs > 0 ? `Notifications (${unreadNotifs} unread)` : 'Notifications'}
              title="Notifications"
              className="relative inline-flex items-center justify-center transition hover:text-white"
            >
              <HomeBellIcon />
              {unreadNotifs > 0 && (
                <span
                  aria-label={`${unreadNotifs} unread booking notifications`}
                  className="absolute -right-1.5 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-[1.5px] border-[#0d1522] bg-[#ef4444] px-1 text-[10px] font-bold leading-none text-white shadow-sm"
                >
                  {unreadNotifs > 99 ? '99+' : unreadNotifs}
                </span>
              )}
            </Link>

            {/* Avatar dropdown - initial stays dynamic from user name */}
            <div style={{ position: 'relative', marginLeft: 4 }} className="shrink-0">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                onBlur={() => setTimeout(() => setUserMenuOpen(false), 160)}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap"
                aria-label={user?.name ? `Account menu for ${user.name}` : 'Account menu'}
                title={user?.name}
                style={{ padding: '6px', borderRadius: 12, border: 'none', background: 'transparent', cursor: 'pointer', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
                  {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <HomeChevron color="#94a3b8" />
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
                    <DropItem to="/dashboard" icon={<LayoutDashboard size={14} />} label="Dashboard" />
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

            <Link
              to="/vehicles/new"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[9px] bg-gradient-to-r from-[#f59300] to-[#ea580c] px-4 py-2 text-sm font-semibold text-white shadow-[0_0_16px_rgba(249,115,22,0.35)] transition hover:brightness-110"
            >
              <Plus size={15} className="shrink-0" /> Post Ad
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ display: 'none', padding: 8, borderRadius: 10, border: 'none', background: 'transparent', cursor: 'pointer', color: '#cbd5e1' }}
            className="show-mobile ml-auto"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      ) : isBuyer ? (
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-4 px-4 sm:px-6 lg:px-8 xl:max-w-[1280px]">
          {/* Brand */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap" style={{ textDecoration: 'none' }}>
            <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-[#f59300] shadow-[0_0_16px_rgba(245,147,0,0.35)]">
              <HomeVanIcon />
            </span>
            <span className="text-lg font-bold tracking-tight text-white sm:text-[19px]" style={{ fontFamily: 'Sora, sans-serif' }}>
              AutoMarket
            </span>
          </Link>

          {/* Nav pills */}
          <div className="ml-2 hidden shrink-0 items-center gap-2 xl:flex">
            <Link
              to="/vehicles"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#2f3849] bg-[#1c2330] px-3.5 py-1.5 text-sm font-medium text-[#e5e9f0] transition hover:brightness-125"
            >
              <HomeBrowseCarIcon /> Browse Vehicles <HomeChevron color="#94a3b8" />
            </Link>
            <Link
              to="/rentals"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#2c3545] bg-[#1a202c] px-3.5 py-1.5 text-sm font-medium text-[#dce2ec] transition hover:text-white"
            >
              <HomeCalendarCarIcon /> Car Rental
            </Link>
          </div>

          {/* Search */}
          <div ref={searchRef} className="hidden-mobile relative mx-auto min-w-[200px] max-w-[460px] flex-1">
            <form onSubmit={handleSearch}>
              <div
                className="flex items-center gap-2.5 rounded-full border bg-[#151b26] px-4 py-1.5"
                style={{ borderColor: searchFocus ? '#f59300' : '#283142', transition: 'border-color 0.15s' }}
              >
                <HomeSearchIcon color="#7d8799" />
                <input
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  onFocus={() => setSearchFocus(true)}
                  onBlur={() => setTimeout(() => setSearchFocus(false), 200)}
                  placeholder="Search make, model..."
                  aria-label="Search make, model"
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#7d8799]"
                />
                {searchQ && (
                  <button type="button" onClick={() => { setSearchQ(''); setSuggestions([]); }} aria-label="Clear search" className="text-[#7d8799] hover:text-white">
                    <X size={13} />
                  </button>
                )}
              </div>
            </form>

            {searchFocus && suggestions.length > 0 && (
              <div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, background: '#0f141d', borderRadius: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.45)', border: '1px solid #262d3d', overflow: 'hidden', zIndex: 100 }}>
                {suggestions.map(v => (
                  <button
                    key={v._id}
                    onMouseDown={() => navigate(`/vehicles/${v._id}`)}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[#182030]"
                  >
                    <span className="h-7 w-9 shrink-0 overflow-hidden rounded-md bg-[#182030]">
                      <img src={v.images?.[0]?.url || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=100'} alt="" className="h-full w-full object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-white">{v.title}</span>
                      <span className="block text-[11px] font-semibold text-[#f59e0b]">{formatPrice(v.price)}</span>
                    </span>
                  </button>
                ))}
                <button
                  onMouseDown={handleSearch}
                  className="flex w-full items-center gap-2 border-t border-[#262d3d] bg-[#0b1018] px-3.5 py-2.5 text-xs font-medium text-[#cbd5e1]"
                >
                  <HomeSearchIcon color="#cbd5e1" /> Search all results for "{searchQ}"
                </button>
              </div>
            )}
          </div>

          {/* Right controls */}
          <div className="hidden-mobile ml-auto flex shrink-0 items-center gap-3.5 text-[#cbd5e1]">
            <Link to="/favorites" aria-label="Wishlist" title="Wishlist" className="transition hover:text-white">
              <HomeHeartIcon />
            </Link>
            <Link to="/chat" aria-label="Messages" title="Messages" className="transition hover:text-white">
              <HomeChatIcon />
            </Link>
            <Link to="/notifications" aria-label="Notifications" title="Notifications" className="transition hover:text-white">
              <HomeBellIcon />
            </Link>

            {/* Avatar dropdown - initial stays dynamic from user name */}
            <div style={{ position: 'relative', marginLeft: 4 }} className="shrink-0">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                onBlur={() => setTimeout(() => setUserMenuOpen(false), 160)}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap"
                aria-label={user?.name ? `Account menu for ${user.name}` : 'Account menu'}
                title={user?.name}
                style={{ padding: '6px', borderRadius: 12, border: 'none', background: 'transparent', cursor: 'pointer', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#e67e00', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
                  {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <HomeChevron color="#94a3b8" />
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
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ display: 'none', padding: 8, borderRadius: 10, border: 'none', background: 'transparent', cursor: 'pointer', color: '#cbd5e1' }}
            className="show-mobile ml-auto"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      ) : isHome ? (
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-4 px-4 sm:px-6 lg:px-8 xl:max-w-[1280px]">
          {/* Brand */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap" style={{ textDecoration: 'none' }}>
            <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-[#f59300] shadow-[0_2px_8px_rgba(245,147,0,0.35)]">
              <HomeVanIcon />
            </span>
            <span className="relative text-lg font-bold tracking-tight text-white sm:text-[19px]" style={{ fontFamily: 'Sora, sans-serif' }}>
              AutoMarket
              <span className="absolute -right-2 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#f59300]" aria-hidden="true" />
            </span>
          </Link>

          {/* Nav items */}
          <div className="ml-2 hidden shrink-0 items-center gap-4 xl:flex">
            <Link
              to="/vehicles"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#2a3140] bg-[#151a24] px-3 py-1.5 text-sm font-medium text-[#e5e9f0] transition hover:brightness-125"
            >
              <HomeBrowseCarIcon /> Browse Vehicles <HomeChevron color="#8b93a5" />
            </Link>
            <Link to="/rentals" className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#cbd5e1] transition hover:text-white">
              <HomeCalendarIcon /> Car Rental
            </Link>
            <Link to="/vehicles" className="whitespace-nowrap text-sm font-medium text-[#cbd5e1] transition hover:text-white">
              Deals
            </Link>
            <Link to="/vehicles/new" className="whitespace-nowrap text-sm font-medium text-[#cbd5e1] transition hover:text-white">
              Sell Your Car
            </Link>
          </div>

          {/* Search */}
          <div ref={searchRef} className="hidden-mobile relative mx-auto min-w-[180px] max-w-[330px] flex-1">
            <form onSubmit={handleSearch}>
              <div
                className="flex items-center gap-2 rounded-full border bg-[#141923] px-3.5 py-1.5"
                style={{ borderColor: searchFocus ? '#f59300' : '#262d3d', transition: 'border-color 0.15s' }}
              >
                <HomeSearchIcon />
                <input
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  onFocus={() => setSearchFocus(true)}
                  onBlur={() => setTimeout(() => setSearchFocus(false), 200)}
                  placeholder="Search make, model, type..."
                  aria-label="Search make, model, type"
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#7c879b]"
                />
                {searchQ && (
                  <button type="button" onClick={() => { setSearchQ(''); setSuggestions([]); }} aria-label="Clear search" className="text-[#7c879b] hover:text-white">
                    <X size={13} />
                  </button>
                )}
              </div>
            </form>

            {searchFocus && suggestions.length > 0 && (
              <div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, background: '#0f141d', borderRadius: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.45)', border: '1px solid #262d3d', overflow: 'hidden', zIndex: 100 }}>
                {suggestions.map(v => (
                  <button
                    key={v._id}
                    onMouseDown={() => navigate(`/vehicles/${v._id}`)}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[#182030]"
                  >
                    <span className="h-7 w-9 shrink-0 overflow-hidden rounded-md bg-[#182030]">
                      <img src={v.images?.[0]?.url || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=100'} alt="" className="h-full w-full object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-white">{v.title}</span>
                      <span className="block text-[11px] font-semibold text-[#f59e0b]">{formatPrice(v.price)}</span>
                    </span>
                  </button>
                ))}
                <button
                  onMouseDown={handleSearch}
                  className="flex w-full items-center gap-2 border-t border-[#262d3d] bg-[#0b1018] px-3.5 py-2.5 text-xs font-medium text-[#cbd5e1]"
                >
                  <HomeSearchIcon color="#cbd5e1" /> Search all results for "{searchQ}"
                </button>
              </div>
            )}
          </div>

          {/* Right controls */}
          <div className="hidden-mobile ml-auto flex shrink-0 items-center gap-3.5">
            <Link to="/login" className="whitespace-nowrap text-sm font-medium text-[#e2e8f0] transition hover:text-white">
              Login
            </Link>
            <Link to="/favorites" aria-label="Wishlist" title="Wishlist" className="text-[#cbd5e1] transition hover:text-white">
              <HomeHeartIcon />
            </Link>
            <Link to="/notifications" aria-label="Notifications" title="Notifications" className="text-[#cbd5e1] transition hover:text-white">
              <HomeBellIcon />
            </Link>
            <Link
              to="/register"
              className="whitespace-nowrap rounded-[9px] bg-gradient-to-r from-[#f59300] to-[#ea6c00] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              Register
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ display: 'none', padding: 8, borderRadius: 10, border: 'none', background: 'transparent', cursor: 'pointer', color: '#cbd5e1' }}
            className="show-mobile ml-auto"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      ) : (
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 xl:max-w-[1280px]">

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0, whiteSpace: 'nowrap' }}>
          <div style={{ width: 34, height: 34, background: '#f59e0b', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(245,158,11,0.35)' }}>
            <Car size={24} color="#fff" />
          </div>
          <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 18, color: '#0f172a', letterSpacing: '-0.3px' }}>AutoMarket</span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden xl:flex shrink-0 items-center gap-1">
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
        <div ref={searchRef} className="hidden-mobile relative mx-2 flex-1 basis-[260px] min-w-[260px] max-w-[340px]">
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
        <div className="hidden-mobile flex shrink-0 items-center gap-1">
          {isAuthenticated ? (
            <>
              <div className="hidden xl:flex items-center gap-1">
                <IconBtn to="/favorites" icon={<Heart size={18} />} label="Favorites" />
                <IconBtn to="/chat" icon={<MessageCircle size={18} />} label="Messages" />
                <IconBtnBadge to="/notifications" icon={<Bell size={18} />} label="Notifications" count={unreadNotifs} />
              </div>

              {/* Avatar dropdown */}
              <div style={{ position: 'relative', marginLeft: 4 }} className="shrink-0">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  onBlur={() => setTimeout(() => setUserMenuOpen(false), 160)}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap"
                  aria-label={user?.name ? `Account menu for ${user.name}` : 'Account menu'}
                  title={user?.name}
                  style={{ padding: '6px', borderRadius: 12, border: 'none', background: 'transparent', cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
                    {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.name?.[0]?.toUpperCase()}
                  </div>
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
                <Link to="/vehicles/new" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" style={{ background: '#f59e0b', color: '#fff', fontWeight: 600, fontSize: 13, padding: '8px 10px', borderRadius: 10, textDecoration: 'none', marginLeft: 4, boxShadow: '0 2px 8px rgba(245,158,11,0.3)', transition: 'background 0.15s' }}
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
      )}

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
        }
        @media (max-width: 1279px) {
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
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-sm font-medium transition-colors ${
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
    <Link to={to} aria-label={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 10, color: '#64748b', textDecoration: 'none', transition: 'background 0.15s, color 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#0f172a'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748b'; }}
    >{icon}</Link>
  );
}

function IconBtnBadge({ to, icon, label, count }) {
  return (
    <Link to={to} aria-label={label} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 10, color: '#64748b', textDecoration: 'none', transition: 'background 0.15s, color 0.15s' }}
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

const homeSvg = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

function HomeVanIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" {...homeSvg} stroke="#ffffff">
      <path d="M3.5 15.5v-4.8c0-.6.4-1 1-1h1.8l1.5-2.4c.2-.3.6-.5 1-.5h8.7c.6 0 1 .4 1 1v7.7l1.7.5v1.5" />
      <path d="M3.5 15.5h15.7" />
      <circle cx="7.5" cy="15.8" r="1.7" />
      <circle cx="16.5" cy="15.8" r="1.7" />
      <path d="M10 7.8v3M13.5 7.8v3" />
    </svg>
  );
}

function HomeBrowseCarIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" {...homeSvg}>
      <path d="M3.5 15.5v-2.6c0-.5.3-.9.7-1.1l2.3-.9 2.2-2.6c.4-.5 1-.7 1.5-.7h4.6c.6 0 1.1.2 1.5.7l2.2 2.6 2.3.9c.4.2.7.6.7 1.1v2.6" />
      <path d="M3 15.5h18" />
      <circle cx="7.5" cy="15.5" r="1.6" />
      <circle cx="16.5" cy="15.5" r="1.6" />
    </svg>
  );
}

function HomeCalendarIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" {...homeSvg}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" />
      <path d="M8 14h8M8 17h5" />
    </svg>
  );
}

function HomeSearchIcon({ color = '#7c879b' }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" {...homeSvg} stroke={color} style={{ flexShrink: 0 }}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function HomeHeartIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" {...homeSvg}>
      <path d="M12 20s-7.5-4.6-7.5-9.6C4.5 7.6 6.6 5.5 9.1 5.5c1.2 0 2.3.5 2.9 1.4.6-.9 1.7-1.4 2.9-1.4 2.5 0 4.6 2.1 4.6 4.9C19.5 15.4 12 20 12 20z" />
    </svg>
  );
}

function HomeBellIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" {...homeSvg}>
      <path d="M6 16.5v-5a6 6 0 0 1 12 0v5l1.5 2h-15l1.5-2z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

function HomeChatIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" {...homeSvg}>
      <path d="M4 5.5h16v10.5H9l-5 4V5.5z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </svg>
  );
}

function HomeCalendarCarIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" {...homeSvg}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" />
      <path d="M7 16.5v-1.7l1-1.3h4l1 1.3v1.7M7 16.5h7" />
      <circle cx="9" cy="16.5" r="0.9" />
      <circle cx="13" cy="16.5" r="0.9" />
    </svg>
  );
}

function HomeChevron({ color = 'currentColor', size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...homeSvg} stroke={color}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
