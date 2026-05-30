import { useSearchParams } from 'react-router-dom';
import { X, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MAKES, FUEL_TYPES, BODY_TYPES, TRANSMISSIONS, CITIES } from '../../utils/formatters';

function FilterField({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}

function FilterSelect({ value, onChange, options, placeholder }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent pr-8 cursor-pointer"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
        ))}
      </select>
      <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
    </div>
  );
}

function FilterInput({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
    />
  );
}

function FilterContent({ get, set }) {
  return (
    <div className="space-y-4">
      <FilterField label="Make">
        <FilterSelect value={get('make')} onChange={(e) => set('make', e.target.value)} options={MAKES} placeholder="Any make" />
      </FilterField>

      <FilterField label="Model">
        <FilterInput value={get('model')} onChange={(e) => set('model', e.target.value)} placeholder="e.g. Corolla" />
      </FilterField>

      <FilterField label="City">
        <FilterSelect value={get('city')} onChange={(e) => set('city', e.target.value)} options={CITIES} placeholder="Any city" />
      </FilterField>

      <FilterField label="Fuel Type">
        <FilterSelect
          value={get('fuelType')}
          onChange={(e) => set('fuelType', e.target.value)}
          options={FUEL_TYPES.map((f) => ({ value: f, label: f.charAt(0).toUpperCase() + f.slice(1) }))}
          placeholder="Any fuel"
        />
      </FilterField>

      <FilterField label="Transmission">
        <FilterSelect
          value={get('transmission')}
          onChange={(e) => set('transmission', e.target.value)}
          options={TRANSMISSIONS.map((t) => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }))}
          placeholder="Any"
        />
      </FilterField>

      <FilterField label="Body Type">
        <FilterSelect
          value={get('bodyType')}
          onChange={(e) => set('bodyType', e.target.value)}
          options={BODY_TYPES.map((b) => ({ value: b, label: b.charAt(0).toUpperCase() + b.slice(1) }))}
          placeholder="Any type"
        />
      </FilterField>

      <FilterField label="Condition">
        <FilterSelect
          value={get('condition')}
          onChange={(e) => set('condition', e.target.value)}
          options={[{ value: 'used', label: 'Used' }, { value: 'new', label: 'New' }]}
          placeholder="Any"
        />
      </FilterField>

      <div className="pt-2 border-t border-slate-100 space-y-4">
        <FilterField label="Year Range">
          <div className="grid grid-cols-2 gap-2">
            <FilterInput type="number" value={get('yearMin')} onChange={(e) => set('yearMin', e.target.value)} placeholder="From" />
            <FilterInput type="number" value={get('yearMax')} onChange={(e) => set('yearMax', e.target.value)} placeholder="To" />
          </div>
        </FilterField>

        <FilterField label="Price (PKR)">
          <div className="grid grid-cols-2 gap-2">
            <FilterInput type="number" value={get('priceMin')} onChange={(e) => set('priceMin', e.target.value)} placeholder="Min" />
            <FilterInput type="number" value={get('priceMax')} onChange={(e) => set('priceMax', e.target.value)} placeholder="Max" />
          </div>
        </FilterField>
      </div>
    </div>
  );
}

export default function FilterSidebar({ mobileOpen, setMobileOpen }) {
  const [params, setParams] = useSearchParams();

  const get = (key) => params.get(key) || '';

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setParams(next);
  };

  const clearAll = () => setParams({});

  const activeFilterCount = ['make', 'model', 'city', 'fuelType', 'transmission', 'bodyType', 'condition', 'yearMin', 'yearMax', 'priceMin', 'priceMax']
    .filter((k) => params.get(k)).length;

  return (
    <>
      {/* Desktop sidebar — only on lg+ */}
      <aside className="hidden lg:block w-60 flex-shrink-0">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm" style={{ position: 'sticky', top: '88px' }}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={15} className="text-slate-500" />
              <span className="text-sm font-semibold text-slate-800">Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center font-bold leading-none">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {activeFilterCount > 0 && (
              <button onClick={clearAll} className="text-xs text-amber-600 hover:text-amber-700 font-medium">
                Clear all
              </button>
            )}
          </div>
          {/* Content */}
          <div className="p-4">
            <FilterContent get={get} set={set} />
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
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="relative w-80 max-w-full bg-white h-full overflow-y-auto z-10 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white sticky top-0 z-10">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </div>
                <button onClick={() => setMobileOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 transition-colors">
                  <X size={20} className="text-slate-500" />
                </button>
              </div>
              <div className="p-5 flex-1">
                <FilterContent get={get} set={set} />
              </div>
              <div className="p-5 border-t border-slate-100 space-y-2 bg-white">
                {activeFilterCount > 0 && (
                  <button onClick={clearAll} className="w-full py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                    Clear Filters
                  </button>
                )}
                <button
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold transition-colors"
                >
                  Show Results
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
