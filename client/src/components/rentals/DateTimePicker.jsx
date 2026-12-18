import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from 'lucide-react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function sameDay(a, b) {
  return a && b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

export default function DateTimePicker({ label, value, time, onChange, minDate, align = 'left', variant = 'default', placeholder = 'Select' }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const base = value || new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const days = useMemo(() => {
    const year = view.getFullYear();
    const month = view.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let day = 1; day <= totalDays; day += 1) cells.push(new Date(year, month, day));
    return cells;
  }, [view]);

  const min = minDate ? startOfDay(minDate) : null;
  const today = startOfDay(new Date());

  const pickDay = (day) => {
    onChange(day, time || '10:00');
  };

  const displayDate = value
    ? value.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Select date';

  const shortDate = value
    ? value.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
    : placeholder;

  const toggleOpen = () => {
    if (!open && value) setView(new Date(value.getFullYear(), value.getMonth(), 1));
    setOpen((o) => !o);
  };

  return (
    <div ref={rootRef} className={`relative ${variant === 'inline' ? 'min-w-0' : ''}`}>
      {variant === 'inline' ? (
        <button
          type="button"
          onClick={toggleOpen}
          aria-label={label || placeholder}
          className={`inline-flex min-w-0 items-center gap-1 rounded-md px-1 py-0.5 text-[12.5px] font-semibold text-[#1e293b] transition-colors hover:bg-amber-50 ${open ? 'bg-amber-50' : ''}`}
        >
          <span className="truncate">{shortDate}</span>
          <span className="shrink-0 text-[10px] font-medium text-[#94a3b8]">{time || '--:--'}</span>
        </button>
      ) : (
      <button
        type="button"
        onClick={toggleOpen}
        className={`flex h-full w-full min-h-[52px] flex-col items-start justify-center gap-0.5 rounded-lg border bg-white px-3 py-2 text-left transition-colors hover:border-amber-400 ${
          open ? 'border-amber-500 ring-1 ring-amber-500/20' : 'border-slate-200'
        }`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</span>
        <span className="flex items-center gap-1.5 text-[13px] font-medium text-slate-800">
          <CalendarDays size={13} className="text-amber-500" />
          {displayDate}
          <span className="text-slate-300">·</span>
          <Clock size={12} className="text-amber-500" />
          {time || '--:--'}
        </span>
      </button>
      )}

      {open && (
        <div className={`absolute top-[calc(100%+8px)] z-[70] w-[300px] rounded-2xl border border-neutral-100 bg-white p-4 shadow-[0_18px_50px_rgba(15,23,42,0.18)] ${align === 'right' ? 'right-0' : 'left-0'}`}>
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
              aria-label="Previous month"
            >
              <ChevronLeft size={15} />
            </button>
            <div className="text-[13px] font-semibold text-neutral-800">
              {MONTHS[view.getMonth()]} {view.getFullYear()}
            </div>
            <button
              type="button"
              onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
              aria-label="Next month"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-[10px] font-semibold uppercase text-neutral-400">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, i) => {
              if (!day) return <div key={`empty-${i}`} />;
              const disabled = (min && day < min) || day < today;
              const selected = sameDay(day, value);
              const isToday = sameDay(day, today);
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={disabled}
                  onClick={() => pickDay(day)}
                  className={`flex h-8 items-center justify-center rounded-lg text-[12px] font-medium transition-colors ${
                    selected
                      ? 'bg-amber-500 text-white shadow-sm'
                      : disabled
                        ? 'cursor-not-allowed text-neutral-300'
                        : isToday
                          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-3 border-t border-neutral-100 pt-3">
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
              Time
            </label>
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-amber-500" />
              <input
                type="time"
                value={time || '10:00'}
                onChange={(e) => onChange(value || today, e.target.value)}
                className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[13px] font-medium text-neutral-800 outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg bg-neutral-900 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-neutral-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
