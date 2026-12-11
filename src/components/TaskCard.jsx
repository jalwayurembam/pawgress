import { CalendarDays, Check, Pencil, Trash2 } from 'lucide-react';
import SampleTag from './SampleTag';
import { daysUntil, formatShortDate, parseDayKey } from '../utils/date';

function deadlineLabel(task) {
  if (!task.deadline) return { text: 'No deadline', tone: '' };
  const days = daysUntil(task.deadline);
  const date = formatShortDate(parseDayKey(task.deadline));
  if (task.completed) return { text: date, tone: '' };
  if (days < 0) return { text: `Overdue · ${date}`, tone: 'is-overdue' };
  if (days === 0) return { text: 'Due today', tone: 'is-soon' };
  if (days === 1) return { text: 'Due tomorrow', tone: 'is-soon' };
  return { text: `Due ${date}`, tone: '' };
}

export default function TaskCard({ task, onToggle, onEdit, onDelete, compact = false }) {
  const due = deadlineLabel(task);
  return (
    <div className={`task-card ${task.completed ? 'is-done' : ''} ${compact ? 'is-compact' : ''}`}>
      <button
        className={`check ${task.completed ? 'is-checked' : ''}`}
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? `Mark “${task.title}” as pending` : `Mark “${task.title}” as complete`}
        aria-pressed={task.completed}
      >
        {task.completed && <Check size={14} strokeWidth={3} />}
      </button>
      <div className="task-card__body">
        <p className="task-card__title">{task.title}</p>
        <div className="task-card__meta">
          <span className="subject-chip">{task.subject}</span>
          <span className={`priority priority--${task.priority.toLowerCase()}`}>{task.priority}</span>
          <span className={`deadline ${due.tone}`}>
            <CalendarDays size={13} aria-hidden /> {due.text}
          </span>
          {task.demo && <SampleTag />}
        </div>
      </div>
      {!compact && (
        <div className="task-card__actions">
          <button className="icon-btn icon-btn--sm" onClick={() => onEdit(task)} aria-label={`Edit “${task.title}”`}>
            <Pencil size={16} />
          </button>
          <button className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => onDelete(task)} aria-label={`Delete “${task.title}”`}>
            <Trash2 size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
