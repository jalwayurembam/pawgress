import { useState } from 'react';
import { FlaskConical, Trash2 } from 'lucide-react';
import Modal from './Modal';
import Field from './Field';
import GoalPicker from './GoalPicker';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { validateGoal, validateName } from '../utils/validation';

export default function SettingsModal({ onClose }) {
  const { settings, updateSettings, hasSampleData, loadSampleData, clearSampleData, resetAll } = useApp();
  const notify = useToast();
  const [name, setName] = useState(settings.name);
  const [goal, setGoal] = useState(String(settings.dailyGoal));
  const [sound, setSound] = useState(settings.sound);
  const [autoStartBreaks, setAutoStartBreaks] = useState(settings.autoStartBreaks);
  const [errors, setErrors] = useState({});
  const [confirmReset, setConfirmReset] = useState(false);

  const save = (e) => {
    e.preventDefault();
    const next = { name: validateName(name), goal: validateGoal(goal) };
    setErrors(next);
    if (next.name || next.goal) return;
    updateSettings({ name: name.trim(), dailyGoal: Number(goal), sound, autoStartBreaks });
    notify('Settings saved.', 'success');
    onClose();
  };

  return (
    <Modal
      title="Settings"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" form="settings-form" type="submit">Save changes</button>
        </>
      }
    >
      <form id="settings-form" className="form-stack" onSubmit={save} noValidate>
        <Field label="Your name" htmlFor="set-name" error={errors.name}>
          <input id="set-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="e.g. Alex" />
        </Field>
        <Field label="Daily study goal" htmlFor="set-goal" error={errors.goal}>
          <GoalPicker id="set-goal" value={goal} onChange={setGoal} />
        </Field>
        <label className="switch-row">
          <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />
          <span className="switch" aria-hidden />
          Play a chime when a timer finishes
        </label>
        <label className="switch-row">
          <input type="checkbox" checked={autoStartBreaks} onChange={(e) => setAutoStartBreaks(e.target.checked)} />
          <span className="switch" aria-hidden />
          Start breaks automatically after a focus session
        </label>
      </form>

      <div className="settings-section">
        <h3>Sample data</h3>
        <p className="muted">Demo records are tagged “Sample” and never mixed into your own entries.</p>
        {hasSampleData ? (
          <button className="btn btn--ghost btn--sm" onClick={clearSampleData}>
            <Trash2 size={16} /> Clear sample data
          </button>
        ) : (
          <button className="btn btn--ghost btn--sm" onClick={() => { loadSampleData(); notify('Sample data loaded.', 'info'); }}>
            <FlaskConical size={16} /> Load sample data
          </button>
        )}
      </div>

      <div className="settings-section danger-zone">
        <h3>Reset StudyNest</h3>
        <p className="muted">Permanently delete all tasks, habits, sessions and your pet from this browser.</p>
        {confirmReset ? (
          <div className="row gap-sm">
            <button className="btn btn--danger btn--sm" onClick={resetAll}>Yes, erase everything</button>
            <button className="btn btn--ghost btn--sm" onClick={() => setConfirmReset(false)}>Keep my data</button>
          </div>
        ) : (
          <button className="btn btn--danger-ghost btn--sm" onClick={() => setConfirmReset(true)}>
            <Trash2 size={16} /> Reset all data
          </button>
        )}
      </div>
    </Modal>
  );
}
