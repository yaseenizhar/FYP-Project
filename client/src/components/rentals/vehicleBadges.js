import {
  Award,
  CarFront,
  Crown,
  Flame,
  Fuel,
  Gauge,
  Gem,
  Route,
  Sparkles,
  Star,
  Trophy,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';

export const MAX_BADGES = 3;

export const VEHICLE_BADGES = [
  { label: 'Budget Hatchback', icon: Wallet, solid: '#0b9b73', tint: 'bg-teal-50 border-teal-200 text-teal-700', active: 'bg-teal-500 border-teal-500 text-white' },
  { label: 'Sporty Compact', icon: Zap, solid: '#e11d48', tint: 'bg-rose-50 border-rose-200 text-rose-600', active: 'bg-rose-500 border-rose-500 text-white' },
  { label: 'Daily Commuter', icon: Route, solid: '#15803d', tint: 'bg-green-50 border-green-200 text-green-700', active: 'bg-green-600 border-green-600 text-white' },
  { label: 'Popular Sedan', icon: Star, solid: '#dc2626', tint: 'bg-red-50 border-red-200 text-red-600', active: 'bg-red-500 border-red-500 text-white' },
  { label: 'Comfort Sedan', icon: Sparkles, solid: '#d97706', tint: 'bg-orange-50 border-orange-200 text-orange-700', active: 'bg-orange-500 border-orange-500 text-white' },
  { label: 'Fuel Efficient', icon: Fuel, solid: '#059669', tint: 'bg-emerald-50 border-emerald-200 text-emerald-700', active: 'bg-emerald-600 border-emerald-600 text-white' },
  { label: 'Family Van (8-Seater)', icon: Users, solid: '#7c3aed', tint: 'bg-violet-50 border-violet-200 text-violet-700', active: 'bg-violet-600 border-violet-600 text-white' },
  { label: 'Premium Sedan', icon: Flame, solid: '#e11d48', tint: 'bg-rose-50 border-rose-200 text-rose-700', active: 'bg-rose-600 border-rose-600 text-white' },
  { label: 'Best Value SUV', icon: Award, solid: '#d97706', tint: 'bg-amber-50 border-amber-200 text-amber-700', active: 'bg-amber-500 border-amber-500 text-white' },
  { label: 'Compact SUV', icon: CarFront, solid: '#2563eb', tint: 'bg-blue-50 border-blue-200 text-blue-700', active: 'bg-blue-600 border-blue-600 text-white' },
  { label: 'Sporty Drive', icon: Gauge, solid: '#ef4444', tint: 'bg-red-50 border-red-200 text-red-600', active: 'bg-red-600 border-red-600 text-white' },
  { label: 'Luxury 7-Seater', icon: Crown, solid: '#334155', tint: 'bg-slate-100 border-slate-300 text-slate-700', active: 'bg-slate-700 border-slate-700 text-white' },
  { label: 'Top Pick Sedan', icon: Trophy, solid: '#ca8a04', tint: 'bg-yellow-50 border-yellow-200 text-yellow-700', active: 'bg-yellow-500 border-yellow-500 text-white' },
  { label: 'Luxury Executive', icon: Gem, solid: '#312e81', tint: 'bg-indigo-50 border-indigo-200 text-indigo-700', active: 'bg-indigo-600 border-indigo-600 text-white' },
];

export const BADGE_BY_LABEL = Object.fromEntries(VEHICLE_BADGES.map((badge) => [badge.label, badge]));

export const BADGE_GROUPS = [
  { title: 'Hatchbacks & Commuters', labels: ['Budget Hatchback', 'Sporty Compact', 'Daily Commuter', 'Fuel Efficient'] },
  { title: 'Sedans', labels: ['Popular Sedan', 'Comfort Sedan', 'Premium Sedan', 'Top Pick Sedan'] },
  { title: 'SUVs & Vans', labels: ['Best Value SUV', 'Compact SUV', 'Sporty Drive', 'Luxury 7-Seater', 'Family Van (8-Seater)'] },
  { title: 'Luxury', labels: ['Luxury Executive'] },
];

export function getSelectedBadges(source) {
  const raw = source?.badges ?? source?.categoryBadges ?? source?.imageBadge ?? source?.tag;
  let items = [];
  if (Array.isArray(raw)) items = raw;
  else if (typeof raw === 'string') {
    const value = raw.trim();
    if (!value) return [];
    try {
      const parsed = JSON.parse(value);
      items = Array.isArray(parsed) ? parsed : [value];
    } catch {
      items = value.includes(',') ? value.split(',') : [value];
    }
  }
  return [...new Set(items.map((item) => (typeof item === 'string' ? item.trim() : item?.label || '')).filter(Boolean))]
    .filter((label) => Boolean(BADGE_BY_LABEL[label]))
    .slice(0, MAX_BADGES);
}

export function getPrimaryBadge(source, fallbackLabel = '') {
  return getSelectedBadges(source)[0] || (BADGE_BY_LABEL[fallbackLabel] ? fallbackLabel : '');
}
