import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BarChart3, CalendarRange, CheckCircle2, Clock, PieChart as PieIcon, TrendingUp, Trophy } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import ProgressBar from '../components/ProgressBar';
import { DailyStudyChart, SubjectChart, WeeklyTrendChart, makeSubjectColor } from '../components/ProgressChart';
import { useApp } from '../context/AppContext';
import { dayKey, formatMinutes, formatShortDate, parseDayKey } from '../utils/date';
import { bestDay, dailySeries, minutesBySubject, minutesOn, mostProductiveWeekday, percent, taskStats, totalMinutes, weeklySeries } from '../utils/statistics';

const RANGES = [7, 14, 30];

export default function Analytics() {
  const { sessions, tasks, settings } = useApp();
  const [range, setRange] = useState(7);
  const goal = settings.dailyGoal;

  const daily = useMemo(() => dailySeries(sessions, range, goal), [sessions, range, goal]);
  const last7 = useMemo(() => dailySeries(sessions, 7, goal), [sessions, goal]);
  const weekly = useMemo(() => weeklySeries(sessions, 6), [sessions]);
  const bySubject = useMemo(() => minutesBySubject(sessions), [sessions]);
  const colorFor = useMemo(() => {
    const present = new Set(sessions.map((s) => s.subject));
    const known = settings.subjects.filter((s) => present.has(s));
    const extra = [...present].filter((s) => !settings.subjects.includes(s)).sort();
    return makeSubjectColor([...known, ...extra]);
  }, [sessions, settings.subjects]);

  const todayMinutes = minutesOn(sessions, dayKey());
  const weekMinutes = last7.reduce((s, d) => s + d.minutes, 0);
  const dailyPct = percent(todayMinutes, goal);
  const weeklyPct = percent(weekMinutes, goal * 7);
  const goalDays = last7.filter((d) => d.goalMet).length;
  const tStats = taskStats(tasks);
  const topWeekday = mostProductiveWeekday(sessions);
  const top = bestDay(sessions);
  const rangeTotal = daily.reduce((s, d) => s + d.minutes, 0);
  const activeDays = daily.filter((d) => d.minutes > 0).length;

  if (!sessions.length) {
    return (
      <>
        <PageHeader title="Productivity Analytics" subtitle="Insights from your recorded study sessions." />
        <div className="card">
          <EmptyState emoji="📊" title="No study data yet" action={<Link to="/timer" className="btn btn--primary btn--sm">Start a focus session</Link>}>
            Charts appear here as soon as you complete your first focus session. Every number is calculated from your real sessions.
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Productivity Analytics" subtitle="Every chart is calculated from your recorded study sessions and tasks." />

      <section className="stat-grid">
        <StatCard icon={Clock} label="Daily productivity" value={`${dailyPct}%`} hint={`${formatMinutes(todayMinutes)} of ${formatMinutes(goal)} today`} tone="lavender">
          <ProgressBar value={dailyPct} label="Daily productivity" />
        </StatCard>
        <StatCard icon={CalendarRange} label="Weekly productivity" value={`${weeklyPct}%`} hint={`${formatMinutes(weekMinutes)} in 7 days · goal met ${goalDays}/7`} tone="blue">
          <ProgressBar value={weeklyPct} tone="blue" label="Weekly productivity" />
        </StatCard>
        <StatCard icon={CheckCircle2} label="Tasks completed" value={tStats.completed} hint={`${tStats.percent}% of ${tStats.total} tasks`} tone="mint" />
        <StatCard icon={Trophy} label="Most productive day" value={topWeekday?.day ?? '—'} hint={topWeekday ? `${formatMinutes(topWeekday.minutes)} studied on ${topWeekday.day}s` : ''} tone="peach" />
        <StatCard icon={Award} label="Best single day" value={top ? formatMinutes(top.minutes) : '—'} hint={top ? formatShortDate(parseDayKey(top.key)) : ''} tone="pink" />
      </section>

      <section className="card chart-card">
        <div className="card__header">
          <div>
            <h3 className="card__title"><BarChart3 size={18} aria-hidden /> Daily study time</h3>
            <p className="muted small">
              {formatMinutes(rangeTotal)} over {range} days · {activeDays} active day{activeDays === 1 ? '' : 's'} · avg {formatMinutes(rangeTotal / range)}/day
            </p>
          </div>
          <div className="segmented segmented--sm" role="tablist" aria-label="Date range">
            {RANGES.map((r) => (
              <button key={r} role="tab" aria-selected={range === r} className={`segmented__item ${range === r ? 'is-active' : ''}`} onClick={() => setRange(r)}>
                {r}d
              </button>
            ))}
          </div>
        </div>
        <DailyStudyChart data={daily} goal={goal} />
        <p className="chart-note"><span className="legend-line" aria-hidden /> Dashed line = your daily goal ({formatMinutes(goal)})</p>
      </section>

      <div className="grid-2 analytics-grid">
        <section className="card chart-card">
          <div className="card__header">
            <div>
              <h3 className="card__title"><TrendingUp size={18} aria-hidden /> Weekly productivity</h3>
              <p className="muted small">Total hours per week (Mon–Sun), last 6 weeks</p>
            </div>
          </div>
          <WeeklyTrendChart data={weekly} />
        </section>
        <section className="card chart-card">
          <div className="card__header">
            <div>
              <h3 className="card__title"><PieIcon size={18} aria-hidden /> Study time by subject</h3>
              <p className="muted small">All recorded sessions · {formatMinutes(totalMinutes(sessions))}</p>
            </div>
          </div>
          <SubjectChart data={bySubject} colorFor={colorFor} />
        </section>
      </div>
    </>
  );
}
