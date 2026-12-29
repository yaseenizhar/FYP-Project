const COLOR_DOT_HEX = {
  White: '#f8fafc',
  Silver: '#cbd5e1',
  Grey: '#6b7280',
  Black: '#111827',
  Beige: '#d6c7b2',
  Gray: '#6b7280',
  Red: '#dc2626',
  Blue: '#2563eb',
};

export default function ColorPill({ color }) {
  if (!color) return null;
  const dotHex = COLOR_DOT_HEX[color] || '#64748b';
  const isWhite = color === 'White';

  return (
    <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
      <span
        className="h-2.5 w-2.5 rounded-full"
        style={{
          backgroundColor: dotHex,
          ...(isWhite ? { border: '1px solid #cbd5e1' } : {}),
        }}
        aria-hidden="true"
      />
      {color}
    </span>
  );
}
