import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, CalendarCheck, CheckCircle2, Clock, Flame, ListTodo, Pencil, PawPrint, Sparkles, Target, Timer } from 'lucide-react';
import StatCard from '../components/StatCard';
import ProgressRing from '../components/ProgressRing';
import QuoteCard from '../components/QuoteCard';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import Field from '../components/Field';
import GoalPicker from '../components/GoalPicker';
import { useApp } from '../context/AppContext';
import useNow from '../hooks/useNow';
import { dayKey, formatLongDate, formatMinutes, greetingFor } from '../utils/date';
import { minutesOn, percent, studyStreak, taskStats } from '../utils/statistics';
import { ENCOURAGEMENTS, pick } from '../utils/quotes';
import { validateGoal } from '../utils/validation';
import { PETS, petMood } from '../utils/pet';
import PetIllustration from '../components/PetIllustration';

const QUICK_LINKS = [
  { to: '/timer', label: 'Start focusing', desc: 'Pomodoro timer', icon: Timer, tone: 'lavender' },
  { to: '/tasks', label: 'Plan tasks', desc: 'Deadlines & priorities', icon: ListTodo, tone: 'pink' },
  { to: '/habits', label: 'Check habits', desc: 'Build consistency', icon: CalendarCheck, tone: 'mint' },
  { to: '/analytics', label: 'See progress', desc: 'Charts & insights', icon: BarChart3, tone: 'blue' },
  { to: '/motivation', label: 'Get inspired', desc: 'Challenges & badges', icon: Sparkles, tone: 'peach' },
  { to: '/pet', label: 'Visit buddy', desc: 'Feed & play', icon: PawPrint, tone: 'cream' },
];

function GoalModal({ current, onSave, onClose }) {
  const [goal, setGoal] = useState(String(current));
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const err = validateGoal(goal);
    setError(err);
    if (!err) {
      onSave(Number(goal));
      onClose();
    }
  };
  return (
    <Modal
      title="Daily study goal"
      size="sm"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" type="submit" form="goal-form">Save goal</button>
        </>
      }
    >
      <form id="goal-form" onSubmit={submit} noValidate>
        <Field label="Minutes of focused study per day" htmlFor="goal-input" error={error}>
          <GoalPicker id="goal-input" value={goal} onChange={setGoal} />
        </Field>
      </form>
    </Modal>
  );
}

