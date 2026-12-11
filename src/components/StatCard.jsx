export default function StatCard({ icon: Icon, label, value, hint, tone = 'lavender', children }) {
  return (
    <div className={`card stat-card tone-${tone}`}>
      <div className="stat-card__icon" aria-hidden>
        {Icon && <Icon size={20} />}
      </div>
      <div className="stat-card__body">
        <span className="stat-card__label">{label}</span>
        <strong className="stat-card__value">{value}</strong>
        {hint && <span className="stat-card__hint">{hint}</span>}
        {children}
      </div>
    </div>
  );
}
