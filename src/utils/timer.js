// Pomodoro timer maths. The running timer stores an absolute `endsAt`
// timestamp instead of counting ticks, so it stays accurate when the tab is
// throttled in the background and survives page refreshes.

export const MODES = {
  focus: { label: 'Focus', settingKey: 'focus' },
  short: { label: 'Short break', settingKey: 'short' },
  long: { label: 'Long break', settingKey: 'long' },
};

export const DEFAULT_DURATIONS = { focus: 25, short: 5, long: 15, longEvery: 4 };

export const DURATION_LIMITS = {
  focus: { min: 1, max: 120 },
  short: { min: 1, max: 30 },
  long: { min: 1, max: 60 },
  longEvery: { min: 2, max: 8 },
};

export function durationMs(mode, durations) {
  return durations[MODES[mode].settingKey] * 60 * 1000;
}

export function remainingMs(timer, now = Date.now()) {
  if (timer.status === 'running') return Math.max(0, timer.endsAt - now);
  return timer.remaining;
}

export function formatClock(ms) {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Which break follows a finished focus block. */
export function nextBreak(completedFocusCount, durations) {
  return completedFocusCount > 0 && completedFocusCount % durations.longEvery === 0 ? 'long' : 'short';
}

export function validateDurations(values) {
  const errors = {};
  for (const [key, { min, max }] of Object.entries(DURATION_LIMITS)) {
    const n = Number(values[key]);
    if (!Number.isInteger(n) || n < min || n > max) {
      errors[key] = `Enter a whole number from ${min} to ${max}.`;
    }
  }
  return errors;
}

/** A soft two-note chime generated with WebAudio (no audio files needed). */
export function playChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [523.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.22;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1);
    });
    setTimeout(() => ctx.close(), 1600);
  } catch {
    /* audio unavailable */
  }
}
