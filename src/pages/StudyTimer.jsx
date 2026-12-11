import { useState } from 'react';
import { BookOpen, Clock, History, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PomodoroTimer from '../components/PomodoroTimer';
import TimerSettings from '../components/TimerSettings';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import SampleTag from '../components/SampleTag';
import ConfirmDialog from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { dayKey, formatMinutes } from '../utils/date';
import { minutesOn, totalMinutes } from '../utils/statistics';

export default function StudyTimer() {
  const { sessions, deleteSession } = useApp();
  const [removing, setRemoving] = useState(null);
  const today = dayKey();
  const todaySessions = sessions.filter((s) => s.date === today).sort((a, b) => b.endedAt.localeCompare(a.endedAt));
  const recent = todaySessions.length ? todaySessions : [...sessions].sort((a, b) => b.endedAt.localeCompare(a.endedAt)).slice(0, 5);

  return (
    <>
      <PageHeader title="Study Timer" subtitle="Focus in calm, timed blocks. Completed focus sessions are logged automatically." />
      <div className="timer-layout">
        <PomodoroTimer />
        <div className="stack">
          <div className="stat-grid stat-grid--2">
            <StatCard icon={Clock} label="Today" value={formatMinutes(minutesOn(sessions, today))} hint={`${todaySessions.length} session${todaySessions.length === 1 ? '' : 's'}`} tone="lavender" />
            <StatCard icon={BookOpen} label="All-time study" value={formatMinutes(totalMinutes(sessions))} hint={`${sessions.length} sessions`} tone="blue" />
          </div>
          <div className="card">
            <div className="card__header">
              <h3 className="card__title"><History size={18} aria-hidden /> {todaySessions.length ? 'Today’s sessions' : 'Recent sessions'}</h3>
            </div>
            {recent.length ? (
              <ul className="session-list">
                {recent.map((s) => (
                  <li key={s.id}>
                    <span className="session-list__dot" aria-hidden />
                    <span className="session-list__subject">{s.subject} {s.demo && <SampleTag />}</span>
                    <span className="muted">
                      {new Date(s.endedAt).toLocaleString(undefined, s.date === today ? { hour: 'numeric', minute: '2-digit' } : { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </span>
                    <strong>{formatMinutes(s.minutes)}</strong>
                    <button className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => setRemoving(s)} aria-label={`Delete ${s.subject} session`}>
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState emoji="⏳" title="No sessions yet">Finish your first focus block and it will appear here.</EmptyState>
            )}
          </div>
          <TimerSettings />
        </div>
      </div>
      {removing && (
        <ConfirmDialog
          title="Delete session?"
          message={`Remove the ${formatMinutes(removing.minutes)} ${removing.subject} session from your records? Statistics will update.`}
          onConfirm={() => deleteSession(removing.id)}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
