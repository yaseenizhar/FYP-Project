import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, MapPin, X } from 'lucide-react';
const mk = (label, sublabel, lat, lng, address, keywords = '') => ({
  id: `local-${label}-${sublabel}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  label,
  sublabel,
  address: address || `${label}, ${sublabel}`,
  lat,
  lng,
  isPakistan: true,
  local: true,
  keywords,
});

const karachiAreas = [
  mk('Buffer Zone (Sector 15-A / 15-B)', 'Karachi, Sindh, Pakistan', 24.9567, 67.0642, 'Buffer Zone, North Nazimabad, Karachi, Pakistan', 'bufferzone sector 15a 15b'),
  ...'ABCDEFGHIJKLMNOPQRST'.split('').map((b, i) => mk(`North Nazimabad Block ${b}`, 'Karachi, Sindh, Pakistan', 24.9372 + i * 0.002, 67.0423 + i * 0.0015, `North Nazimabad Block ${b}, Karachi, Pakistan`, 'north nazimabad')),
  ...[1,2,3,4,5,6,7].map((n) => mk(`Nazimabad No. ${n}`, 'Karachi, Sindh, Pakistan', 24.915 + n * 0.004, 67.032 + n * 0.002, `Nazimabad No. ${n}, Karachi, Pakistan`, 'nazimabad')),
  mk('Gulshan-e-Iqbal', 'Karachi, Sindh, Pakistan', 24.9207, 67.0981, 'Gulshan-e-Iqbal, Karachi, Pakistan', 'gulshan iqbal'),
  mk('Gulistan-e-Johar', 'Karachi, Sindh, Pakistan', 24.9269, 67.1344, 'Gulistan-e-Johar, Karachi, Pakistan', 'johar'),
  ...[1,2,3,4,5,6,7,8,9].map((n) => mk(`Clifton Block ${n}`, 'Karachi, Sindh, Pakistan', 24.8138 + n * 0.003, 67.015 + n * 0.003, `Clifton Block ${n}, Karachi, Pakistan`, 'clifton')),
  ...[1,2,3,4,5,6,7,8].map((n) => mk(`DHA Phase ${n}`, 'Karachi, Sindh, Pakistan', 24.804 + n * 0.008, 67.047 + n * 0.006, `DHA Phase ${n}, Karachi, Pakistan`, 'dha defence')),
  mk('PECHS', 'Karachi, Sindh, Pakistan', 24.8700, 67.0600, 'PECHS, Karachi, Pakistan', 'pechs society jamshed town'),
  mk('Tariq Road', 'Karachi, Sindh, Pakistan', 24.8769, 67.0648, 'Tariq Road, PECHS, Karachi, Pakistan', 'tariq road shopping'),
  mk('Bahadurabad', 'Karachi, Sindh, Pakistan', 24.8825, 67.0694, 'Bahadurabad, Karachi, Pakistan', 'bahadurabad'),
  mk('Saddar', 'Karachi, Sindh, Pakistan', 24.8607, 67.0011, 'Saddar, Karachi, Pakistan', 'saddar downtown'),
  mk('Shahrah-e-Faisal', 'Karachi, Sindh, Pakistan', 24.8820, 67.1170, 'Shahrah-e-Faisal, Karachi, Pakistan', 'shahrah faisal shahra e'),
  mk('Jinnah International Airport', 'Karachi, Sindh, Pakistan', 24.9065, 67.1608, 'Jinnah International Airport, Karachi, Pakistan', 'airport khi karachi'),
  mk('Malir', 'Karachi, Sindh, Pakistan', 24.8937, 67.1981, 'Malir, Karachi, Pakistan', 'malir'),
  mk('Korangi', 'Karachi, Sindh, Pakistan', 24.8387, 67.1210, 'Korangi, Karachi, Pakistan', 'korangi'),
  mk('Federal B Area (FB Area)', 'Karachi, Sindh, Pakistan', 24.9314, 67.0644, 'Federal B Area, Karachi, Pakistan', 'fb area federal b area'),
  mk('Scheme 33', 'Karachi, Sindh, Pakistan', 24.9699, 67.1385, 'Scheme 33, Karachi, Pakistan', 'scheme 33'),
  mk('Bahria Town Karachi', 'Karachi, Sindh, Pakistan', 25.0025, 67.3100, 'Bahria Town, Karachi, Pakistan', 'bahria town karachi'),
];

const lahoreAreas = [
  ...[1,2,3,4,5,6,7,8].map((n) => mk(`DHA Phase ${n}`, 'Lahore, Punjab, Pakistan', 31.4697 + n * 0.01, 74.37 + n * 0.012, `DHA Phase ${n}, Lahore, Pakistan`, 'dha defence lahore')),
  mk('Gulberg', 'Lahore, Punjab, Pakistan', 31.5204, 74.3587, 'Gulberg, Lahore, Pakistan', 'gulberg lahore'),
  mk('Johar Town', 'Lahore, Punjab, Pakistan', 31.4697, 74.2728, 'Johar Town, Lahore, Pakistan', 'johar town'),
  mk('Model Town', 'Lahore, Punjab, Pakistan', 31.4833, 74.3256, 'Model Town, Lahore, Pakistan', 'model town'),
  mk('Bahria Town Lahore', 'Lahore, Punjab, Pakistan', 31.3672, 74.1847, 'Bahria Town, Lahore, Pakistan', 'bahria town lahore'),
  mk('Mall Road', 'Lahore, Punjab, Pakistan', 31.5580, 74.3507, 'Mall Road, Lahore, Pakistan', 'mall road'),
  mk('Allama Iqbal International Airport', 'Lahore, Punjab, Pakistan', 31.5216, 74.4036, 'Allama Iqbal International Airport, Lahore, Pakistan', 'airport lahore lhr'),
  mk('Wapda Town', 'Lahore, Punjab, Pakistan', 31.4310, 74.2660, 'Wapda Town, Lahore, Pakistan', 'wapda town'),
  mk('Lahore Cantt', 'Lahore, Punjab, Pakistan', 31.5200, 74.3890, 'Lahore Cantt, Lahore, Pakistan', 'cantt cantonment lahore'),
];

const islamabadRawalpindiAreas = [
  mk('F-6', 'Islamabad, Capital Territory, Pakistan', 33.7273, 73.0753, 'F-6, Islamabad, Pakistan', 'f6 sector'),
  mk('F-7', 'Islamabad, Capital Territory, Pakistan', 33.7215, 73.0583, 'F-7, Islamabad, Pakistan', 'f7 sector jinnah super'),
  mk('F-8', 'Islamabad, Capital Territory, Pakistan', 33.7119, 73.0393, 'F-8, Islamabad, Pakistan', 'f8 sector'),
  mk('F-10', 'Islamabad, Capital Territory, Pakistan', 33.6917, 73.0134, 'F-10, Islamabad, Pakistan', 'f10 sector'),
  mk('F-11', 'Islamabad, Capital Territory, Pakistan', 33.6840, 72.9887, 'F-11, Islamabad, Pakistan', 'f11 sector'),
  mk('G-6', 'Islamabad, Capital Territory, Pakistan', 33.7130, 73.0830, 'G-6, Islamabad, Pakistan', 'g6 sector'),
  mk('G-8', 'Islamabad, Capital Territory, Pakistan', 33.6973, 73.0518, 'G-8, Islamabad, Pakistan', 'g8 sector'),
  mk('G-9', 'Islamabad, Capital Territory, Pakistan', 33.6887, 73.0348, 'G-9, Islamabad, Pakistan', 'g9 sector karachi company'),
  mk('G-10', 'Islamabad, Capital Territory, Pakistan', 33.6761, 73.0156, 'G-10, Islamabad, Pakistan', 'g10 sector'),
  mk('G-11', 'Islamabad, Capital Territory, Pakistan', 33.6690, 72.9974, 'G-11, Islamabad, Pakistan', 'g11 sector'),
  mk('Blue Area', 'Islamabad, Capital Territory, Pakistan', 33.7182, 73.0714, 'Blue Area, Islamabad, Pakistan', 'blue area business'),
  mk('E-7', 'Islamabad, Capital Territory, Pakistan', 33.7290, 73.0490, 'E-7, Islamabad, Pakistan', 'e7 sector'),
  mk('I-8', 'Islamabad, Capital Territory, Pakistan', 33.6678, 73.0763, 'I-8, Islamabad, Pakistan', 'i8 sector'),
  ...[1,2,3,4,5,6,7,8].map((n) => mk(`Bahria Town Phase ${n}`, 'Rawalpindi, Punjab, Pakistan', 33.524 + n * 0.008, 73.11 + n * 0.006, `Bahria Town Phase ${n}, Rawalpindi, Pakistan`, 'bahria town rawalpindi islamabad')),
  mk('Saddar Rawalpindi', 'Rawalpindi, Punjab, Pakistan', 33.5973, 73.0479, 'Saddar, Rawalpindi, Pakistan', 'saddar rawalpindi pindi'),
  mk('Saddar Rawalpindi', 'Rawalpindi, Punjab, Pakistan', 33.5973, 73.0479, 'Saddar, Rawalpindi, Pakistan', 'saddar rawalpindi pindi'),
  mk('Chaklala', 'Rawalpindi, Punjab, Pakistan', 33.6075, 73.0989, 'Chaklala, Rawalpindi, Pakistan', 'chaklala'),
  mk('Chaklala / Islamabad International Airport', 'Islamabad / Rawalpindi, Pakistan', 33.5490, 72.8258, 'Islamabad International Airport, Islamabad, Pakistan', 'chaklala airport isb islamabad rawalpindi'),
  mk('Islamabad International Airport', 'Islamabad, Capital Territory, Pakistan', 33.5490, 72.8258, 'Islamabad International Airport, Islamabad, Pakistan', 'airport isb islamabad'),
];

const otherCityAreas = [
  mk('Faisalabad', 'Faisalabad, Punjab, Pakistan', 31.4504, 73.1350, 'Faisalabad, Punjab, Pakistan', 'faisalabad lyallpur'),
  mk('D Ground Faisalabad', 'Faisalabad, Punjab, Pakistan', 31.4097, 73.1083, 'D Ground, Faisalabad, Pakistan', 'd ground'),
  mk('Multan', 'Multan, Punjab, Pakistan', 30.1575, 71.5249, 'Multan, Punjab, Pakistan', 'multan'),
  mk('Bosan Road Multan', 'Multan, Punjab, Pakistan', 30.2230, 71.4910, 'Bosan Road, Multan, Pakistan', 'bosan road'),
  mk('Peshawar', 'Peshawar, Khyber Pakhtunkhwa, Pakistan', 34.0151, 71.5249, 'Peshawar, Khyber Pakhtunkhwa, Pakistan', 'peshawar'),
  mk('University Road Peshawar', 'Peshawar, Khyber Pakhtunkhwa, Pakistan', 34.0000, 71.5000, 'University Road, Peshawar, Pakistan', 'university road peshawar'),
  mk('Sialkot', 'Sialkot, Punjab, Pakistan', 32.4945, 74.5229, 'Sialkot, Punjab, Pakistan', 'sialkot'),
  mk('Gujranwala', 'Gujranwala, Punjab, Pakistan', 32.1877, 74.1945, 'Gujranwala, Punjab, Pakistan', 'gujranwala'),
  mk('Hyderabad', 'Hyderabad, Sindh, Pakistan', 25.3960, 68.3578, 'Hyderabad, Sindh, Pakistan', 'hyderabad'),
  mk('Quetta', 'Quetta, Balochistan, Pakistan', 30.1798, 66.9750, 'Quetta, Balochistan, Pakistan', 'quetta'),
  mk('Sukkur', 'Sukkur, Sindh, Pakistan', 27.7052, 68.8574, 'Sukkur, Sindh, Pakistan', 'sukkur'),
  mk('Bahawalpur', 'Bahawalpur, Punjab, Pakistan', 29.3544, 71.6911, 'Bahawalpur, Punjab, Pakistan', 'bahawalpur'),
];

const POPULAR_PICKUP_LOCATIONS = [
  mk('Jinnah International Airport', 'Karachi, Sindh, Pakistan', 24.9065, 67.1608, 'Jinnah International Airport, Karachi, Pakistan', 'airport khi'),
  mk('Clifton / DHA', 'Karachi, Sindh, Pakistan', 24.8138, 67.0300, 'Clifton / DHA, Karachi, Pakistan', 'clifton dha'),
  mk('Nazimabad / North Nazimabad', 'Karachi, Sindh, Pakistan', 24.9372, 67.0423, 'Nazimabad / North Nazimabad, Karachi, Pakistan', 'nazimabad'),
  mk('Allama Iqbal International Airport', 'Lahore, Punjab, Pakistan', 31.5216, 74.4036, 'Allama Iqbal International Airport, Lahore, Pakistan', 'airport lahore'),
  mk('Gulberg / DHA', 'Lahore, Punjab, Pakistan', 31.5204, 74.3587, 'Gulberg / DHA, Lahore, Pakistan', 'gulberg dha lahore'),
  mk('F-7 / Blue Area', 'Islamabad, Capital Territory, Pakistan', 33.7215, 73.0583, 'F-7 / Blue Area, Islamabad, Pakistan', 'islamabad blue area'),
  mk('Saddar Rawalpindi', 'Rawalpindi, Punjab, Pakistan', 33.5973, 73.0479, 'Saddar, Rawalpindi, Pakistan', 'saddar pindi'),
];

const EXPLICIT_LOCAL_ALIASES = [
  mk('Buffer Zone', 'Karachi, Sindh, Pakistan', 24.9567, 67.0642, 'Buffer Zone, North Nazimabad, Karachi, Pakistan', 'buffer zone sector 15a 15b karachi'),
  mk('North Nazimabad Block A', 'Karachi, Sindh, Pakistan', 24.9372, 67.0423, 'North Nazimabad Block A, Karachi, Pakistan', 'north nazimabad'),
  mk('North Nazimabad Block T', 'Karachi, Sindh, Pakistan', 24.9752, 67.0708, 'North Nazimabad Block T, Karachi, Pakistan', 'north nazimabad'),
  mk('Nazimabad No. 1', 'Karachi, Sindh, Pakistan', 24.9190, 67.0340, 'Nazimabad No. 1, Karachi, Pakistan', 'nazimabad'),
  mk('Nazimabad No. 7', 'Karachi, Sindh, Pakistan', 24.9430, 67.0460, 'Nazimabad No. 7, Karachi, Pakistan', 'nazimabad'),
  mk('Clifton Block 1', 'Karachi, Sindh, Pakistan', 24.8168, 67.0180, 'Clifton Block 1, Karachi, Pakistan', 'clifton'),
  mk('Clifton Block 9', 'Karachi, Sindh, Pakistan', 24.8408, 67.0420, 'Clifton Block 9, Karachi, Pakistan', 'clifton'),
  mk('DHA Phase 1', 'Karachi, Sindh, Pakistan', 24.8120, 67.0530, 'DHA Phase 1, Karachi, Pakistan', 'dha defence karachi'),
  mk('DHA Phase 8', 'Karachi, Sindh, Pakistan', 24.8680, 67.0950, 'DHA Phase 8, Karachi, Pakistan', 'dha defence karachi'),
  mk('Bahria Town Phase 1', 'Rawalpindi, Punjab, Pakistan', 33.5320, 73.1160, 'Bahria Town Phase 1, Rawalpindi, Pakistan', 'bahria town rawalpindi'),
  mk('Bahria Town Phase 8', 'Rawalpindi, Punjab, Pakistan', 33.5880, 73.1580, 'Bahria Town Phase 8, Rawalpindi, Pakistan', 'bahria town rawalpindi'),
];

const LOCAL_PAKISTAN_LOCATIONS = dedupeLocations([
  ...POPULAR_PICKUP_LOCATIONS,
  ...EXPLICIT_LOCAL_ALIASES,
  ...karachiAreas,
  ...lahoreAreas,
  ...islamabadRawalpindiAreas,
  ...otherCityAreas,
]);

function normalizeText(v) {
  return String(v || '').trim().replace(/\s+/g, ' ');
}

function dedupeLocations(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (!item) return false;
    const key = `${normalizeText(item.label).toLowerCase()}|${normalizeText(item.address).toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function scoreLocalMatch(item, q) {
  const label = item.label.toLowerCase();
  const hay = `${item.label} ${item.sublabel} ${item.address} ${item.keywords || ''}`.toLowerCase();
  if (!hay.includes(q)) return -1;
  let score = 0;
  if (label === q) score += 100;
  else if (label.startsWith(q)) score += 80;
  else if (label.includes(q)) score += 55;
  if (item.sublabel.toLowerCase().startsWith(q)) score += 20;
  if (item.keywords && item.keywords.toLowerCase().includes(q)) score += 10;
  if (item.popular) score += 5;
  return score;
}

function filterLocalLocations(query, limit = 6) {
  const q = normalizeText(query).toLowerCase();
  if (!q) return POPULAR_PICKUP_LOCATIONS.slice(0, limit);
  return LOCAL_PAKISTAN_LOCATIONS
    .map((item) => ({ item, score: scoreLocalMatch(item, q) }))
    .filter((x) => x.score >= 0)
    .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
    .slice(0, limit)
    .map((x) => x.item);
}

function buildAddress(props = {}, fallback = '') {
  const name = normalizeText(props.name);
  const city = normalizeText(props.city || props.town || props.village || props.municipality || props.county);
  const state = normalizeText(props.state || props.region || props.state_district);
  const country = normalizeText(props.country);
  const street = normalizeText([props.street, props.housenumber].filter(Boolean).join(' '));
  const primary = name || street || city;
  const parts = [primary, city !== primary ? city : '', state, country].filter(Boolean);
  const seen = new Set();
  const unique = parts.filter((p) => {
    const k = p.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return unique.join(', ') || normalizeText(fallback);
}

function mapPhotonFeature(feature) {
  const p = feature?.properties || {};
  const g = feature?.geometry?.coordinates || [];
  const lng = Number(g[0]);
  const lat = Number(g[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const name = normalizeText(p.name || p.street || p.locality || p.city || p.district);
  const city = normalizeText(p.city || p.town || p.village || p.county || p.district || p.state);
  const country = normalizeText(p.country || 'Pakistan');
  const sublabel = [city && city.toLowerCase() !== name.toLowerCase() ? city : '', p.state, country].filter(Boolean).join(', ');
  const address = buildAddress(p, [name, city, country].filter(Boolean).join(', '));
  return {
    id: `ph-${p.osm_type || 'x'}-${p.osm_id || `${lat}-${lng}`}-${name}`,
    label: name || address.split(',')[0] || 'Selected location',
    sublabel: sublabel || country || 'Location',
    address,
    lat,
    lng,
    isPakistan: /pakistan/i.test(country),
  };
}

function rankLocations(items, query) {
  const q = normalizeText(query).toLowerCase();
  return [...items].sort((a, b) => {
    const ap = a.isPakistan ? 1 : 0;
    const bp = b.isPakistan ? 1 : 0;
    if (ap !== bp) return bp - ap;
    const as = a.label.toLowerCase().startsWith(q) ? 1 : 0;
    const bs = b.label.toLowerCase().startsWith(q) ? 1 : 0;
    if (as !== bs) return bs - as;
    const al = a.local ? 1 : 0;
    const bl = b.local ? 1 : 0;
    if (al !== bl) return bl - al;
    return 0;
  });
}

async function fetchPhoton(query, signal) {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query + ' Pakistan')}&limit=6&lang=en&lat=30.3753&lon=69.3451`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('Photon failed');
  const data = await res.json();
  return (data?.features || []).map(mapPhotonFeature).filter(Boolean);
}

async function fetchWithTimeout(query, outerSignal, ms = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('timeout')), ms);
  const onAbort = () => controller.abort(outerSignal?.reason);
  if (outerSignal) {
    if (outerSignal.aborted) controller.abort(outerSignal.reason);
    else outerSignal.addEventListener('abort', onAbort, { once: true });
  }
  try {
    return await fetchPhoton(query, controller.signal);
  } finally {
    clearTimeout(timer);
    if (outerSignal) outerSignal.removeEventListener('abort', onAbort);
  }
}

export default function PickupLocationInput({ value, onChange, onOpenMap }) {
  const [query, setQuery] = useState(value?.address || '');
  const [prevAddress, setPrevAddress] = useState(value?.address || '');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [remoteResults, setRemoteResults] = useState([]);
  const [fetchError, setFetchError] = useState(false);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const requestRef = useRef(0);

  const currentAddress = value?.address || '';
  if (prevAddress !== currentAddress) {
    setPrevAddress(currentAddress);
    setQuery(currentAddress);
  }

  useEffect(() => {
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const trimmed = query.trim();
  const showPopular = open && trimmed.length < 2;
  const localMatches = useMemo(() => (open && trimmed.length >= 1 ? filterLocalLocations(trimmed, 6) : []), [open, trimmed]);
  const searching = open && trimmed.length >= 2;

  useEffect(() => {
    if (!searching) return undefined;
    const controller = new AbortController();
    const reqId = ++requestRef.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setFetchError(false);
      try {
        const results = await fetchWithTimeout(trimmed, controller.signal, 2500);
        if (reqId !== requestRef.current || controller.signal.aborted) return;
        setRemoteResults(rankLocations(dedupeLocations(results), trimmed).slice(0, 6));
      } catch (err) {
        if (controller.signal.aborted || err?.name === 'AbortError') return;
        if (reqId !== requestRef.current) return;
        setRemoteResults([]);
        setFetchError(true);
      } finally {
        if (reqId === requestRef.current) setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
      if (reqId === requestRef.current) setLoading(false);
    };
  }, [trimmed, searching]);

  const suggestions = useMemo(() => {
    if (showPopular) return POPULAR_PICKUP_LOCATIONS.slice(0, 7);
    if (!searching) return [];
    return rankLocations(dedupeLocations([...localMatches, ...remoteResults]), trimmed).slice(0, 6);
  }, [showPopular, searching, localMatches, remoteResults, trimmed]);

  const visibleSuggestions = suggestions;
  const safeActiveIndex = visibleSuggestions.length === 0 ? -1 : Math.min(activeIndex, visibleSuggestions.length - 1);
  const showDropdown = open && (showPopular || trimmed.length >= 1);

  const selectSuggestion = (item) => {
    if (!item) return;
    const next = { address: item.address, lat: item.lat, lng: item.lng, label: item.label };
    setQuery(item.address);
    setRemoteResults([]);
    setFetchError(false);
    setLoading(false);
    setOpen(false);
    setActiveIndex(-1);
    onChange(next);
  };

  const clearValue = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setQuery('');
    setRemoteResults([]);
    setFetchError(false);
    setLoading(false);
    setActiveIndex(-1);
    onChange(null);
    inputRef.current?.focus();
    setOpen(true);
  };

  const commitManual = () => {
    const text = normalizeText(query);
    if (!text) return;
    onChange({ address: text, lat: null, lng: null, label: text, manual: true });
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!visibleSuggestions.length) return;
      setActiveIndex((i) => (i + 1) % visibleSuggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!visibleSuggestions.length) return;
      setActiveIndex((i) => (i <= 0 ? visibleSuggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      if (open && safeActiveIndex >= 0 && visibleSuggestions[safeActiveIndex]) {
        e.preventDefault();
        selectSuggestion(visibleSuggestions[safeActiveIndex]);
      } else if (trimmed.length >= 2) {
        e.preventDefault();
        commitManual();
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <div
        className={`flex min-h-[46px] w-full min-w-0 flex-col justify-center gap-0.5 rounded-xl border bg-white px-4 py-2 text-[#1e293b] transition-colors ${
          open ? 'border-[#f59300] ring-2 ring-[#f59300]/25' : 'border-transparent focus-within:border-[#f59300]'
        }`}
      >
        <span className="text-[11px] leading-tight text-[#64748b]">
          Pickup Location
        </span>
        <div className="flex w-full items-center gap-1.5">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#f59300"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0"
            aria-hidden="true"
          >
            <path d="M12 21s-7-5.2-7-11a7 7 0 1 1 14 0c0 5.8-7 11-7 11z" />
            <circle cx="12" cy="10" r="2.6" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              setOpen(true);
              setActiveIndex(0);
              setRemoteResults([]);
              setFetchError(false);
              if (next.trim().length < 2) setLoading(false);
              if (value) onChange(null);
            }}
            onFocus={() => {
              setOpen(true);
              setActiveIndex((i) => (i >= 0 ? i : 0));
            }}
            onBlur={() => {
              setTimeout(() => {
                if (rootRef.current?.contains(document.activeElement)) return;
                if (query.trim() && !value?.address) commitManual();
              }, 120);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Karachi, Lahore..."
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13px] font-medium text-slate-800 shadow-none outline-none ring-0 placeholder:text-slate-500 focus:border-0 focus:outline-none focus:ring-0"
            aria-label="Pick-up location"
            aria-expanded={showDropdown}
            aria-autocomplete="list"
            autoComplete="off"
            role="combobox"
          />
          {loading && visibleSuggestions.length === 0 && <Loader2 size={14} className="shrink-0 animate-spin text-amber-500" />}
          {query && !(loading && visibleSuggestions.length === 0) && (
            <button
              type="button"
              onMouseDown={clearValue}
              className="shrink-0 rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Clear location"
            >
              <X size={13} />
            </button>
          )}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              if (onOpenMap) onOpenMap();
              else {
                setOpen((o) => !o);
                inputRef.current?.focus();
              }
            }}
            className="shrink-0 rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Open location picker"
            title="Open map picker"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {showPopular && (
            <div className="border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Popular pick-up locations in Pakistan
            </div>
          )}

          <div className="max-h-72 overflow-y-auto py-1">
            {loading && trimmed.length >= 2 && visibleSuggestions.length === 0 && (
              <div className="flex items-center gap-2 px-3 py-3 text-[13px] text-slate-500">
                <Loader2 size={14} className="animate-spin text-amber-500" />
                Searching locations...
              </div>
            )}

            {!loading && trimmed.length >= 1 && visibleSuggestions.length === 0 && (
              <div className="px-3 py-3 text-[13px] text-slate-500">
                {fetchError ? 'No exact local match found. Try a nearby area or landmark.' : 'No matching locations found.'}
              </div>
            )}

            {visibleSuggestions.map((item, index) => (
              <button
                key={item.id || `${item.address}-${index}`}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectSuggestion(item);
                }}
                onMouseEnter={() => setActiveIndex(index)}
                className={`flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors ${
                  index === safeActiveIndex ? 'bg-amber-50' : 'hover:bg-slate-50'
                }`}
              >
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${index === safeActiveIndex ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
                  <MapPin size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-slate-800">{item.label}</span>
                  <span className="block truncate text-[11.5px] text-slate-500">{item.sublabel || item.address}</span>
                </span>
              </button>
            ))}
          </div>

          {trimmed.length >= 2 && loading && visibleSuggestions.length > 0 && (
            <div className="border-t border-slate-100 px-3 py-2 text-[10px] text-slate-400">
              Showing local matches. Checking map results...
            </div>
          )}
          {trimmed.length >= 2 && !loading && visibleSuggestions.some((s) => !s.local) && (
            <div className="border-t border-slate-100 px-3 py-2 text-[10px] text-slate-400">
              Suggestions powered by OpenStreetMap data
            </div>
          )}
        </div>
      )}
    </div>
  );
}

