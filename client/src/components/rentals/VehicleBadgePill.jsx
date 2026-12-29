import { BADGE_BY_LABEL } from './vehicleBadges';

export default function VehicleBadgePill({ label, className = '' }) {
  const badge = BADGE_BY_LABEL[label];
  if (!badge) return null;
  const Icon = badge.icon;

  return (
    <span
      className={`pointer-events-none inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm ${className}`}
      style={{ backgroundColor: badge.solid }}
    >
      <Icon size={13} strokeWidth={2.2} aria-hidden="true" />
      {badge.label}
    </span>
  );
}
