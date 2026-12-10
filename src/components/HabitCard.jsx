import { useState } from 'react';
import { Check, Flame, Pencil, Trash2, X } from 'lucide-react';
import SampleTag from './SampleTag';
import ProgressBar from './ProgressBar';
import { dayKey, weekDays, WEEKDAY_SHORT } from '../utils/date';
import { habitStreak, longestStreak } from '../utils/statistics';

export default function HabitCard({ habit, onToggle, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(habit.name);
  const [error, setError] = useState('');
  const today = dayKey();
  const week = weekDays();
  const doneThisWeek = week.filter((d) => habit.log?.[dayKey(d)]).length;
  const streak = habitStreak(habit);
  const best = longestStreak(Object.keys(habit.log || {}));
  const doneToday = Boolean(habit.log?.[today]);

  const saveName = (e) => {
    e.preventDefault();
    const err = onRename(habit.id, name);
    if (err) setError(err);
    else {
      setEditing(false);
      setError('');
    }
  };

  return (
    <div className={`card habit-card ${doneToday ? 'is-done' : ''}`}>
      <div className="habit-card__top">
        <span className="habit-card__emoji" aria-hidden>{habit.emoji}</span>
        <div className="habit-card__info">
          {editing ? (
            <form onSubmit={saveName} className="row gap-xs" noValidate>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} autoFocus aria-label="Habit name" />
              <button className="icon-btn icon-btn--sm" type="submit" aria-label="Save name"><Check size={16} /></button>
              <button className="icon-btn icon-btn--sm" type="button" onClick={() => { setEditing(false); setName(habit.name); setError(''); }} aria-label="Cancel"><X size={16} /></button>
            </form>
          ) : (
            <h3>{habit.name} {habit.demo && <SampleTag />}</h3>
          )}
          {error && <span className="field__error">{error}</span>}
          <p className="habit-card__streak">
            <Flame size={14} aria-hidden /> {streak}-day streak <span className="muted">· best {best}</span>
          </p>
        </div>
        <button className={`habit-check ${doneToday ? 'is-checked' : ''}`} onClick={() => onToggle(habit.id, today)} aria-pressed={doneToday} aria-label={doneToday ? `Unmark ${habit.name} for today` : `Mark ${habit.name} done today`}>
          <Check size={20} strokeWidth={3} />
        </button>
      </div>

      <div className="week-row" aria-label="This week">
        {week.map((d) => {
          const key = dayKey(d);
          const done = Boolean(habit.log?.[key]);
          const future = key > today;
          return (
            <button
              key={key}
              className={`week-day ${done ? 'is-done' : ''} ${key === today ? 'is-today' : ''}`}
              disabled={future}
              onClick={() => onToggle(habit.id, key)}
              aria-pressed={done}
              aria-label={`${d.toLocaleDateString(undefined, { weekday: 'long' })}${done ? ', done' : ''}`}
            >
              <small>{WEEKDAY_SHORT[d.getDay()][0]}</small>
              <span>{d.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="habit-card__footer">
        <div className="habit-card__progress">
          <span className="small muted">This week {doneThisWeek}/7</span>
          <ProgressBar value={(doneThisWeek / 7) * 100} tone="mint" label={`${habit.name} weekly progress`} />
        </div>
        <div className="row gap-xs">
          <button className="icon-btn icon-btn--sm" onClick={() => setEditing(true)} aria-label={`Rename ${habit.name}`}><Pencil size={15} /></button>
          <button className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => onDelete(habit)} aria-label={`Delete ${habit.name}`}><Trash2 size={15} /></button>
        </div>
      </div>
    </div>
  );
}
