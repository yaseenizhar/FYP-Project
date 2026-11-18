import { useSearchParams } from 'react-router-dom';
import { X, ChevronDown, SlidersHorizontal, RotateCcw, Car, MapPin, Fuel, Calendar, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MAKES, FUEL_TYPES, BODY_TYPES, TRANSMISSIONS, CITIES } from '../../utils/formatters';

const FILTER_KEYS = [
  'make', 'model', 'city', 'fuelType', 'transmission', 'bodyType', 'condition',
  'fromYear', 'toYear', 'minPrice', 'maxPrice',
];

const LEGACY_KEYS = {
  fromYear: 'yearMin',
  toYear: 'yearMax',
  minPrice: 'priceMin',
  maxPrice: 'priceMax',
};

const CHIP_LABELS = {
  make: 'Make',
  model: 'Model',
  city: 'City',
  fuelType: 'Fuel',
  transmission: 'Gearbox',
  bodyType: 'Body',
  condition: 'Condition',
};

const FIELD_CLASS =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition-all duration-150 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-500/10';

const capitalize = (value = '') => value.charAt(0).toUpperCase() + value.slice(1);

function chipLabel(key, value) {
  if (key === 'fromYear') return `Year from ${value}`;
  if (key === 'toYear') return `Year to ${value}`;
  if (key === 'minPrice') return `Min PKR ${Number(value).toLocaleString('en-PK')}`;
  if (key === 'maxPrice') return `Max PKR ${Number(value).toLocaleString('en-PK')}`;
  return `${CHIP_LABELS[key] || capitalize(key)} · ${capitalize(value)}`;
}

function FilterSection({ icon: Icon, title, children }) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <Icon size={13} strokeWidth={2.25} />
        </span>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">{title}</h3>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function FilterField({ label, id, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
        {label}
      </label>
      {children}
    </div>
  );
}

function FilterSelect({ id, value, onChange, options, placeholder }) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={onChange}
        className={`${FIELD_CLASS} cursor-pointer appearance-none pr-9`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const optionValue = o.value ?? o;
          const optionLabel = o.label ?? o;
          return <option key={optionValue} value={optionValue}>{optionLabel}</option>;
        })}
      </select>
      <ChevronDown
        size={15}
        strokeWidth={2.25}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}

function FilterInput({ id, value, onChange, placeholder, type = 'text', ariaLabel }) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={FIELD_CLASS}
    />
  );
}

function RangeField({ idPrefix, fromValue, toValue, onFromChange, onToChange, prefix, fromLabel, toLabel }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold tracking-wide text-slate-400">
            {prefix}
          </span>
        )}
        <input
          id={`${idPrefix}-from`}
          type="number"
          inputMode="numeric"
          min="0"
          value={fromValue}
          onChange={onFromChange}
          placeholder="From"
          aria-label={fromLabel}
          className={`${FIELD_CLASS} ${prefix ? 'pl-11' : ''}`}
        />
      </div>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold tracking-wide text-slate-400">
            {prefix}
          </span>
        )}
        <input
          id={`${idPrefix}-to`}
          type="number"
          inputMode="numeric"
          min="0"
          value={toValue}
          onChange={onToChange}
          placeholder="To"
          aria-label={toLabel}
          className={`${FIELD_CLASS} ${prefix ? 'pl-11' : ''}`}
        />
      </div>
    </div>
  );
}

