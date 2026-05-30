import { cn } from '../../utils/cn';

const colors = {
  active: 'bg-green-100 text-green-700',
  sold: 'bg-red-100 text-red-700',
  draft: 'bg-slate-100 text-slate-600',
  featured: 'bg-amber-100 text-amber-700',
  seller: 'bg-blue-100 text-blue-700',
  buyer: 'bg-purple-100 text-purple-700',
  admin: 'bg-slate-800 text-white',
  new: 'bg-emerald-100 text-emerald-700',
  used: 'bg-orange-100 text-orange-700',
};

export default function Badge({ label, variant = 'active', className }) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize', colors[variant] || colors.active, className)}>
      {label}
    </span>
  );
}
