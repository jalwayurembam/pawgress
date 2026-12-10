import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import usePersistentState from '../hooks/usePersistentState';
import { KEYS } from '../utils/storage';
import { MODES, durationMs, formatClock, nextBreak, playChime, remainingMs } from '../utils/timer';
import { useApp } from './AppContext';
import { useToast } from './ToastContext';

// The timer lives above the router so it keeps running while the student
// moves between pages, and it is persisted so a refresh doesn't lose it.

const TimerContext = createContext(null);

const INITIAL = {
  mode: 'focus',
  status: 'idle', // idle | running | paused
  endsAt: null,
  remaining: null,
  subject: '',
  plannedMinutes: null,
  cycleCount: 0, // focus blocks finished in the current cycle
};

export function TimerProvider({ children }) {
  const { settings, recordSession } = useApp();
  const notify = useToast();
  const [timer, setTimer] = usePersistentState(KEYS.timer, INITIAL);
  const [now, setNow] = useState(Date.now());
  const durations = settings.durations;

  // Keep the latest callbacks/settings in refs for the interval below.
  const latest = useRef({});
  latest.current = { timer, durations, settings, recordSession, notify };
  const finishingRef = useRef(null);

  const finish = useCallback(() => {
    const { timer: t, durations: d, settings: s, recordSession: record, notify: toast } = latest.current;
    if (finishingRef.current === t.endsAt) return; // guard against double firing
    finishingRef.current = t.endsAt;
    if (s.sound) playChime();

    if (t.mode === 'focus') {
      record({ subject: t.subject, minutes: t.plannedMinutes, endedAt: new Date(t.endsAt) });
      const cycleCount = t.cycleCount + 1;
      const breakMode = nextBreak(cycleCount, d);
      const auto = s.autoStartBreaks;
      setTimer({
        ...t,
        mode: breakMode,
        status: auto ? 'running' : 'idle',
        endsAt: auto ? Date.now() + durationMs(breakMode, d) : null,
        plannedMinutes: auto ? d[breakMode] : null,
        remaining: null,
        cycleCount: breakMode === 'long' ? 0 : cycleCount,
      });
      toast(`Focus session complete! ${t.plannedMinutes} min of ${t.subject} logged. Time for a ${MODES[breakMode].label.toLowerCase()}.`, 'celebrate', 6000);
    } else {
      setTimer({ ...t, mode: 'focus', status: 'idle', endsAt: null, remaining: null, plannedMinutes: null });
      toast('Break’s over — ready for another focus session?', 'info', 6000);
    }
  }, [setTimer]);

  // Tick while running; also catches a timer that expired while the tab was closed.
  useEffect(() => {
    if (timer.status !== 'running') return undefined;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= latest.current.timer.endsAt) finish();
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [timer.status, timer.endsAt, finish]);

  const remaining = timer.status === 'idle' ? durationMs(timer.mode, durations) : remainingMs(timer, now);
  const total = timer.status === 'idle' || !timer.plannedMinutes ? durationMs(timer.mode, durations) : timer.plannedMinutes * 60000;

  // Show the countdown in the browser tab.
  useEffect(() => {
    document.title = timer.status === 'running' ? `${formatClock(remaining)} · ${MODES[timer.mode].label} – StudyNest` : 'StudyNest';
  }, [remaining, timer.status, timer.mode]);

  const start = useCallback(() => {
    setTimer((t) => {
      if (t.status === 'running') return t;
      if (t.mode === 'focus' && !t.subject) return t;
      if (t.status === 'paused') return { ...t, status: 'running', endsAt: Date.now() + t.remaining, remaining: null };
      const planned = latest.current.durations[t.mode];
      return { ...t, status: 'running', endsAt: Date.now() + planned * 60000, plannedMinutes: planned, remaining: null };
    });
    setNow(Date.now());
  }, [setTimer]);

  const pause = useCallback(
    () => setTimer((t) => (t.status === 'running' ? { ...t, status: 'paused', remaining: Math.max(0, t.endsAt - Date.now()), endsAt: null } : t)),
    [setTimer],
  );

  const reset = useCallback(
    () => setTimer((t) => ({ ...t, status: 'idle', endsAt: null, remaining: null, plannedMinutes: null })),
    [setTimer],
  );

  const switchMode = useCallback(
    (mode) => setTimer((t) => ({ ...t, mode, status: 'idle', endsAt: null, remaining: null, plannedMinutes: null })),
    [setTimer],
  );

  const setSubject = useCallback((subject) => setTimer((t) => ({ ...t, subject })), [setTimer]);

  const value = {
    ...timer,
    remaining,
    total,
    progress: total ? 1 - remaining / total : 0,
    start,
    pause,
    reset,
    switchMode,
    setSubject,
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimer() {
  return useContext(TimerContext);
}
