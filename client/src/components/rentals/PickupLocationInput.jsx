import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Loader2, MapPin, X } from 'lucide-react';

const POPULAR_PICKUP_LOCATIONS = [
  { label: 'Jinnah International Airport', sublabel: 'Karachi, Sindh, Pakistan', address: 'Karachi - Jinnah International Airport, Karachi, Pakistan', lat: 24.9065, lng: 67.1608 },
  { label: 'Clifton / DHA', sublabel: 'Karachi, Sindh, Pakistan', address: 'Karachi - Clifton / DHA, Karachi, Pakistan', lat: 24.8138, lng: 67.0300 },
  { label: 'Nazimabad / North Nazimabad', sublabel: 'Karachi, Sindh, Pakistan', address: 'Karachi - Nazimabad / North Nazimabad, Karachi, Pakistan', lat: 24.9372, lng: 67.0423 },
  { label: 'Allama Iqbal International Airport', sublabel: 'Lahore, Punjab, Pakistan', address: 'Lahore - Allama Iqbal International Airport, Lahore, Pakistan', lat: 31.5216, lng: 74.4036 },
  { label: 'Gulberg / DHA', sublabel: 'Lahore, Punjab, Pakistan', address: 'Lahore - Gulberg / DHA, Lahore, Pakistan', lat: 31.5204, lng: 74.3587 },
  { label: 'F-7 / Blue Area', sublabel: 'Islamabad, Capital Territory, Pakistan', address: 'Islamabad - F-7 / Blue Area, Islamabad, Pakistan', lat: 33.7215, lng: 73.0583 },
  { label: 'Saddar', sublabel: 'Rawalpindi, Punjab, Pakistan', address: 'Rawalpindi - Saddar, Rawalpindi, Pakistan', lat: 33.5973, lng: 73.0479 },
];

const PAKISTAN_HINTS = ['pakistan', 'karachi', 'lahore', 'islamabad', 'rawalpindi', 'faisalabad', 'multan', 'peshawar', 'quetta', 'sialkot', 'gujranwala', 'hyderabad', 'sukkur', 'bahawalpur', 'sargodha', 'mardan', 'abbottabad', 'sindh', 'punjab', 'kpk', 'balochistan', 'kashmir', 'gilgit'];

function normalizeText(v) {
  return String(v || '').trim().replace(/\s+/g, ' ');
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
  const country = normalizeText(p.country);
  const sublabel = [city && city.toLowerCase() !== name.toLowerCase() ? city : '', p.state, country].filter(Boolean).join(', ');
  const address = buildAddress(p, [name, city, country].filter(Boolean).join(', '));
  return {
    id: `ph-${p.osm_type || 'x'}-${p.osm_id || `${lat}-${lng}`}-${name}`,
    label: name || address.split(',')[0] || 'Selected location',
    sublabel: sublabel || country || 'Location',
    address,
    lat,
    lng,
    isPakistan: /pakistan/i.test(country) || PAKISTAN_HINTS.some((h) => address.toLowerCase().includes(h)),
  };
}

