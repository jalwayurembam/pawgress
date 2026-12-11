// Badges are computed from real records every render, so they can never
// drift out of sync with the data.
import { totalMinutes, minutesByDay, longestStreak, habitStreak } from './statistics';

export const ACHIEVEMENTS = [
  { id: 'first-session', icon: 'Sprout', title: 'First Sprout', description: 'Complete your first focus session', target: 1, metric: (c) => c.sessions.length },
  { id: 'hours-5', icon: 'Clock', title: 'Warming Up', description: 'Study for 5 hours in total', target: 300, metric: (c) => totalMinutes(c.sessions), unit: 'min' },
  { id: 'hours-25', icon: 'Hourglass', title: 'Deep Diver', description: 'Study for 25 hours in total', target: 1500, metric: (c) => totalMinutes(c.sessions), unit: 'min' },
  { id: 'marathon', icon: 'Mountain', title: 'Marathon Mind', description: 'Study 2 hours in a single day', target: 120, metric: (c) => Math.max(0, ...Object.values(minutesByDay(c.sessions))), unit: 'min' },
  { id: 'goal-day', icon: 'Target', title: 'Bullseye', description: 'Reach your daily study goal', target: 1, metric: (c) => Object.values(minutesByDay(c.sessions)).filter((m) => m >= c.goal).length },
  { id: 'streak-3', icon: 'Flame', title: 'On a Roll', description: 'Study 3 days in a row', target: 3, metric: (c) => longestStreak(c.sessions.map((s) => s.date)) },
  { id: 'streak-7', icon: 'Zap', title: 'Unstoppable', description: 'Study 7 days in a row', target: 7, metric: (c) => longestStreak(c.sessions.map((s) => s.date)) },
  { id: 'tasks-1', icon: 'CheckCircle2', title: 'Ticked Off', description: 'Complete your first task', target: 1, metric: (c) => c.tasks.filter((t) => t.completed).length },
  { id: 'tasks-10', icon: 'ListChecks', title: 'Task Tamer', description: 'Complete 10 tasks', target: 10, metric: (c) => c.tasks.filter((t) => t.completed).length },
  { id: 'habit-7', icon: 'CalendarHeart', title: 'Habit Hero', description: 'Keep any habit going 7 days straight', target: 7, metric: (c) => Math.max(0, ...c.habits.map((h) => longestStreak(Object.keys(h.log || {})))) },
  { id: 'early-bird', icon: 'Sunrise', title: 'Early Bird', description: 'Finish a focus session before 8 AM', target: 1, metric: (c) => c.sessions.filter((s) => new Date(s.endedAt).getHours() < 8).length },
  { id: 'night-owl', icon: 'Moon', title: 'Night Owl', description: 'Finish a focus session after 10 PM', target: 1, metric: (c) => c.sessions.filter((s) => new Date(s.endedAt).getHours() >= 22).length },
  { id: 'pet-pal', icon: 'PawPrint', title: 'Best Friends', description: 'Adopt a study buddy pet', target: 1, metric: (c) => (c.pet.type ? 1 : 0) },
];

export function evaluateAchievements(ctx) {
  return ACHIEVEMENTS.map((a) => {
    const value = a.metric(ctx);
    return { ...a, value, unlocked: value >= a.target, progress: Math.min(100, Math.round((value / a.target) * 100)) };
  });
}

export { habitStreak };
