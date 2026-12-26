import { useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';

const TRUST_POINTS = ['Inspected', 'Verified Seller', 'Warranty'];

export default function PromoTrustBanner({ className = '', visible: controlledVisible, onDismiss }) {
  const [internalVisible, setInternalVisible] = useState(true);
  const visible = controlledVisible !== undefined ? controlledVisible : internalVisible;

  const handleDismiss = () => {
    setInternalVisible(false);
    onDismiss?.();
  };

  if (!visible) return null;

  return (
    <div className={`relative rounded-xl border border-amber-200/80 bg-amber-50/80 px-5 py-4 ${className}`}>
      <div className="flex items-start gap-3 pr-6">
        <Sparkles className="h-6 w-6 shrink-0 text-[#ea580c]" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-base font-bold leading-snug text-slate-900 sm:text-lg">
            Featured Deals &amp; Top Verified Cars – inspected &amp; certified with warranty
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
            {TRUST_POINTS.map((point) => (
              <span key={point} className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#ea580c]" aria-hidden="true" />
                {point}
              </span>
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss banner"
        className="absolute right-3 top-3 text-slate-400 transition hover:text-slate-600"
      >
        <X size={16} />
      </button>
    </div>
  );
}
