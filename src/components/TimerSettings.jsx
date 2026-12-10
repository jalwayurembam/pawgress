import { useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import Field from './Field';
import { useApp } from '../context/AppContext';
import { useTimer } from '../context/TimerContext';
import { useToast } from '../context/ToastContext';
import { DEFAULT_DURATIONS, DURATION_LIMITS, validateDurations } from '../utils/timer';

const FIELDS = [
  { key: 'focus', label: 'Focus', unit: 'min' },
  { key: 'short', label: 'Short break', unit: 'min' },
  { key: 'long', label: 'Long break', unit: 'min' },
  { key: 'longEvery', label: 'Long break after', unit: 'sessions' },
];

export default function TimerSettings() {
  const { settings, updateSettings } = useApp();
  const { status } = useTimer();
  const notify = useToast();
  const [values, setValues] = useState(() => ({ ...settings.durations }));
  const [errors, setErrors] = useState({});

  useEffect(() => setValues({ ...settings.durations }), [settings.durations]);

  const save = (e) => {
    e.preventDefault();
    const errs = validateDurations(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateSettings({ durations: Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Number(v)])) });
    notify(status === 'idle' ? 'Timer durations updated.' : 'Saved — new durations apply from the next session.', 'success');
  };

  return (
    <form className="card" onSubmit={save} noValidate>
      <div className="card__header">
        <h3 className="card__title"><SlidersHorizontal size={18} aria-hidden /> Customize timer</h3>
      </div>
      <div className="grid-2 gap-sm">
        {FIELDS.map(({ key, label, unit }) => (
          <Field key={key} label={label} htmlFor={`dur-${key}`} error={errors[key]}>
            <div className="input-suffix">
              <input
                id={`dur-${key}`}
                type="number"
                min={DURATION_LIMITS[key].min}
                max={DURATION_LIMITS[key].max}
                value={values[key]}
                onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
              />
              <span>{unit}</span>
            </div>
          </Field>
        ))}
      </div>
      <div className="row gap-sm mt">
        <button type="submit" className="btn btn--primary btn--sm">Save durations</button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setValues({ ...DEFAULT_DURATIONS }); setErrors({}); }}>
          Restore 25 / 5 / 15
        </button>
      </div>
    </form>
  );
}
