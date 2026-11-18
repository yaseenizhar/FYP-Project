import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin, Navigation, X } from 'lucide-react';
import { LOCATION_PRESETS } from './rentalData';

const DEFAULT_CENTER = [31.5204, 74.3587];
const DEFAULT_ZOOM = 12;

const pinIcon = L.divIcon({
  className: 'rental-map-pin',
  html: `
    <div style="position:relative;width:34px;height:42px;filter:drop-shadow(0 4px 8px rgba(217,119,6,0.35));">
      <svg viewBox="0 0 24 24" width="34" height="42" fill="#f59e0b" stroke="#b45309" stroke-width="1.2">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      </svg>
      <div style="position:absolute;top:8px;left:50%;transform:translateX(-50%);width:10px;height:10px;border-radius:50%;background:#fff;"></div>
    </div>`,
  iconSize: [34, 42],
  iconAnchor: [17, 40],
});

function MapClickCatcher({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapSync({ center }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom(), { duration: 0.6 });
  }, [center, map]);
  return null;
}

export default function LocationPickerModal({
  onClose,
  onSubmit,
  initialLocation,
  warning = false,
}) {
  const [query, setQuery] = useState(initialLocation?.address || '');
  const [address, setAddress] = useState(initialLocation?.address || '');
  const [position, setPosition] = useState(
    initialLocation ? [initialLocation.lat, initialLocation.lng] : DEFAULT_CENTER
  );
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LOCATION_PRESETS.slice(0, 5);
    return LOCATION_PRESETS.filter((p) =>
      `${p.label} ${p.address}`.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const handleMapPick = (lat, lng) => {
    setPosition([lat, lng]);
    setAddress(`Pinned location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    setQuery(`Pinned location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
  };

  const choosePreset = (preset) => {
    setQuery(preset.address);
    setAddress(preset.address);
    setPosition([preset.lat, preset.lng]);
    setShowSuggestions(false);
  };

  const handleSubmit = () => {
    const finalAddress = (address || query).trim();
    if (!finalAddress) return;
    onSubmit({ address: finalAddress, lat: position[0], lng: position[1] });
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-neutral-900/55 px-4 py-6 backdrop-blur-[2px]">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-y-auto rounded-3xl bg-white shadow-[0_24px_80px_rgba(15,23,42,0.35)]">
        <div className="flex items-start justify-between border-b border-neutral-100 px-5 py-4">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <MapPin size={17} />
            </span>
            <div>
              <h3 className="text-[15px] font-semibold text-neutral-900">Select your location</h3>
              <p className="mt-0.5 text-[12px] text-neutral-500">Please select on the map or enter address.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
            aria-label="Close location picker"
          >
            <X size={18} />
          </button>
        </div>

        {warning && (
          <div className="mx-5 mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] font-medium leading-relaxed text-amber-800">
            Location is required! Please select your city or drop-off address first to proceed with booking.
          </div>
        )}

        <div className="px-5 pt-4">
          <div className="relative">
            <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 focus-within:border-amber-400 focus-within:bg-white">
              <LocateFixed size={15} className="shrink-0 text-amber-500" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setAddress(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    setShowSuggestions(false);
                  }
                }}
                placeholder="Search area, street or city (e.g. DHA Lahore)"
                className="w-full bg-transparent text-[13px] text-neutral-800 outline-none placeholder:text-neutral-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setAddress('');
                    setShowSuggestions(true);
                  }}
                  className="shrink-0 text-neutral-400 hover:text-neutral-700"
                  aria-label="Clear address"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 overflow-hidden rounded-xl border border-neutral-100 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.16)]">
                {suggestions.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => choosePreset(preset)}
                    className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-amber-50"
                  >
                    <MapPin size={14} className="mt-0.5 shrink-0 text-amber-500" />
                    <span>
                      <span className="block text-[12.5px] font-medium text-neutral-800">{preset.label}</span>
                      <span className="block text-[11px] text-neutral-400">{preset.address}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mx-5 mt-4 overflow-hidden rounded-2xl border border-neutral-200">
          <div className="relative z-0 h-[240px] w-full">
            <MapContainer
              center={DEFAULT_CENTER}
              zoom={DEFAULT_ZOOM}
              scrollWheelZoom
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapClickCatcher onPick={handleMapPick} />
              <MapSync center={position} />
              <Marker
                position={position}
                icon={pinIcon}
                draggable
                eventHandlers={{
                  dragend: (e) => {
                    const { lat, lng } = e.target.getLatLng();
                    handleMapPick(lat, lng);
                  },
                }}
              />
            </MapContainer>
          </div>
          <div className="flex items-center gap-1.5 border-t border-neutral-100 bg-neutral-50 px-3 py-2 text-[11px] text-neutral-500">
            <Navigation size={11} className="text-amber-500" />
            Tap anywhere on the map or drag the pin to set your exact spot.
          </div>
        </div>

        <div className="px-5 py-4">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!(address || query).trim()}
            className="w-full rounded-xl bg-amber-500 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(245,158,11,0.35)] transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
