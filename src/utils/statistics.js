// Every number shown in StudyNest is derived here from the recorded
// sessions, tasks and habits – nothing is hard-coded.
import { dayKey, lastNDays, parseDayKey, WEEKDAY_SHORT, WEEKDAY_LONG, addDays, weekDays } from './date';

export function minutesOn(sessions, key) {
  return sessions.reduce((sum, s) => (s.date === key ? sum + s.minutes : sum), 0);
}

export function totalMinutes(sessions) {
  return sessions.reduce((sum, s) => sum + s.minutes, 0);
}

export function minutesByDay(sessions) {
  const map = {};
  for (const s of sessions) map[s.date] = (map[s.date] || 0) + s.minutes;
  return map;
}

/** Series for the last `n` days, oldest first. */
export function dailySeries(sessions, n = 7, goal = 0) {
  const byDay = minutesByDay(sessions);
  return lastNDays(n).map((d) => {
    const key = dayKey(d);
    const minutes = byDay[key] || 0;
    return {
      key,
      label: n <= 7 ? WEEKDAY_SHORT[d.getDay()] : `${d.getMonth() + 1}/${d.getDate()}`,
      fullLabel: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
      minutes,
      hours: +(minutes / 60).toFixed(2),
      goalMet: goal > 0 && minutes >= goal,
    };
  });
}

/** Total study minutes per week for the last `n` weeks (Mon–Sun). */
export function weeklySeries(sessions, n = 6) {
  const byDay = minutesByDay(sessions);
  const thisWeekStart = weekDays()[0];
  return Array.from({ length: n }, (_, i) => {
    const start = addDays(thisWeekStart, (i - (n - 1)) * 7);
    let minutes = 0;
    for (let d = 0; d < 7; d++) minutes += byDay[dayKey(addDays(start, d))] || 0;
    return {
      label: i === n - 1 ? 'This wk' : `${start.getMonth() + 1}/${start.getDate()}`,
      fullLabel: `Week of ${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
      minutes,
      hours: +(minutes / 60).toFixed(1),
    };
  });
}

export function minutesBySubject(sessions) {
  const map = {};
  for (const s of sessions) map[s.subject] = (map[s.subject] || 0) + s.minutes;
  return Object.entries(map)
    .map(([subject, minutes]) => ({ subject, minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}

/**
 * Consecutive days (ending today, or yesterday if today has no study yet)
 * with at least one recorded session.
 */
export function studyStreak(sessions) {
  const days = new Set(sessions.map((s) => s.date));
  return streakFromSet(days);
}

export function streakFromSet(days, today = new Date()) {
  let cursor = new Date(today);
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(dayKeys) {
  const sorted = [...new Set(dayKeys)].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const key of sorted) {
    const d = parseDayKey(key);
    run = prev && Math.round((d - prev) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function percent(value, target) {
  if (!target) return 0;
  return Math.min(100, Math.round((value / target) * 100));
}

/** Weekday with the highest total study time across all records. */
export function mostProductiveWeekday(sessions) {
  if (!sessions.length) return null;
  const totals = Array(7).fill(0);
  for (const s of sessions) totals[parseDayKey(s.date).getDay()] += s.minutes;
  const best = totals.indexOf(Math.max(...totals));
  return { day: WEEKDAY_LONG[best], minutes: totals[best] };
}

/** Single calendar date with the most study time. */
export function bestDay(sessions) {
  const entries = Object.entries(minutesByDay(sessions));
  if (!entries.length) return null;
  const [key, minutes] = entries.sort((a, b) => b[1] - a[1])[0];
  return { key, minutes };
}

export function taskStats(tasks) {
  const completed = tasks.filter((t) => t.completed).length;
  const today = dayKey();
  return {
    total: tasks.length,
    completed,
    pending: tasks.length - completed,
    overdue: tasks.filter((t) => !t.completed && t.deadline && t.deadline < today).length,
    completedToday: tasks.filter((t) => t.completed && t.completedAt && dayKey(t.completedAt) === today).length,
    percent: percent(completed, tasks.length),
  };
}

export function habitStreak(habit) {
  return streakFromSet(new Set(Object.keys(habit.log || {})));
}

export function habitsDoneOn(habits, key) {
  return habits.filter((h) => h.log?.[key]).length;
}
