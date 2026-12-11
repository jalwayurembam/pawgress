import { useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import HabitCard from '../components/HabitCard';
import HabitCalendar from '../components/HabitCalendar';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ProgressRing from '../components/ProgressRing';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { dayKey, weekDays } from '../utils/date';
import { habitStreak } from '../utils/statistics';

const EMOJIS = ['📚', '💧', '🧘', '🏃', '🛌', '🍎', '✍️', '🗂️', '📖', '🎧', '🌿', '🧠'];

export default function Habits() {
  const { habits, addHabit, updateHabit, deleteHabit, toggleHabit } = useApp();
  const notify = useToast();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const validate = (value, ignoreId) => {
    const clean = value.trim();
    if (!clean) return 'Name your habit.';
    if (clean.length < 2) return 'Use at least 2 characters.';
    if (clean.length > 40) return 'Keep it under 40 characters.';
    if (habits.some((h) => h.id !== ignoreId && h.name.toLowerCase() === clean.toLowerCase())) return 'You already track this habit.';
    return '';
  };

  const submit = (e) => {
    e.preventDefault();
    const err = validate(name);
    setError(err);
    if (err) return;
    addHabit({ name, emoji });
    notify(`New habit added: ${emoji} ${name.trim()}`, 'success');
    setName('');
  };

  const rename = (id, value) => {
    const err = validate(value, id);
    if (!err) updateHabit(id, { name: value.trim() });
    return err;
  };

  const today = dayKey();
  const doneToday = habits.filter((h) => h.log?.[today]).length;
  const elapsed = weekDays().filter((d) => dayKey(d) <= today);
  const weekChecks = habits.reduce((s, h) => s + elapsed.filter((d) => h.log?.[dayKey(d)]).length, 0);
  const weekPct = habits.length ? Math.round((weekChecks / (habits.length * elapsed.length)) * 100) : 0;
  const bestStreak = habits.reduce((m, h) => Math.max(m, habitStreak(h)), 0);

  return (
    <>
      <PageHeader title="Habit Tracker" subtitle="Small daily wins add up. Tap a day to mark it done." />

      <div className="habits-top">
        <form className="card add-habit" onSubmit={submit} noValidate>
          <h3 className="card__title">Add a habit</h3>
          <div className="emoji-picker" role="radiogroup" aria-label="Habit icon">
            {EMOJIS.map((em) => (
              <button type="button" key={em} role="radio" aria-checked={emoji === em} className={`emoji-option ${emoji === em ? 'is-active' : ''}`} onClick={() => setEmoji(em)}>
                {em}
              </button>
            ))}
          </div>
          <div className="row gap-sm">
            <input value={name} onChange={(e) => { setName(e.target.value); if (error) setError(''); }} placeholder="e.g. Review notes for 15 min" maxLength={50} aria-label="Habit name" aria-invalid={Boolean(error)} />
            <button type="submit" className="btn btn--primary"><Plus size={18} /> Add</button>
          </div>
          {error && <span className="field__error" role="alert">{error}</span>}
        </form>

        <div className="card habit-summary">
          <ProgressRing value={habits.length ? doneToday / habits.length : 0} size={112} stroke={11} color="var(--mint-500)" label="Habits completed today">
            <strong className="ring-value ring-value--sm">{doneToday}/{habits.length}</strong>
            <span className="ring-label">today</span>
          </ProgressRing>
          <dl className="habit-summary__stats">
            <div><dt>This week</dt><dd>{weekPct}%</dd></div>
            <div><dt>Best current streak</dt><dd>🔥 {bestStreak} day{bestStreak === 1 ? '' : 's'}</dd></div>
          </dl>
        </div>
      </div>

      {habits.length ? (
        <>
          <div className="habit-grid">
            {habits.map((h) => (
              <HabitCard key={h.id} habit={h} onToggle={toggleHabit} onRename={rename} onDelete={setDeleting} />
            ))}
          </div>
          <HabitCalendar habits={habits} />
        </>
      ) : (
        <div className="card">
          <EmptyState emoji="🌱" title="No habits yet">Start with one tiny habit — like drinking water or reviewing notes — and build from there.</EmptyState>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete habit?"
          message={`“${deleting.name}” and its full history will be removed.`}
          onConfirm={() => { deleteHabit(deleting.id); notify('Habit deleted.', 'info'); }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
