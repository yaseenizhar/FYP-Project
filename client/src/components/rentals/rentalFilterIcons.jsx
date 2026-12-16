const svgProps = {
  viewBox: '0 0 24 24',
  className: 'h-7 w-7',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const TYPE_ICONS = {
  Sedan: (
    <svg {...svgProps}>
      <path d="M3 15.5v-2.6c0-.5.3-.9.7-1.1l2.3-.9 2.2-2.6c.4-.5 1-.7 1.5-.7h4.6c.6 0 1.1.2 1.5.7l2.2 2.6 2.3.9c.4.2.7.6.7 1.1v2.6" />
      <path d="M2.5 15.5h19" />
      <circle cx="7.5" cy="15.5" r="1.7" />
      <circle cx="16.5" cy="15.5" r="1.7" />
    </svg>
  ),
  SUV: (
    <svg {...svgProps}>
      <path d="M2.5 15.5v-3c0-.5.3-.9.7-1.1l2-.8 1.6-3.1c.3-.6.9-1 1.6-1h5.2c.7 0 1.3.4 1.6 1l1.6 3.1 2 .8c.4.2.7.6.7 1.1v3" />
      <path d="M2 15.5h20" />
      <circle cx="7" cy="15.5" r="1.8" />
      <circle cx="17" cy="15.5" r="1.8" />
    </svg>
  ),
  Hatchback: (
    <svg {...svgProps}>
      <path d="M4 15v-2.4c0-.4.2-.8.6-1l1.4-.6 2.4-3.2c.4-.5.9-.8 1.5-.8h3.8c.6 0 1.2.3 1.5.8l2.7 3.2h1.5c.4 0 .6.3.6.7V15" />
      <path d="M3 15h18" />
      <circle cx="8" cy="15" r="1.6" />
      <circle cx="16" cy="15" r="1.6" />
    </svg>
  ),
  Luxury: (
    <svg {...svgProps}>
      <path d="M2 15v-1.6c0-.4.3-.8.7-.9l3.2-1.1 2.9-2.5c.5-.5 1.2-.7 1.9-.7h2.6c.7 0 1.4.2 1.9.7l2.9 2.5 3.2 1.1c.4.1.7.5.7.9V15" />
      <path d="M1.5 15h21" />
      <circle cx="7" cy="15" r="1.6" />
      <circle cx="17" cy="15" r="1.6" />
      <path d="M9.3 6.6l1.2-1.9 1.5 1.1 1.5-1.1 1.2 1.9z" />
    </svg>
  ),
  'Van / Hiace': (
    <svg {...svgProps}>
      <path d="M2.5 15.5v-6c0-.6.4-1 1-1h2l1.4-2.3c.2-.4.6-.7 1.1-.7h8.9c.6 0 1 .4 1 1v6.5l1.6.5v2" />
      <path d="M2 15.5h20" />
      <circle cx="7" cy="15.5" r="1.8" />
      <circle cx="17" cy="15.5" r="1.8" />
    </svg>
  ),
};

export function TransmissionIcon({ type }) {
  if (type === 'Automatic') {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 15.5 12 8l3 7.5M10 13.5h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M7 18V7M12 18V7M17 18V7M7 12.5h10" />
      <circle cx="7" cy="5.5" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="12" cy="5.5" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="17" cy="5.5" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="12" cy="19" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function VehicleTypeIcon({ type }) {
  return TYPE_ICONS[type] || null;
}

