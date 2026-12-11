import { LayoutDashboard, Timer, ListTodo, BarChart3, CalendarCheck, Sparkles, PawPrint, Calculator } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/timer', label: 'Study Timer', icon: Timer },
  { to: '/tasks', label: 'Tasks', icon: ListTodo },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/habits', label: 'Habits', icon: CalendarCheck },
  { to: '/motivation', label: 'Motivation', icon: Sparkles },
  { to: '/pet', label: 'Study Buddy', icon: PawPrint },
  { to: '/exam-panic-calculator', label: 'Exam Panic Calculator', icon: Calculator },
];
