import { useState } from 'react';
import { Pause, Play, Plus, RotateCcw, SkipForward } from 'lucide-react';
import ProgressRing from './ProgressRing';
import { useTimer } from '../context/TimerContext';
import { useApp } from '../context/AppContext';
import { MODES, formatClock } from '../utils/timer';

const RING_COLOR = { focus: 'var(--lavender-500)', short: 'var(--mint-500)', long: 'var(--blue-500)' };

export default function PomodoroTimer() {
  const timer = useTimer();
  const { settings, addSubject } = useApp();
  const [adding, setAdding] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [error, setError] = useState('');
  const locked = timer.status !== 'idle';
  const needsSubject = timer.mode === 'focus' && !timer.subject;

  const saveSubject = (e) => {
    e.preventDefault();
    const clean = newSubject.trim();
    if (clean.length < 2) return setError('Subject needs at least 2 characters.');
    if (clean.length > 30) return setError('Keep it under 30 characters.');
    addSubject(clean);
    timer.setSubject(clean);
    setNewSubject('');
    setAdding(false);
    setError('');
  };

  return (
    <div className={`card pomodoro mode-${timer.mode}`}>
      <div className="segmented" role="tablist" aria-label="Timer mode">
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            role="tab"
            aria-selected={timer.mode === key}
            className={`segmented__item ${timer.mode === key ? 'is-active' : ''}`}
            onClick={() => timer.switchMode(key)}
            disabled={timer.status === 'running'}
            title={timer.status === 'running' ? 'Pause or reset the timer to switch modes' : undefined}
          >
            {m.label} <small>{settings.durations[key]}m</small>
          </button>
        ))}
      </div>

      <ProgressRing value={timer.progress} size={260} stroke={14} color={RING_COLOR[timer.mode]} label={`${formatClock(timer.remaining)} remaining`}>
        <span className="pomodoro__time" aria-live="off">{formatClock(timer.remaining)}</span>
        <span className="pomodoro__state">
          {timer.status === 'running' ? (timer.mode === 'focus' ? `Focusing on ${timer.subject}` : 'Enjoy your break ☕') : timer.status === 'paused' ? 'Paused' : 'Ready'}
        </span>
      </ProgressRing>

      {timer.mode === 'focus' && (
        <div className="pomodoro__subject">
          <label htmlFor="timer-subject">Subject</label>
          {!adding ? (
            <div className="row gap-sm">
              <select id="timer-subject" value={timer.subject} onChange={(e) => timer.setSubject(e.target.value)} disabled={locked}>
                <option value="">Choose a subject…</option>
                {settings.subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button className="icon-btn icon-btn--soft" onClick={() => setAdding(true)} disabled={locked} aria-label="Add a new subject">
                <Plus size={18} />
              </button>
            </div>
          ) : (
            <form className="row gap-sm" onSubmit={saveSubject} noValidate>
              <input autoFocus value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="e.g. Biology" maxLength={40} aria-label="New subject name" />
              <button className="btn btn--primary btn--sm" type="submit">Add</button>
              <button className="btn btn--ghost btn--sm" type="button" onClick={() => { setAdding(false); setError(''); }}>Cancel</button>
            </form>
          )}
          {error && <span className="field__error">{error}</span>}
        </div>
      )}

      <div className="pomodoro__controls">
        <button className="btn btn--ghost btn--round" onClick={timer.reset} disabled={timer.status === 'idle'} aria-label="Reset timer">
          <RotateCcw size={20} />
        </button>
        {timer.status === 'running' ? (
          <button className="btn btn--primary btn--xl" onClick={timer.pause}>
            <Pause size={22} /> Pause
          </button>
        ) : (
          <button className="btn btn--primary btn--xl" onClick={timer.start} disabled={needsSubject}>
            <Play size={22} /> {timer.status === 'paused' ? 'Resume' : 'Start'}
          </button>
        )}
        <button
          className="btn btn--ghost btn--round"
          onClick={() => timer.switchMode('focus')}
          disabled={timer.mode === 'focus'}
          aria-label="Skip break"
          title="Skip break"
        >
          <SkipForward size={20} />
        </button>
      </div>
      {needsSubject && <p className="field__hint center">Pick a subject to start focusing.</p>}
      <p className="pomodoro__cycle">
        {Array.from({ length: settings.durations.longEvery }, (_, i) => (
          <span key={i} className={`cycle-dot ${i < timer.cycleCount ? 'is-done' : ''}`} aria-hidden />
        ))}
        <span className="sr-only">{timer.cycleCount} of {settings.durations.longEvery} focus sessions until a long break</span>
      </p>
    </div>
  );
}
