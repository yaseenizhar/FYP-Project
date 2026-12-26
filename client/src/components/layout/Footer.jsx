import { Link } from 'react-router-dom';
import { Car, MapPin, Phone, Mail } from 'lucide-react';

const cols = [
  {
    title: 'Browse',
    links: [
      { label: 'All Vehicles', to: '/vehicles' },
      { label: 'Electric Cars', to: '/vehicles?fuelType=electric' },
      { label: 'SUVs', to: '/vehicles?bodyType=suv' },
      { label: 'New Cars', to: '/vehicles?condition=new' },
      { label: 'Used Cars', to: '/vehicles?condition=used' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Register', to: '/register' },
      { label: 'Login', to: '/login' },
      { label: 'Seller Dashboard', to: '/dashboard' },
      { label: 'My Favorites', to: '/favorites' },
      { label: 'Messages', to: '/chat' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help Center', to: '#' },
      { label: 'Contact Us', to: '#' },
      { label: 'Privacy Policy', to: '#' },
      { label: 'Terms of Service', to: '#' },
      { label: 'Cookie Policy', to: '#' },
    ],
  },
];

function AppleIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.37 12.1c-.02-2.16 1.76-3.2 1.84-3.25-1-1.47-2.56-1.67-3.12-1.69-1.33-.14-2.6.78-3.27.78-.68 0-1.72-.76-2.82-.74-1.45.02-2.79.84-3.54 2.14-1.52 2.62-.39 6.48 1.09 8.6.72 1.04 1.58 2.2 2.71 2.16 1.09-.04 1.5-.7 2.81-.7 1.32 0 1.69.7 2.84.68 1.17-.02 1.91-1.05 2.62-2.1.83-1.2 1.17-2.37 1.19-2.43-.03-.01-2.29-.88-2.31-3.46zM14.2 5.74c.6-.73 1-1.74.89-2.74-.86.03-1.9.57-2.52 1.29-.55.64-1.04 1.67-.9 2.66.96.07 1.93-.48 2.53-1.21z" />
    </svg>
  );
}

function PlayStoreIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path fill="#34A853" d="M2.8 2.4c-.2.3-.3.7-.3 1.2v16.8c0 .5.1.9.3 1.2l.1.1 9.4-9.4v-.2L2.9 2.3l-.1.1z" />
      <path fill="#FBBC04" d="M15.4 15.4l-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1.1.6 1.1 1.6 0 2.2l-3.8 2z" />
      <path fill="#EA4335" d="M15.5 15.3l-3.2-3.2L2.8 21.6c.4.4 1 .4 1.7 0l11-6.3z" />
      <path fill="#4285F4" d="M2.8 2.4l9.5 9.5 3.2-3.2-11-6.3c-.7-.4-1.3-.4-1.7 0z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="w-full" style={{ background: '#0f172a', color: '#94a3b8', padding: '20px'}}>
      {/* Main grid */}
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-20 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-6 lg:gap-8 mb-12">

          {/* Brand col */}
          <div>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, background: '#f59e0b', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Car size={18} color="#fff" />
              </div>
              <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 18, color: '#fff' }}>AutoMarket</span>
            </Link>
            <p style={{ fontSize: 13, lineHeight: 1.7, color: '#64748b', maxWidth: 220, marginBottom: 20 }}>
              Pakistan's most trusted marketplace for buying and selling vehicles. Zero middlemen.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
                <MapPin size={13} color="#f59e0b" /> Karachi, Pakistan
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
                <Phone size={13} color="#f59e0b" /> +92 311 001 0081
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
                <Mail size={13} color="#f59e0b" /> hello@automarket.pk
              </span>
            </div>
          </div>

          {/* Link columns */}
          {cols.map((col) => (
            <div key={col.title}>
              <h4 style={{ color: '#fff', fontSize: 13, fontWeight: 600, marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{col.title}</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      style={{ fontSize: 13, color: '#64748b', textDecoration: 'none', transition: 'color 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#f59e0b'}
                      onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                    >{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="sm:col-span-2 lg:col-span-2">
            <h4 className="text-white font-semibold text-base mb-3">Download Our App</h4>
            <div className="overflow-x-auto">
              <div className="flex flex-row items-center gap-3 w-fit shrink-0">
                <a
                  href="#"
                  aria-label="Download on the App Store"
                  className="bg-black border border-gray-400/70 rounded-lg px-3.5 py-2 h-[52px] flex flex-row items-center gap-2.5 hover:border-white transition no-underline whitespace-nowrap shrink-0"
                >
                  <AppleIcon className="w-6 h-6 text-white shrink-0" />
                  <span className="leading-none">
                    <span className="block text-[10px] text-gray-200">Download on the</span>
                    <span className="block text-sm font-semibold text-white mt-1">App Store</span>
                  </span>
                </a>
                <a
                  href="#"
                  aria-label="Get it on Google Play"
                  className="bg-black border border-gray-400/70 rounded-lg px-3.5 py-2 h-[52px] flex flex-row items-center gap-2.5 hover:border-white transition no-underline whitespace-nowrap shrink-0"
                >
                  <PlayStoreIcon className="w-5 h-5 shrink-0" />
                  <span className="leading-none">
                    <span className="block text-[10px] text-gray-200 uppercase tracking-[0.06em]">GET IT ON</span>
                    <span className="block text-sm font-semibold text-white mt-1">Google Play</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Divider + bottom bar */}
        <div style={{ borderTop: '1px solid #1e293b', paddingTop: 24, paddingBottom: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <p style={{ fontSize: 12, color: '#475569' }}>
            © {new Date().getFullYear()} AutoMarket Pakistan. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: 20 }}>
            {['Privacy', 'Terms', 'Cookies'].map(t => (
              <span key={t} style={{ fontSize: 12, color: '#475569', cursor: 'pointer', transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#f59e0b'}
                onMouseLeave={e => e.currentTarget.style.color = '#475569'}
              >{t}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
