import { useState } from 'react';
import { ChevronDown, ChevronUp, Search, SlidersHorizontal, X } from 'lucide-react';
import { COLORS, CONDITIONS, MAKES, PRICE_MAX, PRICE_MIN, RENTAL_STATUSES, TRANSMISSIONS, VEHICLE_TYPES } from './rentalData';
import BrandLogo from './BrandLogo';
import { VehicleTypeIcon, TransmissionIcon } from './rentalFilterIcons';

const checkboxClass =
  'h-4 w-4 rounded border-slate-300 text-amber-500 accent-amber-500 focus:ring-amber-400';

function toggleValue(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function FilterContent({ filters, onChange, counts, onClear }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-5">
      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Search by model / name
        </label>
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 focus-within:border-amber-400">
          <Search size={14} className="shrink-0 text-slate-400" />
          <input
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
            placeholder="Corolla, Civic, Yaris..."
            className="w-full bg-transparent text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => set({ search: '' })}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <FilterGroup title="Vehicle Type">
        <div className="grid grid-cols-2 gap-2">
          {VEHICLE_TYPES.map((type) => {
            const active = filters.types.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => set({ types: toggleValue(filters.types, type) })}
                aria-pressed={active}
                aria-label={`Filter by ${type}`}
                title={type}
                className={`relative flex h-14 items-center justify-center rounded-lg border transition-colors ${
                  active
                    ? 'border-amber-400 bg-amber-50 text-amber-700'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-amber-300 hover:text-amber-600'
                }`}
              >
                <VehicleTypeIcon type={type} />
                <span className="absolute right-1 top-1 rounded-full bg-slate-100 px-1 text-[9px] font-semibold text-slate-500">
                  {counts[type] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Make / Brand">
        {MAKES.map((make) => (
          <CheckRow
            key={make}
            checked={filters.makes.includes(make)}
            onChange={() => set({ makes: toggleValue(filters.makes, make) })}
            label={make}
            icon={<BrandLogo brand={make} />}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Transmission">
        <div className="flex flex-wrap items-center gap-2">
          {TRANSMISSIONS.map((transmission) => {
            const active = filters.transmission.includes(transmission);
            return (
              <button
                key={transmission}
                type="button"
                onClick={() => set({ transmission: toggleValue(filters.transmission, transmission) })}
                aria-pressed={active}
                aria-label={`${transmission} transmission`}
                title={`${transmission} transmission`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? 'border-amber-400 bg-amber-50 text-amber-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:text-amber-600'
                }`}
              >
                <TransmissionIcon type={transmission} />
                {transmission}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Color">
        {COLORS.map((color) => (
          <CheckRow
            key={color}
            checked={filters.colors.includes(color)}
            onChange={() => set({ colors: filters.colors.includes(color) ? [] : [color] })}
            label={color}
            count={counts.colors?.[color] || 0}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Rental Status">
        {RENTAL_STATUSES.map((option) => {
          const active = filters.status === option.value;
          return (
            <label
              key={option.value}
              className="flex cursor-pointer items-center justify-between rounded-md px-1 py-0.5 text-[12.5px] text-slate-700 hover:text-slate-900"
            >
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  name="rental-status"
                  checked={active}
                  onChange={() => set({ status: active ? '' : option.value })}
                  className="sr-only"
                />
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    active ? option.ring : 'border-slate-300'
                  }`}
                  aria-hidden="true"
                >
                  {active && <span className={`h-2 w-2 rounded-full ${option.dot}`} />}
                </span>
                {option.label}
              </span>
              {typeof counts.statuses?.[option.value] === 'number' && (
                <span className="rounded-full bg-slate-100 px-1.5 text-[10.5px] font-semibold text-slate-500">
                  {counts.statuses[option.value]}
                </span>
              )}
            </label>
          );
        })}
      </FilterGroup>

      <CollapsibleGroup title="Condition">
        <div className="flex flex-wrap items-center gap-2">
          {CONDITIONS.map((condition) => {
            const active = (filters.condition || 'All') === condition;
            return (
              <button
                key={condition}
                type="button"
                onClick={() => set({ condition: active && condition !== 'All' ? 'All' : condition })}
                aria-pressed={active}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'bg-[#f59e0b] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-600'
                }`}
              >
                {condition}
              </button>
            );
          })}
        </div>
      </CollapsibleGroup>

      <div className="space-y-3">
        <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Price range / day
        </span>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-medium text-slate-500">Min (PKR)</span>
            <input
              type="number"
              min={PRICE_MIN}
              max={filters.priceMax - 500}
              step={500}
              value={filters.priceMin}
              onChange={(e) => {
                const v = e.target.value === '' ? PRICE_MIN : Number(e.target.value);
                if (!Number.isFinite(v)) return;
                set({ priceMin: Math.max(PRICE_MIN, Math.min(v, filters.priceMax - 500)) });
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[12.5px] font-medium text-slate-800 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30"
              aria-label="Minimum price"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-medium text-slate-500">Max (PKR)</span>
            <input
              type="number"
              min={filters.priceMin + 500}
              max={PRICE_MAX}
              step={500}
              value={filters.priceMax}
              onChange={(e) => {
                const v = e.target.value === '' ? PRICE_MAX : Number(e.target.value);
                if (!Number.isFinite(v)) return;
                set({ priceMax: Math.min(PRICE_MAX, Math.max(v, filters.priceMin + 500)) });
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[12.5px] font-medium text-slate-800 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30"
              aria-label="Maximum price"
            />
          </label>
        </div>
        <div className="space-y-2">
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
            aria-label="Minimum price slider"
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
            className="w-full accent-amber-500"
            aria-label="Maximum price slider"
          />
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onClear}
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[12.5px] font-semibold text-slate-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
        >
          Clear All Filters
        </button>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{title}</div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function CollapsibleGroup({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mb-1.5 flex w-full items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400 transition-colors hover:text-slate-600"
      >
        {title}
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>
      {open && <div className="space-y-1.5">{children}</div>}
    </div>
  );
}

function CheckRow({ checked, onChange, label, count, icon }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-md px-1 py-0.5 text-[12.5px] text-slate-700 hover:text-slate-900">
      <span className="flex items-center gap-2">
        <input type="checkbox" checked={checked} onChange={onChange} className={checkboxClass} />
        {icon}
        {label}
      </span>
      {typeof count === 'number' && (
        <span className="rounded-full bg-slate-100 px-1.5 text-[10.5px] font-semibold text-slate-500">{count}</span>
      )}
    </label>
  );
}

export default function RentalFilters({ filters, onChange, counts, onClear, mobileOpen, onClose }) {
  return (
    <>
      <aside className="hidden w-full lg:block">
        <div className="sticky top-[84px] w-full rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <SlidersHorizontal size={15} className="text-amber-500" />
            <span className="text-[13px] font-semibold text-slate-900">Filters</span>
          </div>
          <FilterContent filters={filters} onChange={onChange} counts={counts} onClear={onClear} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
          <div className="absolute inset-y-0 left-0 w-[90%] max-w-[360px] overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={15} className="text-amber-500" />
                <span className="text-[13px] font-semibold text-slate-900">Filters</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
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
