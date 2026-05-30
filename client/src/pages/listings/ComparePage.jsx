import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X, Plus, ArrowLeft, Check, Minus } from 'lucide-react';
import api from '../../utils/axios';
import { formatPrice, formatMileage } from '../../utils/formatters';

const SPEC_ROWS = [
  { key: 'price', label: 'Price', format: (v) => formatPrice(v) },
  { key: 'year', label: 'Year' },
  { key: 'mileage', label: 'Mileage', format: (v) => formatMileage(v) },
  { key: 'fuelType', label: 'Fuel Type', capitalize: true },
  { key: 'transmission', label: 'Transmission', capitalize: true },
  { key: 'bodyType', label: 'Body Type', capitalize: true },
  { key: 'condition', label: 'Condition', capitalize: true },
  { key: 'color', label: 'Color', capitalize: true },
  { key: 'city', label: 'City' },
];

function getVal(vehicle, key) {
  return vehicle?.[key];
}

function formatVal(row, vehicle) {
  const val = getVal(vehicle, row.key);
  if (val == null || val === '') return '—';
  if (row.format) return row.format(val);
  if (row.capitalize && typeof val === 'string') return val.charAt(0).toUpperCase() + val.slice(1);
  return String(val);
}

function isBest(row, vehicles, vehicleIdx) {
  if (row.key !== 'price' && row.key !== 'mileage' && row.key !== 'year') return false;
  const vals = vehicles.map(v => Number(getVal(v, row.key))).filter(n => !isNaN(n));
  if (vals.length < 2) return false;
  const val = Number(getVal(vehicles[vehicleIdx], row.key));
  if (isNaN(val)) return false;
  if (row.key === 'price' || row.key === 'mileage') return val === Math.min(...vals);
  if (row.key === 'year') return val === Math.max(...vals);
  return false;
}

export default function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const ids = searchParams.getAll('id').slice(0, 4);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ids.length === 0) { setVehicles([]); return; }
    setLoading(true);
    api.get(`/vehicles/compare?ids=${ids.join(',')}`)
      .then(r => setVehicles(r.data.vehicles))
      .catch(() => setVehicles([]))
      .finally(() => setLoading(false));
  }, [ids.join(',')]);

  const removeVehicle = (id) => {
    const next = ids.filter(i => i !== id);
    setSearchParams(next.length ? next.map(i => ['id', i]) : []);
  };

  const colWidth = vehicles.length ? `${Math.floor(80 / vehicles.length)}%` : '80%';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/vehicles" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft size={15} /> Back to listings
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Compare Vehicles</h1>
        <p className="text-sm text-slate-500 mt-1">Compare up to 4 vehicles side by side</p>
      </div>

      {ids.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="text-center py-24 bg-white rounded-2xl border border-slate-100">
          <div className="text-5xl mb-4">⚖️</div>
          <h3 className="text-lg font-semibold text-slate-700">No vehicles to compare</h3>
          <p className="text-sm text-slate-400 mt-2">Browse listings and click "Compare" to add vehicles here.</p>
          <Link to="/vehicles" className="mt-6 inline-block bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm">
            Browse Vehicles
          </Link>
        </motion.div>
      ) : loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {ids.map(id => (
            <div key={id} className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" style={{ minWidth: Math.max(600, vehicles.length * 220) }}>
            {/* Vehicle headers */}
            <thead>
              <tr>
                <th className="w-36 text-left pb-4 pr-4">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Specification</span>
                </th>
                {vehicles.map(v => (
                  <th key={v._id} className="pb-4 px-3 align-top" style={{ width: colWidth }}>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 text-left relative group shadow-sm">
                      <button
                        onClick={() => removeVehicle(v._id)}
                        className="absolute top-2 right-2 w-6 h-6 bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-full flex items-center justify-center transition-colors"
                      >
                        <X size={12} />
                      </button>
                      <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 mb-3">
                        <img
                          src={v.images?.[0]?.url || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400'}
                          alt={v.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-xs font-semibold text-amber-600 uppercase mb-0.5">{v.make} {v.model}</div>
                      <Link to={`/vehicles/${v._id}`} className="text-sm font-bold text-slate-900 hover:text-amber-600 transition-colors line-clamp-2 leading-tight block">
                        {v.title}
                      </Link>
                      <p className="text-lg font-bold text-slate-900 mt-2" style={{ fontFamily: 'Sora, sans-serif' }}>
                        {formatPrice(v.price)}
                      </p>
                    </div>
                  </th>
                ))}
                {vehicles.length < 4 && (
                  <th className="pb-4 px-3 align-top" style={{ width: colWidth }}>
                    <Link
                      to="/vehicles"
                      className="flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-6 h-full hover:border-amber-400 hover:bg-amber-50 transition-colors group min-h-48"
                    >
                      <Plus size={24} className="text-slate-300 group-hover:text-amber-500 mb-2 transition-colors" />
                      <span className="text-sm text-slate-400 group-hover:text-amber-600 font-medium transition-colors">Add vehicle</span>
                    </Link>
                  </th>
                )}
              </tr>
            </thead>

            {/* Spec rows */}
            <tbody>
              {SPEC_ROWS.map((row, rowIdx) => (
                <tr key={row.key} className={rowIdx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                  <td className="py-3 pr-4 pl-3 rounded-l-xl">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{row.label}</span>
                  </td>
                  {vehicles.map((v, vIdx) => {
                    const best = isBest(row, vehicles, vIdx);
                    const val = formatVal(row, v);
                    return (
                      <td key={v._id} className="py-3 px-3 text-center">
                        <span className={`inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-xl ${
                          best
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : val === '—'
                            ? 'text-slate-300'
                            : 'text-slate-700 bg-white border border-slate-100'
                        }`}>
                          {best && <Check size={12} className="text-green-600" />}
                          {val}
                        </span>
                      </td>
                    );
                  })}
                  {vehicles.length < 4 && <td />}
                </tr>
              ))}
            </tbody>

            {/* CTA row */}
            <tfoot>
              <tr>
                <td className="pt-6" />
                {vehicles.map(v => (
                  <td key={v._id} className="pt-6 px-3 text-center">
                    <Link
                      to={`/vehicles/${v._id}`}
                      className="inline-block w-full bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
                    >
                      View Listing
                    </Link>
                  </td>
                ))}
                {vehicles.length < 4 && <td />}
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Legend */}
      {vehicles.length >= 2 && (
        <div className="mt-6 flex items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-md bg-green-50 border border-green-200 flex items-center justify-center"><Check size={9} className="text-green-600" /></span>
            Best value in this category
          </span>
        </div>
      )}
    </div>
  );
}
