import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { Outlet } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 50,
        width: 44, height: 44, borderRadius: '50%',
        background: '#f59e0b', color: '#fff', border: 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(245,158,11,0.4)',
        cursor: 'pointer', transition: 'all 0.2s',
        animation: 'fadeInUp 0.2s ease-out',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = '#d97706'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = '#f59e0b'; e.currentTarget.style.transform = 'translateY(0)'; }}
      aria-label="Back to top"
    >
      <ArrowUp size={18} />
      <style>{`@keyframes fadeInUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </button>
  );
}

export default function MainLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1 w-full" style={{ paddingTop: 64 }}>
        <Outlet />
      </main>
      <div className={pathname === '/rentals' ? 'mt-0' : ''}>
        <Footer />
      </div>
      <BackToTopButton />
    </div>
  );
}
