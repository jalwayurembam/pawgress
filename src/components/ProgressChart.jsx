import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMinutes } from '../utils/date';

// Chart colours. Bars & areas use one hue (magnitude); subjects use a fixed
// categorical order that is assigned by subject identity, never by rank.
export const CHART = {
  bar: 'var(--theme-primary)',
  barMuted: 'var(--theme-secondary)',
  goal: 'var(--theme-accent)',
  grid: 'var(--theme-border)',
  axis: 'var(--theme-muted)',
};

// Order validated for colour-blind separation (worst adjacent ΔE 7.5, with
// slice gaps + a labelled legend table as secondary encoding).
export const SUBJECT_COLORS = ['var(--theme-primary)', 'var(--theme-secondary)', 'var(--theme-accent)', 'var(--lavender-300)', 'var(--peach-300)', 'var(--mint-300)'];
export const OTHER_COLOR = 'var(--theme-border)';

const axisProps = { tick: { fill: CHART.axis, fontSize: 12 }, axisLine: false, tickLine: false };

function ChartTooltip({ active, payload, formatter }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip__label">{p.payload.fullLabel || p.payload.subject}</span>
      <strong>{formatter ? formatter(p.value, p.payload) : p.value}</strong>
    </div>
  );
}

/** Daily study minutes as bars, with the daily goal as a dashed reference. */
export function DailyStudyChart({ data, goal, height = 240 }) {
  const max = Math.max(goal || 0, ...data.map((d) => d.minutes), 30);
  const step = max <= 60 ? 15 : max <= 180 ? 30 : max <= 360 ? 60 : 120;
  const ticks = Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 12, right: 8, left: -12, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey="label" {...axisProps} interval="preserveStartEnd" minTickGap={8} />
          <YAxis {...axisProps} domain={[0, ticks.at(-1)]} ticks={ticks} tickFormatter={(v) => (v >= 60 ? `${+(v / 60).toFixed(1)}h` : `${v}m`)} width={48} />
          <Tooltip cursor={{ fill: 'rgba(143,120,217,0.08)' }} content={<ChartTooltip formatter={(v, p) => `${formatMinutes(v)}${p.goalMet ? ' · goal met 🎯' : ''}`} />} />
          {goal > 0 && <ReferenceLine y={goal} stroke={CHART.goal} strokeDasharray="5 5" strokeWidth={1.5} label={{ value: 'Goal', position: 'insideTopRight', fill: CHART.goal, fontSize: 11 }} />}
          <Bar dataKey="minutes" radius={[4, 4, 0, 0]} maxBarSize={28}>
            {data.map((d) => (
              <Cell key={d.key} fill={d.minutes ? CHART.bar : CHART.barMuted} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Weekly totals as a soft area trend. */
export function WeeklyTrendChart({ data, height = 240 }) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="weekFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.bar} stopOpacity={0.35} />
              <stop offset="100%" stopColor={CHART.bar} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis {...axisProps} tickFormatter={(v) => `${v}h`} width={44} allowDecimals={false} />
          <Tooltip cursor={{ stroke: CHART.bar, strokeDasharray: '3 3' }} content={<ChartTooltip formatter={(v, p) => formatMinutes(p.minutes)} />} />
          <Area type="monotone" dataKey="hours" stroke={CHART.bar} strokeWidth={2} fill="url(#weekFill)" dot={{ r: 4, fill: CHART.bar, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Study time by subject: donut + legend table. Shows the top five subjects
 * and folds the rest into "Other".
 */
export function SubjectChart({ data, colorFor, height = 220 }) {
  const top = data.slice(0, 5);
  const rest = data.slice(5).reduce((s, d) => s + d.minutes, 0);
  const rows = rest ? [...top, { subject: 'Other', minutes: rest, other: true }] : top;
  const total = rows.reduce((s, d) => s + d.minutes, 0);
  const color = (d) => (d.other ? OTHER_COLOR : colorFor(d.subject));

  return (
    <div className="subject-chart">
      <div className="subject-chart__donut" style={{ height }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={rows} dataKey="minutes" nameKey="subject" innerRadius="62%" outerRadius="92%" paddingAngle={rows.length > 1 ? 2 : 0} stroke="#fff" strokeWidth={2}>
              {rows.map((d) => (
                <Cell key={d.subject} fill={color(d)} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip formatter={(v) => `${formatMinutes(v)} · ${Math.round((v / total) * 100)}%`} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="subject-chart__total">
          <strong>{formatMinutes(total)}</strong>
          <span>total</span>
        </div>
      </div>
      <table className="legend-table">
        <caption className="sr-only">Study time by subject</caption>
        <thead className="sr-only">
          <tr><th>Subject</th><th>Time</th><th>Share</th></tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.subject}>
              <td>
                <span className="legend-swatch" style={{ background: color(d) }} aria-hidden />
                {d.subject}
              </td>
              <td>{formatMinutes(d.minutes)}</td>
              <td className="muted">{Math.round((d.minutes / total) * 100)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Stable colour per subject. `subjectOrder` should list only subjects that
 * have data, in a fixed order, so up to six subjects always get distinct hues.
 */
export function makeSubjectColor(subjectOrder) {
  return (subject) => {
    const i = subjectOrder.indexOf(subject);
    return SUBJECT_COLORS[(i < 0 ? subjectOrder.length : i) % SUBJECT_COLORS.length];
  };
}
