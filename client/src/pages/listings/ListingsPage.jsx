import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/axios';
import VehicleCard from '../../components/vehicles/VehicleCard';
import FilterSidebar from '../../components/vehicles/FilterSidebar';
import { VehicleCardSkeleton } from '../../components/ui/Skeleton';
import useDebounce from '../../hooks/useDebounce';
import { Car, SlidersHorizontal, ChevronDown } from 'lucide-react';

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'price', label: 'Price: Low to High' },
  { value: '-price', label: 'Price: High to Low' },
  { value: '-views', label: 'Most Viewed' },
];

export default function ListingsPage() {
  const [params, setParams] = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const page = Number(params.get('page') || 1);
  const sort = params.get('sort') || '-createdAt';
  const queryString = params.toString();
  const debouncedQuery = useDebounce(queryString, 300);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const query = Object.fromEntries(new URLSearchParams(debouncedQuery));
    api.get('/vehicles', { params: query })
      .then((res) => {
        if (cancelled) return;
        setVehicles(res.data.vehicles);
        setTotal(res.data.total);
        setPages(res.data.pages);
      })
      .catch(() => { if (!cancelled) setVehicles([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [debouncedQuery]);

  const setPage = (p) => {
    const next = new URLSearchParams(params);
    next.set('page', p);
    setParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setSort = (s) => {
    const next = new URLSearchParams(params);
    next.set('sort', s);
    next.delete('page');
    setParams(next);
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Sub-header */}
      <div className="bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {params.get('search') ? `Results for "${params.get('search')}"` : 'Browse Vehicles'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {loading ? 'Loading...' : total > 0 ? `Page ${page} of ${pages}` : 'Find your next car'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 sm:justify-end">
            <div className="inline-flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3.5 py-2 shadow-xs">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50/90">
                <Car size={18} className="text-[#EA580C]" />
              </div>
              <span className="text-sm font-semibold text-slate-800 sm:text-base">Total Vehicle</span>
              <span className="h-5 w-px shrink-0 bg-slate-200" aria-hidden="true" />
              <span className="text-base font-bold tabular-nums text-[#EA580C] sm:text-lg">
                {loading ? '...' : Number(total || 0).toLocaleString()}
              </span>
            </div>

            {/* Mobile filter button */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-amber-400 hover:text-amber-600 lg:hidden"
            >
              <SlidersHorizontal size={15} className="shrink-0" />
              <span>Filters</span>
            </button>

            {/* Sort dropdown */}
            <div className="relative shrink-0">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="cursor-pointer appearance-none whitespace-nowrap rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6 items-start">

          {/* Sidebar */}
          <FilterSidebar
            mobileOpen={mobileFilterOpen}
            setMobileOpen={setMobileFilterOpen}
          />

          {/* Grid */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                {Array(9).fill(0).map((_, i) => <VehicleCardSkeleton key={i} />)}
              </div>
            ) : vehicles.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px', textAlign: 'center' }}>
                <div style={{ width: 80, height: 80, background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                  <Car size={32} color="#e2e8f0" />
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#475569', marginBottom: 6 }}>No vehicles found</h3>
                <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>Try adjusting or clearing your filters</p>
                <button
                  onClick={() => setParams({})}
                  style={{ padding: '10px 20px', background: '#f59e0b', color: '#fff', fontSize: 13, fontWeight: 600, borderRadius: 12, border: 'none', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                  onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                  {vehicles.map((v, i) => (
                    <motion.div
                      key={v._id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.22 }}
                    >
                      <VehicleCard vehicle={v} />
                    </motion.div>
                  ))}
                </div>

                {pages > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 40, flexWrap: 'wrap' }}>
                    {/* Prev */}

                    {/* Page numbers - smart windowing */}
                    {Array.from({ length: pages }, (_, i) => i + 1)
                      .filter(p => p === 1 || p === pages || Math.abs(p - page) <= 1)
                      .reduce((acc, p, idx, arr) => {
                        if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((p) =>
                        p === '...' ? null : (
                          <button
                            key={p}
                            onClick={() => setPage(p)}
                            style={{ width: 38, height: 38, borderRadius: 10, border: `1.5px solid ${p === page ? '#f59e0b' : '#e2e8f0'}`, background: p === page ? '#f59e0b' : '#fff', color: p === page ? '#fff' : '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
                          >{p}</button>
                        )
                      )
                    }

                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}