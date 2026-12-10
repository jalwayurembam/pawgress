import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ProgressBar from '../components/ProgressBar';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { taskStats } from '../utils/statistics';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
];
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };
const SORTS = {
  deadline: (a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999') || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  priority: (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || (a.deadline || '').localeCompare(b.deadline || ''),
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, toggleTask } = useApp();
  const notify = useToast();
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('deadline');
  const [subject, setSubject] = useState('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | task
  const [deleting, setDeleting] = useState(null);

  const stats = taskStats(tasks);
  const subjects = useMemo(() => [...new Set(tasks.map((t) => t.subject))].sort(), [tasks]);
  const counts = { all: tasks.length, pending: stats.pending, completed: stats.completed };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => (filter === 'all' ? true : filter === 'completed' ? t.completed : !t.completed))
      .filter((t) => subject === 'all' || t.subject === subject)
      .filter((t) => !q || t.title.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q))
      .sort((a, b) => (filter === 'all' ? Number(a.completed) - Number(b.completed) : 0) || SORTS[sort](a, b));
  }, [tasks, filter, subject, query, sort]);

  const save = (values) => {
    if (editing === 'new') {
      addTask(values);
      notify('Task added.', 'success');
    } else {
      updateTask(editing.id, values);
      notify('Task updated.', 'success');
    }
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Task Manager"
        subtitle="Keep assignments, readings and revision in one tidy list."
        actions={
          <button className="btn btn--primary" onClick={() => setEditing('new')}>
            <Plus size={18} /> New task
          </button>
        }
      />

      <div className="card task-progress">
        <div>
          <strong className="task-progress__value">{stats.percent}%</strong>
          <span className="muted"> complete · {stats.completed} of {stats.total} tasks done</span>
        </div>
        <ProgressBar value={stats.percent} tone="mint" label="Task completion" />
        {stats.overdue > 0 && <span className="deadline is-overdue">{stats.overdue} overdue</span>}
      </div>

      <div className="toolbar">
        <div className="segmented" role="tablist" aria-label="Filter tasks">
          {FILTERS.map((f) => (
            <button key={f.key} role="tab" aria-selected={filter === f.key} className={`segmented__item ${filter === f.key ? 'is-active' : ''}`} onClick={() => setFilter(f.key)}>
              {f.label} <small>{counts[f.key]}</small>
            </button>
          ))}
        </div>
        <div className="toolbar__right">
          <label className="search">
            <Search size={16} aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks" aria-label="Search tasks" />
          </label>
          <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Filter by subject">
            <option value="all">All subjects</option>
            {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
            <option value="deadline">Sort: Deadline</option>
            <option value="priority">Sort: Priority</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>
      </div>

      {visible.length ? (
        <div className="task-list">
          {visible.map((t) => (
            <TaskCard key={t.id} task={t} onToggle={toggleTask} onEdit={setEditing} onDelete={setDeleting} />
          ))}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            emoji={tasks.length ? '🔍' : '📝'}
            title={tasks.length ? 'No tasks match' : 'Your task list is empty'}
            action={!tasks.length && <button className="btn btn--primary btn--sm" onClick={() => setEditing('new')}><Plus size={16} /> Add your first task</button>}
          >
            {tasks.length ? 'Try a different filter or search.' : 'Add homework, readings or exam prep with a deadline and priority.'}
          </EmptyState>
        </div>
      )}

      {editing && <TaskForm task={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete task?"
          message={`“${deleting.title}” will be removed permanently.`}
          onConfirm={() => { deleteTask(deleting.id); notify('Task deleted.', 'info'); }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