export default function Dashboard() {
  const { settings, updateSettings, sessions, tasks, toggleTask, pet } = useApp();
  const now = useNow();
  const [editingGoal, setEditingGoal] = useState(false);

  const today = dayKey(now);
  const todayMinutes = minutesOn(sessions, today);
  const goal = settings.dailyGoal;
  const progress = percent(todayMinutes, goal);
  const streak = studyStreak(sessions);
  const stats = taskStats(tasks);
  const todaySessions = sessions.filter((s) => s.date === today).length;

  const upcoming = useMemo(
    () =>
      tasks
        .filter((t) => !t.completed)
        .sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999') || ['High', 'Medium', 'Low'].indexOf(a.priority) - ['High', 'Medium', 'Low'].indexOf(b.priority))
        .slice(0, 4),
    [tasks],
  );

  const message = useMemo(() => {
    const seed = now.getDate();
    if (progress >= 100) return pick(ENCOURAGEMENTS.goalReached, seed);
    if (progress >= 50) return pick(ENCOURAGEMENTS.halfway, seed);
    if (todayMinutes > 0) return pick(ENCOURAGEMENTS.started, seed);
    return pick(ENCOURAGEMENTS.notStarted, seed);
  }, [progress, todayMinutes, now]);

  const petInfo = pet.type ? PETS[pet.type] : null;

  return (
    <div className="dashboard">
      <section className="card hero">
        <div className="hero__text">
          <p className="hero__date">{formatLongDate(now)}</p>
          <h2 className="hero__greeting">
            {greetingFor(now)}
            {settings.name ? `, ${settings.name}` : ''} <span aria-hidden>👋</span>
          </h2>
          <p className="hero__message">{message}</p>
          <div className="row gap-sm wrap">
            <Link to="/timer" className="btn btn--primary">
              <Timer size={18} /> Start a focus session
            </Link>
            {petInfo && (
              <Link to="/pet" className="hero__pet" title={`${pet.name} is ${petMood(pet).label.toLowerCase()}`}>
                <span aria-hidden>{petInfo.emoji}</span> {pet.name} is {petMood(pet).label.toLowerCase()}
              </Link>
            )}
          </div>
        </div>
        {petInfo && (
          <div className={`hero__mascot hero__mascot--${pet.type}`} aria-label={`${pet.name}, your study buddy`}>
            <span className="hero__mascot-sparkle" aria-hidden>✦</span>
            <PetIllustration type={pet.type} className="hero__mascot-image" decorative />
            <span className="hero__mascot-ground" aria-hidden />
          </div>
        )}
        <div className="hero__ring">
          <ProgressRing value={progress / 100} size={168} stroke={14} label={`Daily progress ${progress}%`} color={progress >= 100 ? 'var(--mint-500)' : 'var(--lavender-500)'}>
            <strong className="ring-value">{progress}%</strong>
            <span className="ring-label">of daily goal</span>
          </ProgressRing>
          <span className="hero__ring-caption">
            {formatMinutes(todayMinutes)} / {formatMinutes(goal)}
          </span>
        </div>
      </section>

      <section className="stat-grid" aria-label="Today at a glance">
        <StatCard icon={Clock} label="Studied today" value={formatMinutes(todayMinutes)} hint={`${todaySessions} focus session${todaySessions === 1 ? '' : 's'}`} tone="lavender" />
        <StatCard icon={Target} label="Daily goal" value={formatMinutes(goal)} tone="pink">
          <button className="link-btn" onClick={() => setEditingGoal(true)}>
            <Pencil size={13} /> Edit goal
          </button>
        </StatCard>
        <StatCard icon={CheckCircle2} label="Tasks completed" value={stats.completed} hint={`${stats.completedToday} today · ${stats.percent}% of all`} tone="mint" />
        <StatCard icon={ListTodo} label="Pending tasks" value={stats.pending} hint={stats.overdue ? `${stats.overdue} overdue` : 'Nothing overdue 🎉'} tone="peach" />
        <StatCard icon={Flame} label="Study streak" value={`${streak} day${streak === 1 ? '' : 's'}`} hint={streak ? 'Keep it alive today!' : 'Study today to start one'} tone="blue" />
      </section>

      <section className="dashboard__split">
        <div className="card">
          <div className="card__header">
            <h3 className="card__title">
              <ListTodo size={18} aria-hidden /> Up next
            </h3>
            <Link to="/tasks" className="link-btn">
              All tasks <ArrowRight size={14} />
            </Link>
          </div>
          {upcoming.length ? (
            <div className="task-list">
              {upcoming.map((t) => (
                <TaskCard key={t.id} task={t} onToggle={toggleTask} compact />
              ))}
            </div>
          ) : (
            <EmptyState emoji="🧺" title={tasks.length ? 'All caught up!' : 'No tasks yet'} action={<Link to="/tasks" className="btn btn--ghost btn--sm">Add a task</Link>}>
              {tasks.length ? 'Every task is complete. Treat yourself to a break.' : 'Add your assignments and deadlines to see them here.'}
            </EmptyState>
          )}
        </div>
        <QuoteCard />
      </section>

      <section aria-label="Quick access">
        <h3 className="section-title">Quick access</h3>
        <div className="quick-grid">
          {QUICK_LINKS.map(({ to, label, desc, icon: Icon, tone }) => (
            <Link key={to} to={to} className={`quick-link tone-${tone}`}>
              <span className="quick-link__icon"><Icon size={20} aria-hidden /></span>
              <span>
                <strong>{label}</strong>
                <small>{desc}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {editingGoal && <GoalModal current={goal} onSave={(g) => updateSettings({ dailyGoal: g })} onClose={() => setEditingGoal(false)} />}
    </div>
  );
}
