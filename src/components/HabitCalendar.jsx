import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { dayKey } from '../utils/date';

const LEVELS = 4;
const HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Month grid shaded by the share of habits completed each day. */
export default function HabitCalendar({ habits }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState('all');
  const today = dayKey();
  const pool = selected === 'all' ? habits : habits.filter((h) => h.id === selected);

  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const lead = (new Date(year, month, 1).getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const out = Array.from({ length: lead }, (_, i) => ({ blank: true, id: `b${i}` }));
    for (let d = 1; d <= days; d++) {
      const key = dayKey(new Date(year, month, d));
      const done = pool.filter((h) => h.log?.[key]).length;
      const ratio = pool.length ? done / pool.length : 0;
      out.push({ id: key, key, day: d, done, ratio, level: done ? Math.max(1, Math.ceil(ratio * LEVELS)) : 0, future: key > today });
    }
    return out;
  }, [cursor, pool, today]);

  const monthDays = cells.filter((c) => !c.blank && !c.future);
  const perfect = monthDays.filter((c) => pool.length && c.done === pool.length).length;
  const isCurrentMonth = cursor.getFullYear() === new Date().getFullYear() && cursor.getMonth() === new Date().getMonth();
  const shift = (n) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + n, 1));

  return (
    <div className="card habit-calendar">
      <div className="card__header">
        <h3 className="card__title">Consistency calendar</h3>
        <select value={selected} onChange={(e) => setSelected(e.target.value)} aria-label="Habit to show">
          <option value="all">All habits</option>
          {habits.map((h) => <option key={h.id} value={h.id}>{h.emoji} {h.name}</option>)}
        </select>
      </div>
      <div className="calendar-nav">
        <button className="icon-btn icon-btn--sm" onClick={() => shift(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
        <strong>{cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</strong>
        <button className="icon-btn icon-btn--sm" onClick={() => shift(1)} disabled={isCurrentMonth} aria-label="Next month"><ChevronRight size={18} /></button>
      </div>
      <div className="calendar-grid" role="grid">
        {HEADERS.map((h) => <span key={h} className="calendar-grid__head">{h[0]}</span>)}
        {cells.map((c) =>
          c.blank ? (
            <span key={c.id} />
          ) : (
            <span
              key={c.id}
              className={`calendar-cell level-${c.level} ${c.key === today ? 'is-today' : ''} ${c.future ? 'is-future' : ''}`}
              title={c.future ? '' : `${c.key}: ${c.done}/${pool.length} habit${pool.length === 1 ? '' : 's'} done`}
            >
              {c.day}
            </span>
          ),
        )}
      </div>
      <div className="calendar-legend">
        <span className="muted small">{perfect} perfect day{perfect === 1 ? '' : 's'} this month</span>
        <span className="calendar-legend__scale">
          <small>Less</small>
          {Array.from({ length: LEVELS + 1 }, (_, i) => <span key={i} className={`calendar-cell level-${i}`} aria-hidden />)}
          <small>More</small>
        </span>
      </div>
    </div>
  );
}
