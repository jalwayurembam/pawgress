import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';

// Secondary pages are code-split so the first load stays light
// (Recharts, for example, is only downloaded when Analytics opens).
const StudyTimer = lazy(() => import('./pages/StudyTimer'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Habits = lazy(() => import('./pages/Habits'));
const Motivation = lazy(() => import('./pages/Motivation'));
const VirtualPet = lazy(() => import('./pages/VirtualPet'));
const ExamPanicCalculator = lazy(() => import('./pages/ExamPanicCalculatorPage'));

function PageLoader() {
  return (
    <div className="page-loader" role="status">
      <span aria-hidden>🌸</span>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

const page = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="timer" element={page(StudyTimer)} />
        <Route path="tasks" element={page(Tasks)} />
        <Route path="analytics" element={page(Analytics)} />
        <Route path="habits" element={page(Habits)} />
        <Route path="motivation" element={page(Motivation)} />
        <Route path="pet" element={page(VirtualPet)} />
        <Route path="exam-panic-calculator" element={page(ExamPanicCalculator)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
