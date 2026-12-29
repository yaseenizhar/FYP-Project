const svgUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;

const monument = `
  <g fill="#0f172a" opacity="0.10">
    <path d="M742 220V138l14-20 14 20v82h-28Z"/>
    <path d="M756 112V94m-7 11 7-11 7 11" stroke="#0f172a" stroke-width="3"/>
    <path d="M820 220v-46l26-36 26 36v46h-52Z"/>
    <path d="M846 132v-24m-8 13 8-13 8 13" stroke="#0f172a" stroke-width="3"/>
    <path d="M604 220v-42h26v-22h16v22h22v-30h14v30h20v-18h14v18h26v42H604Z"/>
    <path d="M630 178l22-26 22 26h-44Z"/>
    <path d="M0 220V188h120v-16h18v16h74v-22h20v22h110V220H0Z"/>
  </g>
`;

const carBody = (x, y, scale = 1) => `
  <g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="220" cy="152" rx="196" ry="13" fill="#0f172a" opacity="0.13"/>
    <path d="M36 124c0-12 9-21 21-21h30l32-34c10-11 24-17 39-17h130c16 0 31 6 42 17l29 34h32c14 0 25 11 25 25v10c0 6-5 11-11 11H47c-6 0-11-5-11-11v-14Z" fill="url(#whiteBody)" stroke="#cbd5e1" stroke-width="2.5"/>
    <path d="M118 69h136c11 0 21 5 28 13l21 26H93l25-39Z" fill="url(#glass)" stroke="#94a3b8" stroke-width="2"/>
    <path d="M190 68v40" stroke="#94a3b8" stroke-width="2.5"/>
    <path d="M36 124h384" stroke="#e2e8f0" stroke-width="2.5"/>
    <path d="M340 103h32c8 0 14 6 14 14v7h-46v-21Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
    <path d="M48 105c8-5 20-7 32-7l-6 12H44l4-5Z" fill="#fed7aa" stroke="#f59e0b" stroke-width="1.5"/>
    <path d="M52 127h36" stroke="#ff9500" stroke-width="4" stroke-linecap="round"/>
    <path d="M378 127h32" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
    <circle cx="122" cy="136" r="24" fill="#1e293b"/>
    <circle cx="122" cy="136" r="12" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
    <circle cx="334" cy="136" r="24" fill="#1e293b"/>
    <circle cx="334" cy="136" r="12" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
    <path d="M158 82h28l-10 26h-28l10-26Z" fill="#ffffff" opacity="0.35"/>
  </g>
`;

const defs = `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#e0f2fe"/>
      <stop offset="38%" stop-color="#f0f9ff"/>
      <stop offset="72%" stop-color="#fff7ed"/>
      <stop offset="100%" stop-color="#ffffff"/>
    </linearGradient>
    <linearGradient id="whiteBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="60%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#bae6fd"/>
      <stop offset="100%" stop-color="#e0f2fe"/>
    </linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#fed7aa"/>
    </linearGradient>
    <linearGradient id="studio" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="100%" stop-color="#fef3c7"/>
    </linearGradient>
  </defs>
`;

export const HERO_BANNER_ART = svgUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 220" fill="none">
    ${defs}
    <rect width="900" height="220" fill="url(#sky)"/>
    <path d="M0 180h900v40H0z" fill="url(#road)" opacity="0.45"/>
    <path d="M0 180h900" stroke="#fed7aa" stroke-width="2"/>
    ${monument}
    ${carBody(430, 44, 1.02)}
  </svg>
`);

export const PRICING_CAR_ART = svgUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" fill="none">
    ${defs}
    ${carBody(-8, 6, 0.78)}
  </svg>
`);

export const COLLAGE_FEATURED = svgUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" fill="none">
    ${defs}
    <rect width="320" height="240" rx="14" fill="url(#studio)"/>
    <path d="M0 182h320v58H0z" fill="#fde68a" opacity="0.45"/>
    <ellipse cx="160" cy="190" rx="126" ry="14" fill="#92400e" opacity="0.12"/>
    <g transform="translate(2 40) scale(0.72)">
      <path d="M40 128c0-11 8-19 19-19h26l29-31c9-10 21-15 35-15h116c14 0 27 5 36 15l26 31h30c12 0 22 10 22 22v10c0 6-5 10-10 10H50c-6 0-10-4-10-10v-13Z" fill="url(#whiteBody)" stroke="#cbd5e1" stroke-width="3"/>
      <path d="M112 75h120c10 0 19 4 25 12l19 23H93l19-35Z" fill="url(#glass)" stroke="#94a3b8" stroke-width="2"/>
      <path d="M176 74v36" stroke="#94a3b8" stroke-width="2"/>
      <path d="M40 128h340" stroke="#e2e8f0" stroke-width="2"/>
      <path d="M48 110c7-4 18-6 28-6l-5 11H45l3-5Z" fill="#fed7aa" stroke="#f59e0b" stroke-width="1.5"/>
      <path d="M50 137h32" stroke="#ff9500" stroke-width="4" stroke-linecap="round"/>
      <circle cx="114" cy="145" r="21" fill="#1e293b"/>
      <circle cx="114" cy="145" r="10" fill="#e2e8f0"/>
      <circle cx="308" cy="145" r="21" fill="#1e293b"/>
      <circle cx="308" cy="145" r="10" fill="#e2e8f0"/>
    </g>
  </svg>
