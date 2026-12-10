# StudyNest 🌸 – Student Productivity Tracker

A cozy, pastel productivity app for students, built with React + Vite. Everything is stored in your browser's LocalStorage, so there's no backend to set up.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Requires Node.js 18+.

## Features

| Page | What it does |
|---|---|
| **Dashboard** | Time-of-day greeting, date, daily goal ring, today's study time, completed/pending tasks, study streak, quote of the day, upcoming tasks, quick links |
| **Study Timer** | Pomodoro with 25/5/15 defaults (customizable), subject selection, start/pause/reset/skip. Keeps running across pages and refreshes. Completed focus blocks are logged automatically |
| **Tasks** | Add, edit, delete and complete tasks with subject, deadline and priority. Filter (all/pending/completed), search, sort, completion progress |
| **Analytics** | Daily study chart (7/14/30 days) against your goal, weekly trend, time by subject, daily & weekly productivity %, most productive weekday, best day |
| **Habits** | Custom habits with emoji, a tappable week view, current and best streaks, weekly progress, and a monthly consistency calendar |
| **Motivation** | Encouragement based on today's progress, a shuffleable quote, 3 daily challenges with coin rewards, 13 achievement badges |
| **Study Buddy** | Adopt a cat, puppy, bunny, panda or hamster. Earn coins by studying, finishing tasks and keeping habits, then spend them on food and toys. Happiness and fullness drop slowly over time, and the pet's mood changes with them |

### Sample data
On first launch you can **start fresh** or **explore with sample data**. Sample records are flagged `demo: true`, shown with a **Sample** tag, and a banner lets you remove all of them in one click. Your own records are never touched. You can also load or clear sample data from **Settings** (the gear icon).

## Project structure

```
src/
  components/   Reusable UI (Sidebar, Navbar, StatCard, PomodoroTimer, TaskCard,
                ProgressChart, QuoteCard, HabitCard, HabitCalendar, Modal, …)
  context/      AppContext (data + actions), TimerContext, ToastContext
  hooks/        usePersistentState, useNow
  pages/        Dashboard, StudyTimer, Tasks, Analytics, Habits, Motivation, VirtualPet
  utils/        storage, timer, statistics, date, pet, achievements,
                challenges, quotes, sampleData, validation
  styles/       global.css, components.css, dashboard.css, pages.css
```

All statistics are calculated in `utils/statistics.js` from recorded sessions, tasks and habits.