function FilterContent({ get, set, activeChips }) {
  return (
    <div className="space-y-6">
      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 py-1 pl-2 pr-1 text-[11px] font-semibold text-amber-800"
            >
              <span className="max-w-[11rem] truncate">{chip.label}</span>
              <button
                type="button"
                onClick={() => set(chip.key, '')}
                aria-label={`Remove ${chip.label} filter`}
                className="rounded-md p-0.5 text-amber-500 transition-colors hover:bg-amber-100 hover:text-amber-700"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      {activeChips.length > 0 && <div className="h-px bg-slate-100" />}

      <FilterSection icon={Car} title="Vehicle">
        <FilterField label="Make" id="filter-make">
          <FilterSelect
            id="filter-make"
            value={get('make')}
            onChange={(e) => set('make', e.target.value)}
            options={MAKES}
            placeholder="Any make"
          />
        </FilterField>
        <FilterField label="Model" id="filter-model">
          <FilterInput
            id="filter-model"
            value={get('model')}
            onChange={(e) => set('model', e.target.value)}
            placeholder="e.g. Corolla"
            ariaLabel="Vehicle model"
          />
        </FilterField>
      </FilterSection>

      <div className="h-px bg-slate-100" />

      <FilterSection icon={MapPin} title="Location">
        <FilterField label="City" id="filter-city">
          <FilterSelect
            id="filter-city"
            value={get('city')}
            onChange={(e) => set('city', e.target.value)}
            options={CITIES}
            placeholder="Any city"
          />
        </FilterField>
      </FilterSection>

      <div className="h-px bg-slate-100" />

      <FilterSection icon={Fuel} title="Specifications">
        <FilterField label="Fuel Type" id="filter-fuel">
          <FilterSelect
            id="filter-fuel"
            value={get('fuelType')}
            onChange={(e) => set('fuelType', e.target.value)}
            options={FUEL_TYPES.map((f) => ({ value: f, label: capitalize(f) }))}
            placeholder="Any fuel"
          />
        </FilterField>
        <FilterField label="Transmission" id="filter-transmission">
          <FilterSelect
            id="filter-transmission"
            value={get('transmission')}
            onChange={(e) => set('transmission', e.target.value)}
            options={TRANSMISSIONS.map((t) => ({ value: t, label: capitalize(t) }))}
            placeholder="Any transmission"
          />
        </FilterField>
        <FilterField label="Body Type" id="filter-body">
          <FilterSelect
            id="filter-body"
            value={get('bodyType')}
            onChange={(e) => set('bodyType', e.target.value)}
            options={BODY_TYPES.map((b) => ({ value: b, label: capitalize(b) }))}
            placeholder="Any body type"
          />
        </FilterField>
        <FilterField label="Condition" id="filter-condition">
          <FilterSelect
            id="filter-condition"
            value={get('condition')}
            onChange={(e) => set('condition', e.target.value)}
            options={[{ value: 'used', label: 'Used' }, { value: 'new', label: 'New' }]}
            placeholder="Any condition"
          />
        </FilterField>
      </FilterSection>

      <div className="h-px bg-slate-100" />

      <FilterSection icon={Calendar} title="Year Range">
        <RangeField
          idPrefix="filter-year"
          fromValue={get('fromYear')}
          toValue={get('toYear')}
          onFromChange={(e) => set('fromYear', e.target.value)}
          onToChange={(e) => set('toYear', e.target.value)}
          fromLabel="Minimum year"
          toLabel="Maximum year"
        />
      </FilterSection>

      <div className="h-px bg-slate-100" />

      <FilterSection icon={Wallet} title="Price Range">
        <RangeField
          idPrefix="filter-price"
          fromValue={get('minPrice')}
          toValue={get('maxPrice')}
          onFromChange={(e) => set('minPrice', e.target.value)}
          onToChange={(e) => set('maxPrice', e.target.value)}
          prefix="PKR"
          fromLabel="Minimum price"
          toLabel="Maximum price"
        />
      </FilterSection>
    </div>
  );
}

function SidebarHeader({ activeFilterCount, resetFilters }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-amber-400 shadow-sm">
          <SlidersHorizontal size={16} />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-bold text-slate-900">Filters</p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-400">
            {activeFilterCount > 0 ? `${activeFilterCount} active` : 'Refine your search'}
          </p>
        </div>
      </div>
      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-amber-600 transition-colors hover:bg-amber-50 hover:text-amber-700"
        >
          <RotateCcw size={12} /> Reset
        </button>
      )}
    </div>
  );
}

export default function FilterSidebar({ mobileOpen, setMobileOpen }) {
  const [params, setParams] = useSearchParams();

  const get = (key) => {
    const legacyKey = LEGACY_KEYS[key];
    return params.get(key) || (legacyKey ? params.get(legacyKey) : '') || '';
  };

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value !== '' && value !== null && value !== undefined) next.set(key, value);
    else next.delete(key);
    if (LEGACY_KEYS[key]) next.delete(LEGACY_KEYS[key]);
    next.delete('page');
    setParams(next, { replace: true });
  };

  const resetFilters = () => {
    const next = new URLSearchParams(params);
    FILTER_KEYS.forEach((key) => {
      next.delete(key);
      if (LEGACY_KEYS[key]) next.delete(LEGACY_KEYS[key]);
    });
    next.delete('page');
    setParams(next, { replace: true });
  };

  const activeChips = FILTER_KEYS
    .map((key) => ({ key, value: get(key) }))
    .filter(({ value }) => value)
    .map(({ key, value }) => ({ key, label: chipLabel(key, value) }));

  const activeFilterCount = activeChips.length;

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-72 flex-shrink-0 lg:block">
        <div className="sticky top-[88px] flex max-h-[calc(100vh-104px)] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_10px_40px_-20px_rgba(15,23,42,0.25)]">
          <SidebarHeader activeFilterCount={activeFilterCount} resetFilters={resetFilters} />

          <div className="flex-1 overflow-y-auto px-5 py-5">
            <FilterContent get={get} set={set} activeChips={activeChips} />
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 p-4">
            <button
              type="button"
              onClick={resetFilters}
              disabled={activeFilterCount === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={13} /> Reset Filters
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="relative z-10 flex h-full w-[min(22rem,100vw)] max-w-full flex-col bg-white shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 bg-white px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-amber-400 shadow-sm">
                    <SlidersHorizontal size={16} />
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-bold text-slate-900">Filters</p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                      {activeFilterCount > 0 ? `${activeFilterCount} active` : 'Refine your search'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close filters"
                  className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5">
                <FilterContent get={get} set={set} activeChips={activeChips} />
              </div>

              <div className="shrink-0 border-t border-slate-100 bg-white p-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={resetFilters}
                    disabled={activeFilterCount === 0}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RotateCcw size={14} /> Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    Show results
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
