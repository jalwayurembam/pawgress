import { useState } from 'react';
import Modal from './Modal';
import Field from './Field';
import { useApp } from '../context/AppContext';
import { dayKey } from '../utils/date';

const PRIORITIES = ['High', 'Medium', 'Low'];

export function validateTask(values, isEdit) {
  const errors = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Give your task a title.';
  else if (title.length < 3) errors.title = 'Title needs at least 3 characters.';
  else if (title.length > 100) errors.title = 'Keep the title under 100 characters.';
  const subject = values.subject.trim();
  if (!subject) errors.subject = 'Add a subject so you can group tasks.';
  else if (subject.length > 30) errors.subject = 'Keep the subject under 30 characters.';
  if (!values.deadline) errors.deadline = 'Pick a deadline.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.deadline)) errors.deadline = 'Use a valid date.';
  else if (!isEdit && values.deadline < dayKey()) errors.deadline = 'Deadline can’t be in the past.';
  if (!PRIORITIES.includes(values.priority)) errors.priority = 'Choose a priority.';
  return errors;
}

export default function TaskForm({ task, onSave, onClose }) {
  const { settings } = useApp();
  const isEdit = Boolean(task);
  const [values, setValues] = useState({
    title: task?.title || '',
    subject: task?.subject || '',
    deadline: task?.deadline || dayKey(),
    priority: task?.priority || 'Medium',
  });
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = validateTask(values, isEdit);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ ...values, title: values.title.trim(), subject: values.subject.trim() });
  };

  return (
    <Modal
      title={isEdit ? 'Edit task' : 'New task'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" type="submit" form="task-form">{isEdit ? 'Save changes' : 'Add task'}</button>
        </>
      }
    >
      <form id="task-form" className="form-stack" onSubmit={submit} noValidate>
        <Field label="Task" htmlFor="task-title" error={errors.title}>
          <input id="task-title" value={values.title} onChange={set('title')} placeholder="e.g. Finish chemistry worksheet" maxLength={120} />
        </Field>
        <Field label="Subject" htmlFor="task-subject" error={errors.subject}>
          <input id="task-subject" list="subject-options" value={values.subject} onChange={set('subject')} placeholder="e.g. Chemistry" maxLength={40} />
          <datalist id="subject-options">
            {settings.subjects.map((s) => <option key={s} value={s} />)}
          </datalist>
        </Field>
        <div className="grid-2 gap-sm">
          <Field label="Deadline" htmlFor="task-deadline" error={errors.deadline}>
            <input id="task-deadline" type="date" value={values.deadline} min={isEdit ? undefined : dayKey()} onChange={set('deadline')} />
          </Field>
          <Field label="Priority" htmlFor="task-priority" error={errors.priority}>
            <div className="chip-row" role="radiogroup" id="task-priority" aria-label="Priority">
              {PRIORITIES.map((p) => (
                <button
                  type="button"
                  key={p}
                  role="radio"
                  aria-checked={values.priority === p}
                  className={`chip chip--${p.toLowerCase()} ${values.priority === p ? 'is-active' : ''}`}
                  onClick={() => setValues((v) => ({ ...v, priority: p }))}
                >
                  {p}
                </button>
              ))}
            </div>
          </Field>
        </div>
      </form>
    </Modal>
  );
}
