import { Search, SlidersHorizontal, X } from 'lucide-react';
import { MAKES, PRICE_MAX, PRICE_MIN, TRANSMISSIONS, VEHICLE_TYPES } from './rentalData';

const checkboxClass =
  'h-4 w-4 rounded border-neutral-300 text-amber-500 accent-amber-500 focus:ring-amber-400';

function toggleValue(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function FilterContent({ filters, onChange, counts, onClear }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-5">
      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
          Search by model / name
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 focus-within:border-amber-400">
          <Search size={14} className="shrink-0 text-neutral-400" />
          <input
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
            placeholder="Corolla, Civic, Yaris..."
            className="w-full bg-transparent text-[13px] text-neutral-800 outline-none placeholder:text-neutral-400"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => set({ search: '' })}
              className="text-neutral-400 hover:text-neutral-700"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <FilterGroup title="Vehicle Type">
        {VEHICLE_TYPES.map((type) => (
          <CheckRow
            key={type}
            checked={filters.types.includes(type)}
            onChange={() => set({ types: toggleValue(filters.types, type) })}
            label={type}
            count={counts[type] || 0}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Make / Brand">
        {MAKES.map((make) => (
          <CheckRow
            key={make}
            checked={filters.makes.includes(make)}
            onChange={() => set({ makes: toggleValue(filters.makes, make) })}
            label={make}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Transmission">
        {TRANSMISSIONS.map((transmission) => (
          <CheckRow
            key={transmission}
            checked={filters.transmission.includes(transmission)}
            onChange={() => set({ transmission: toggleValue(filters.transmission, transmission) })}
            label={transmission}
          />
        ))}
      </FilterGroup>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
            Price range / day
          </span>
          <span className="text-[11px] font-semibold text-amber-700">
            PKR {filters.priceMin.toLocaleString()} – {filters.priceMax.toLocaleString()}
          </span>
        </div>
        <div className="space-y-2">
          <div>
            <div className="mb-1 flex justify-between text-[10px] text-neutral-400">
              <span>Min</span>
              <span>Max</span>
            </div>
            <input
              type="range"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={500}
              value={filters.priceMin}
              onChange={(e) =>
                set({ priceMin: Math.min(Number(e.target.value), filters.priceMax - 500) })
              }
              className="w-full accent-amber-500"
              aria-label="Minimum price"
            />
            <input
              type="range"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={500}
              value={filters.priceMax}
              onChange={(e) =>
                set({ priceMax: Math.max(Number(e.target.value), filters.priceMin + 500) })
              }
              className="mt-1 w-full accent-amber-500"
              aria-label="Maximum price"
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onClear}
        className="w-full rounded-xl border border-neutral-200 bg-white py-2 text-[12.5px] font-semibold text-neutral-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
      >
        Clear All Filters
      </button>
    </div>
  );
}

function FilterGroup({ title, children }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">{title}</div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function CheckRow({ checked, onChange, label, count }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-lg px-1 py-0.5 text-[12.5px] text-neutral-700 hover:text-neutral-900">
      <span className="flex items-center gap-2">
        <input type="checkbox" checked={checked} onChange={onChange} className={checkboxClass} />
        {label}
      </span>
      {typeof count === 'number' && (
        <span className="rounded-full bg-neutral-100 px-1.5 text-[10.5px] font-semibold text-neutral-500">{count}</span>
      )}
    </label>
  );
}

export default function RentalFilters({ filters, onChange, counts, onClear, mobileOpen, onClose }) {
  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-[84px] rounded-2xl border border-neutral-100 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
            <SlidersHorizontal size={15} className="text-amber-500" />
            <span className="text-[13px] font-semibold text-neutral-900">Filters</span>
          </div>
          <FilterContent filters={filters} onChange={onChange} counts={counts} onClear={onClear} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-neutral-900/50" onClick={onClose} />
          <div className="absolute inset-y-0 left-0 w-[86%] max-w-[320px] overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-neutral-100 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={15} className="text-amber-500" />
                <span className="text-[13px] font-semibold text-neutral-900">Filters</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100"
                aria-label="Close filters"
              >
                <X size={17} />
              </button>
            </div>
            <FilterContent filters={filters} onChange={onChange} counts={counts} onClear={onClear} />
          </div>
        </div>
      )}
    </>
  );
}
