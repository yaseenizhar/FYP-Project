export function normalizeRentalImageUrl(raw) {
  if (typeof raw !== 'string') return '';
  const value = raw.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value) || value.startsWith('data:')) return value;
  const normalized = value.replace(/^\/?public\//, '/').replace(/^(?!\/)(uploads\/)/, '/$1');
  if (typeof window !== 'undefined' && normalized.startsWith('/')) {
    return `${window.location.origin}${normalized}`;
  }
  return normalized;
}

export function getRentalImage(listing, fallback = '') {
  const raw =
    listing?.images?.[0]?.url ||
    listing?.images?.[0] ||
    listing?.image ||
    listing?.thumbnail ||
    '';
  return normalizeRentalImageUrl(raw) || fallback;
}

export function getRentalImages(listing) {
  const items = Array.isArray(listing?.images) ? listing.images : [];
  return items
    .map((item) => normalizeRentalImageUrl(typeof item === 'string' ? item : item?.url))
    .filter(Boolean);
}
