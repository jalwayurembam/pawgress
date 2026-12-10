// Thin, safe wrapper around localStorage. Every key is namespaced so
// StudyNest never collides with other apps on the same origin.
const PREFIX = 'studynest:';

export const KEYS = {
  initialized: 'initialized',
  settings: 'settings',
  sessions: 'sessions',
  tasks: 'tasks',
  habits: 'habits',
  pet: 'pet',
  timer: 'timer',
  claimedChallenges: 'claimedChallenges',
  celebrations: 'celebrations',
};

export function load(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode) – the app keeps working in memory.
  }
}

export function remove(key) {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export function clearAll() {
  Object.values(KEYS).forEach(remove);
}

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
