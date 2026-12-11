export default function ProgressBar({ value, tone = 'lavender', label }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={`progress-bar tone-${tone}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="progress-bar__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
