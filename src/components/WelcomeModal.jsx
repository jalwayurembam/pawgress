import { useState } from 'react';
import { FlaskConical, Sparkles } from 'lucide-react';
import Modal from './Modal';
import Field from './Field';
import GoalPicker from './GoalPicker';
import { useApp } from '../context/AppContext';
import { validateGoal, validateName } from '../utils/validation';

export default function WelcomeModal() {
  const { settings, updateSettings, setInitialized, loadSampleData } = useApp();
  const [name, setName] = useState(settings.name);
  const [goal, setGoal] = useState(String(settings.dailyGoal));
  const [errors, setErrors] = useState({});

  const submit = (withSample) => {
    const next = { name: validateName(name), goal: validateGoal(goal) };
    setErrors(next);
    if (next.name || next.goal) return;
    updateSettings({ name: name.trim(), dailyGoal: Number(goal) });
    if (withSample) loadSampleData();
    setInitialized(true);
  };

  return (
    <Modal title="Welcome to StudyNest 🌸" dismissible={false}>
      <p className="muted">A cozy space to plan, focus and grow your study habits. Let’s set up a couple of things.</p>
      <form onSubmit={(e) => { e.preventDefault(); submit(false); }} className="form-stack" noValidate>
        <Field label="What should we call you?" htmlFor="welcome-name" error={errors.name} hint="Optional — used for your greeting.">
          <input id="welcome-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex" maxLength={40} />
        </Field>
        <Field label="Daily study goal" htmlFor="welcome-goal" error={errors.goal}>
          <GoalPicker id="welcome-goal" value={goal} onChange={setGoal} />
        </Field>
        <div className="welcome-actions">
          <button type="submit" className="btn btn--primary">
            <Sparkles size={18} /> Start fresh
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => submit(true)}>
            <FlaskConical size={18} /> Explore with sample data
          </button>
        </div>
        <p className="field__hint center">Sample records are clearly tagged and can be removed in one click.</p>
      </form>
    </Modal>
  );
}