`);

export const COLLAGE_GRILLE = svgUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" fill="none">
    ${defs}
    <rect width="160" height="120" fill="#fef3c7"/>
    <path d="M22 74c0-16 12-28 28-28h60c16 0 28 12 28 28v18H22V74Z" fill="url(#whiteBody)" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M40 44h80l-8-14H48l-8 14Z" fill="url(#glass)" stroke="#94a3b8" stroke-width="1.5"/>
    <rect x="52" y="64" width="56" height="18" rx="5" fill="#334155"/>
    <path d="M60 64v18M72 64v18M84 64v18M96 64v18" stroke="#64748b" stroke-width="1.5"/>
    <path d="M32 82h14M114 82h14" stroke="#fed7aa" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="80" cy="104" rx="60" ry="6" fill="#92400e" opacity="0.12"/>
  </svg>
`);

export const COLLAGE_INTERIOR = svgUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" fill="none">
    ${defs}
    <rect width="160" height="120" fill="#f8fafc"/>
    <path d="M0 28h160v92H0z" fill="#334155"/>
    <path d="M18 40h124c6 0 10 4 10 10v42H8V50c0-6 4-10 10-10Z" fill="#475569"/>
    <path d="M32 44h96l-12 28H44l-12-28Z" fill="#bae6fd" opacity="0.55"/>
    <circle cx="80" cy="76" r="20" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
    <circle cx="80" cy="76" r="7" fill="#475569"/>
    <path d="M60 76h-10M100 76h10M80 56v-8" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
    <rect x="112" y="70" width="34" height="16" rx="3" fill="#0f172a"/>
  </svg>
`);

export const COLLAGE_SIDE_REAR = svgUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" fill="none">
    ${defs}
    <rect width="160" height="120" fill="#fff7ed"/>
    <ellipse cx="82" cy="97" rx="64" ry="7" fill="#92400e" opacity="0.12"/>
    <path d="M16 82c0-8 6-14 14-14h16l20-22c7-8 16-12 26-12h36c10 0 18 4 24 12l12 22h4c5 0 8 4 8 9v6H16v-1Z" fill="url(#whiteBody)" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M66 48h58l14 20H54l12-20Z" fill="url(#glass)" stroke="#94a3b8" stroke-width="1.5"/>
    <path d="M16 82h144" stroke="#e2e8f0" stroke-width="2"/>
    <path d="M146 72h8v12h-8z" fill="#ef4444"/>
    <circle cx="50" cy="90" r="13" fill="#1e293b"/>
    <circle cx="50" cy="90" r="6" fill="#e2e8f0"/>
    <circle cx="122" cy="90" r="13" fill="#1e293b"/>
    <circle cx="122" cy="90" r="6" fill="#e2e8f0"/>
  </svg>
`);

export const COLLAGE_SEDAN = svgUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" fill="none">
    ${defs}
    <rect width="160" height="120" fill="#e0f2fe"/>
    <path d="M0 92h160v28H0z" fill="#f1f5f9"/>
    <ellipse cx="80" cy="98" rx="66" ry="7" fill="#0f172a" opacity="0.12"/>
    <path d="M14 82c0-8 6-14 14-14h16l20-22c7-8 16-12 26-12h36c10 0 18 4 24 12l12 22h4c5 0 8 4 8 9v6H14v-1Z" fill="url(#whiteBody)" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M66 48h58l14 20H54l12-20Z" fill="url(#glass)" stroke="#94a3b8" stroke-width="1.5"/>
    <path d="M14 82h144" stroke="#e2e8f0" stroke-width="2"/>
    <path d="M20 68h12" stroke="#ff9500" stroke-width="3" stroke-linecap="round"/>
    <circle cx="50" cy="90" r="13" fill="#1e293b"/>
    <circle cx="50" cy="90" r="6" fill="#e2e8f0"/>
    <circle cx="122" cy="90" r="13" fill="#1e293b"/>
    <circle cx="122" cy="90" r="6" fill="#e2e8f0"/>
  </svg>
`);

export const COLLAGE_STRIP = [
  COLLAGE_GRILLE,
  COLLAGE_INTERIOR,
  COLLAGE_SIDE_REAR,
  COLLAGE_SEDAN,
];
