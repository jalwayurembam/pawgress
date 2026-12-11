export default function EmptyState({ emoji = '🌱', title, children, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state__emoji" aria-hidden>{emoji}</span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
