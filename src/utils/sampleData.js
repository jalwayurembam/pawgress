// Realistic demo records for first-time exploration. Every record carries
// `demo: true`, is labelled "Sample" in the UI, and can be removed in one
// click without touching anything the student recorded themselves.
import { dayKey, addDays } from './date';
import { uid } from './storage';

const SUBJECTS = ['Mathematics', 'Physics', 'Literature', 'History', 'Chemistry'];

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildSampleData(now = new Date()) {
  const rand = rng(20261209);
  const sessions = [];

  for (let back = 20; back >= 0; back--) {
    const day = addDays(now, -back);
    // Leave a few rest days so the charts look like real life.
    if (back !== 0 && rand() < 0.18) continue;
    const count = back === 0 ? 2 : 1 + Math.floor(rand() * 4);
    let hour = 8 + Math.floor(rand() * 4);
    for (let i = 0; i < count; i++) {
      const minutes = rand() < 0.75 ? 25 : 50;
      const end = new Date(day);
      end.setHours(hour, Math.floor(rand() * 50), 0, 0);
      if (back === 0 && end > now) end.setTime(now.getTime() - (count - i) * 30 * 60000);
      hour += 1 + Math.floor(rand() * 3);
      sessions.push({
        id: uid(),
        subject: SUBJECTS[Math.floor(rand() * SUBJECTS.length)],
        minutes,
        date: dayKey(end),
        endedAt: end.toISOString(),
        demo: true,
      });
    }
  }

  const d = (n) => dayKey(addDays(now, n));
  const at = (n) => addDays(now, n).toISOString();
  const tasks = [
    { title: 'Problem set 4 – integration by parts', subject: 'Mathematics', deadline: d(2), priority: 'High', completed: false },
    { title: 'Read chapters 5–6 of “Pride and Prejudice”', subject: 'Literature', deadline: d(4), priority: 'Medium', completed: false },
    { title: 'Lab report: titration experiment', subject: 'Chemistry', deadline: d(1), priority: 'High', completed: false },
    { title: 'Flashcards for the French Revolution', subject: 'History', deadline: d(6), priority: 'Low', completed: false },
    { title: 'Kinematics practice questions', subject: 'Physics', deadline: d(-1), priority: 'Medium', completed: true, completedAt: at(-1) },
    { title: 'Outline persuasive essay', subject: 'Literature', deadline: d(-3), priority: 'Medium', completed: true, completedAt: at(-3) },
    { title: 'Review lecture notes on limits', subject: 'Mathematics', deadline: d(0), priority: 'Low', completed: true, completedAt: now.toISOString() },
  ].map((t, i) => ({ id: uid(), createdAt: at(-7 + i), completedAt: null, rewarded: true, demo: true, ...t }));

  const habitDefs = [
    { name: 'Drink 8 glasses of water', emoji: '💧', chance: 0.8 },
    { name: 'Review flashcards', emoji: '🗂️', chance: 0.65 },
    { name: 'Read for 20 minutes', emoji: '📖', chance: 0.55 },
  ];
  const habits = habitDefs.map(({ chance, ...h }) => {
    const log = {};
    for (let back = 34; back >= 1; back--) if (rand() < chance) log[d(-back)] = true;
    return { id: uid(), ...h, createdAt: at(-35), log, rewardedDays: Object.keys(log), demo: true };
  });

  return { sessions, tasks, habits, subjects: SUBJECTS };
}
