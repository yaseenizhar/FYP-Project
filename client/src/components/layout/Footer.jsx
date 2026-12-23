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

export default function Footer() {
  return (
    <footer className="w-full" style={{ background: '#0f172a', color: '#94a3b8', padding: '20px'}}>
      {/* Main grid */}
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-20 pb-12 sm:px-6 lg:px-8">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '40px 32px', marginBottom: 48 }}>

          {/* Brand col */}
          <div style={{ gridColumn: 'span 1' }}>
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