function mapNominatimResult(item) {
  const lat = Number(item?.lat);
  const lng = Number(item?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const a = item?.address || {};
  const name = normalizeText(a.amenity || a.aeroway || a.road || a.neighbourhood || a.suburb || a.city_district || a.city || a.town || a.village || item?.name || (item?.display_name || '').split(',')[0]);
  const city = normalizeText(a.city || a.town || a.village || a.county || a.state_district);
  const state = normalizeText(a.state);
  const country = normalizeText(a.country);
  const address = normalizeText(item?.display_name) || buildAddress(a, name);
  const sublabel = [city && city.toLowerCase() !== name.toLowerCase() ? city : '', state, country].filter(Boolean).join(', ');
  return {
    id: `nm-${item?.place_id || `${lat}-${lng}`}`,
    label: name || address.split(',')[0] || 'Selected location',
    sublabel: sublabel || country || 'Location',
    address,
    lat,
    lng,
    isPakistan: /pakistan/i.test(country) || PAKISTAN_HINTS.some((h) => address.toLowerCase().includes(h)),
  };
}

function dedupeLocations(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (!item) return false;
    const key = `${item.label.toLowerCase()}|${item.sublabel.toLowerCase()}|${item.lat.toFixed(3)}|${item.lng.toFixed(3)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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
    return 0;
  });
}

async function fetchPhoton(query, signal) {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8&lang=en&lat=30.3753&lon=69.3451`;
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Photon failed');
  const data = await res.json();
  return (data?.features || []).map(mapPhotonFeature).filter(Boolean);
}

async function fetchNominatim(query, signal) {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&addressdetails=1&limit=8&accept-language=en`;
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Nominatim failed');
  const data = await res.json();
  return (Array.isArray(data) ? data : []).map(mapNominatimResult).filter(Boolean);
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
  const searching = open && trimmed.length >= 2;

  const popularFiltered = useMemo(() => {
    if (!showPopular) return [];
    const q = trimmed.toLowerCase();
    if (!q) return POPULAR_PICKUP_LOCATIONS;
    return POPULAR_PICKUP_LOCATIONS.filter((p) =>
      `${p.label} ${p.sublabel} ${p.address}`.toLowerCase().includes(q)
    );
  }, [showPopular, trimmed]);

  useEffect(() => {
    if (!searching) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const reqId = ++requestRef.current;
      setLoading(true);
      setFetchError(false);
      try {
        let results = [];
        try {
          results = await fetchPhoton(trimmed, controller.signal);
        } catch (err) {
          if (err?.name === 'AbortError') throw err;
          results = [];
        }
        if (results.length < 3) {
          try {
            const nom = await fetchNominatim(trimmed, controller.signal);
            results = [...results, ...nom];
          } catch (err) {
            if (err?.name === 'AbortError') throw err;
            if (results.length === 0) throw err;
          }
        }
        if (reqId !== requestRef.current) return;
        setRemoteResults(rankLocations(dedupeLocations(results), trimmed).slice(0, 6));
      } catch (err) {
        if (err?.name === 'AbortError') return;
        if (reqId !== requestRef.current) return;
        setRemoteResults([]);
        setFetchError(true);
      } finally {
        if (reqId === requestRef.current) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, searching]);

  const suggestions = showPopular ? popularFiltered : (searching ? remoteResults : []);
  const visibleSuggestions = suggestions.slice(0, 6);
  const safeActiveIndex = visibleSuggestions.length === 0 ? -1 : Math.min(activeIndex, visibleSuggestions.length - 1);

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

  const showDropdown = open && (showPopular || trimmed.length >= 2);

  return (
    <div ref={rootRef} className="relative w-full">
      <div
        className={`flex min-h-[52px] w-full flex-col justify-center gap-0.5 rounded-lg border bg-white px-3 py-2 transition-colors hover:border-amber-400 focus-within:border-amber-400 ${
          value ? 'border-amber-300' : 'border-slate-200'
        } ${open ? 'border-amber-400 ring-1 ring-amber-400/20' : ''}`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          Pick-up location
        </span>
        <div className="flex w-full items-center gap-1.5">
          <MapPin size={14} className="shrink-0 text-amber-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(0);
              setRemoteResults([]);
              setFetchError(false);
              if (value) onChange(null);
            }}
            onFocus={() => {
              setOpen(true);
              setActiveIndex((i) => (i >= 0 ? i : 0));
            }}
            onBlur={() => {
              // allow click selection to commit first
              setTimeout(() => {
                if (rootRef.current?.contains(document.activeElement)) return;
                if (query.trim() && !value?.address) commitManual();
              }, 120);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Select pick-up location"
            className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-slate-800 outline-none placeholder:text-slate-500"
            aria-label="Pick-up location"
            aria-expanded={showDropdown}
            aria-autocomplete="list"
            autoComplete="off"
            role="combobox"
          />
          {loading && <Loader2 size={14} className="shrink-0 animate-spin text-amber-500" />}
          {query && !loading && (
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
            <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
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

            {!loading && trimmed.length >= 2 && visibleSuggestions.length === 0 && (
              <div className="px-3 py-3 text-[13px] text-slate-500">
                {fetchError ? 'Could not load suggestions. Try again.' : 'No matching locations found.'}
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

          {trimmed.length >= 2 && !loading && visibleSuggestions.length > 0 && (
            <div className="border-t border-slate-100 px-3 py-2 text-[10px] text-slate-400">
              Suggestions powered by OpenStreetMap data
            </div>
          )}
        </div>
      )}
    </div>
  );
}
