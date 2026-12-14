import { Car } from 'lucide-react';

export default function TotalVehicleBadge({ count = 0, loading = false }) {
  return (
    <div className="inline-flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3.5 py-2 shadow-xs">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50/90">
        <Car size={18} className="text-[#EA580C]" />
      </div>
      <span className="text-sm font-semibold text-slate-800 sm:text-base">Total Vehicle</span>
      <span className="h-5 w-px shrink-0 bg-slate-200" aria-hidden="true" />
      <span className="text-base font-bold tabular-nums text-[#EA580C] sm:text-lg">
        {loading ? '...' : Number(count || 0).toLocaleString()}
      </span>
    </div>
  );
}
