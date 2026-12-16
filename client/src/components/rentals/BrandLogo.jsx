import { CarFront } from 'lucide-react';

const normalize = (brand) => String(brand || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export default function BrandLogo({ brand, size = 16, className = '' }) {
  const b = normalize(brand);
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true,
    className: `shrink-0 object-contain ${className}`,
  };

  switch (b) {
    case 'toyota':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="12" rx="10.5" ry="6.5" stroke="#111827" strokeWidth="1.6" />
          <ellipse cx="12" cy="12" rx="3.4" ry="5.8" stroke="#111827" strokeWidth="1.6" />
          <ellipse cx="12" cy="12" rx="9.2" ry="2.3" stroke="#111827" strokeWidth="1.6" />
        </svg>
      );
    case 'honda':
      return (
        <svg {...common}>
          <rect x="2.8" y="3.6" width="18.4" height="16.8" rx="4" fill="none" stroke="#1f2937" strokeWidth="1.7" />
          <path d="M8.2 7v10M15.8 7v10M8.2 12h7.6" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'suzuki':
      return (
        <svg {...common}>
          <path
            d="M18.5 5.2H5.5V12h13v6.8h-13"
            fill="none"
            stroke="#dc143c"
            strokeWidth="3.4"
            strokeLinejoin="miter"
            strokeLinecap="butt"
          />
          <path d="M18.5 3.5v3.4L22.3 5.2z" fill="#dc143c" />
          <path d="M5.5 17.1v3.4L1.7 18.8z" fill="#dc143c" />
        </svg>
      );
    case 'kia':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="12" rx="10.5" ry="5.5" stroke="#05141F" strokeWidth="1.5" />
          <path d="M6 14.5V9.5h1.8v1.9l2.2-1.9h2.2l-2.6 2.3 2.8 2.7h-2.3l-2.3-2.2v2.2H6zm7 0V9.5h1.7v5H13zm2.8 0 2.1-5h1.8l2.1 5h-1.8l-.3-.9h-1.8l-.3.9h-1.8zm2.6-2.2h.8l-.4-1.3-.4 1.3z" fill="#05141F" />
        </svg>
      );
    case 'nissan':
      return (
        <svg {...common}>
          <rect x="3" y="9.5" width="18" height="5" rx="2.5" fill="#C3002F" />
          <ellipse cx="12" cy="12" rx="9.5" ry="5.5" stroke="#111827" strokeWidth="1.4" />
          <path d="M6.2 10.2h11.6" stroke="#C3002F" strokeWidth="2" />
        </svg>
      );
    case 'mitsubishi':
      return (
        <svg {...common}>
          <path d="M12 3l3.2 5.2L12 13.4 8.8 8.2 12 3zM8.8 13.4l3.2 5.2H5.6l3.2-5.2zM15.2 13.4l3.2 5.2h-6.4l3.2-5.2z" fill="#E60012" />
        </svg>
      );
    case 'bmw':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.5" stroke="#111827" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="6.2" stroke="#111827" strokeWidth="1.2" />
          <path d="M12 5.8A6.2 6.2 0 0 1 18.2 12H12V5.8zM12 18.2A6.2 6.2 0 0 1 5.8 12H12v6.2z" fill="#0066B1" />
          <path d="M12 5.8A6.2 6.2 0 0 0 5.8 12H12V5.8zM12 18.2A6.2 6.2 0 0 0 18.2 12H12v6.2z" fill="#E5E7EB" />
        </svg>
      );
    case 'chevrolet':
      return (
        <svg {...common}>
          <path d="M3 10.2h5.2V6.4h7.6v3.8H21v3.6h-5.2v3.8H8.2v-3.8H3v-3.6z" fill="#D4A017" stroke="#B7860B" strokeWidth="0.8" />
        </svg>
      );
    case 'ford':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="12" rx="10" ry="5.5" fill="#003399" />
          <ellipse cx="12" cy="12" rx="8.8" ry="4.5" stroke="#E5E7EB" strokeWidth="0.8" />
          <path d="M7 13.5c1-1.8 2.2-2.7 3.8-2.7 1 0 1.6.4 1.6 1 0 .5-.4.8-1 .9l-.6.1c.8.2 1.2.7 1.2 1.3 0 1-1 1.7-2.5 1.7-1.1 0-2-.3-2.5-.8m4.2-1.8 1.8-2.4h1.2l-.8 3.2m1.2-3.2h1.3c.8 0 1.2.3 1.2.9 0 .8-.7 1.3-1.8 1.4h-.5" stroke="#E5E7EB" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'mercedesbenz':
    case 'mercedes':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.5" stroke="#374151" strokeWidth="1.6" />
          <path d="M12 4.5v7.2l6.2 3.6M12 11.7 5.8 15.3" stroke="#374151" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'audi':
      return (
        <svg {...common} viewBox="0 0 28 24">
          <circle cx="7" cy="12" r="5" stroke="#111827" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="5" stroke="#111827" strokeWidth="1.5" />
          <circle cx="17" cy="12" r="5" stroke="#111827" strokeWidth="1.5" />
          <circle cx="22" cy="12" r="5" stroke="#111827" strokeWidth="1.5" />
        </svg>
      );
    case 'hyundai':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="12" rx="10" ry="6" stroke="#002C5F" strokeWidth="1.6" />
          <path d="M8.2 8.5c1.2 1.4 1.8 2.4 1.8 3.5s-.6 2.1-1.8 3.5M15.8 8.5c-1.2 1.4-1.8 2.4-1.8 3.5s.6 2.1 1.8 3.5M10 12h4" stroke="#002C5F" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return <CarFront size={size} className={`shrink-0 text-slate-400 ${className}`} aria-hidden="true" />;
  }
}
