// Three daily challenges are chosen deterministically from the date, and
// their progress is measured from today's real records.
import { dayKey } from './date';
import { minutesOn } from './statistics';

const POOL = [
  { id: 'study-45', text: 'Study for 45 minutes', target: 45, reward: 10, measure: (c) => minutesOn(c.sessions, c.today) },
  { id: 'study-90', text: 'Study for 90 minutes', target: 90, reward: 18, measure: (c) => minutesOn(c.sessions, c.today) },
  { id: 'pomo-2', text: 'Complete 2 focus sessions', target: 2, reward: 10, measure: (c) => c.todaySessions.length },
  { id: 'pomo-4', text: 'Complete 4 focus sessions', target: 4, reward: 18, measure: (c) => c.todaySessions.length },
  { id: 'task-1', text: 'Finish 1 task', target: 1, reward: 8, measure: (c) => c.tasksDoneToday },
  { id: 'task-3', text: 'Finish 3 tasks', target: 3, reward: 15, measure: (c) => c.tasksDoneToday },
  { id: 'subjects-2', text: 'Study 2 different subjects', target: 2, reward: 12, measure: (c) => new Set(c.todaySessions.map((s) => s.subject)).size },
  { id: 'habits-2', text: 'Check off 2 habits', target: 2, reward: 8, measure: (c) => c.habits.filter((h) => h.log?.[c.today]).length },
  { id: 'morning', text: 'Finish a focus session before noon', target: 1, reward: 12, measure: (c) => c.todaySessions.filter((s) => new Date(s.endedAt).getHours() < 12).length },
];

function seededShuffle(list, seed) {
  const arr = [...list];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function dailyChallenges({ sessions, tasks, habits }, date = new Date()) {
  const today = dayKey(date);
  const seed = Number(today.replaceAll('-', ''));
  const ctx = {
    today,
    sessions,
    habits,
    todaySessions: sessions.filter((s) => s.date === today),
    tasksDoneToday: tasks.filter((t) => t.completed && t.completedAt && dayKey(t.completedAt) === today).length,
  };
  // Avoid picking two variants of the same kind (e.g. study-45 and study-90).
  const picked = [];
  const kinds = new Set();
  for (const c of seededShuffle(POOL, seed)) {
    const kind = c.id.split('-')[0];
    if (kinds.has(kind)) continue;
    kinds.add(kind);
    picked.push(c);
    if (picked.length === 3) break;
  }
  return picked.map((c) => {
    const value = c.measure(ctx);
    return { ...c, key: `${today}:${c.id}`, value: Math.min(value, c.target), done: value >= c.target };
  });
}
