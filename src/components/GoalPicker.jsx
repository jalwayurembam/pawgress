import { formatMinutes } from '../utils/date';

const PRESETS = [60, 120, 180, 240];

export default function GoalPicker({ id, value, onChange }) {
  return (
    <div className="goal-picker">
      <div className="input-suffix">
        <input id={id} type="number" min={15} max={960} step={5} value={value} onChange={(e) => onChange(e.target.value)} />
        <span>min</span>
      </div>
      <div className="chip-row">
        {PRESETS.map((p) => (
          <button type="button" key={p} className={`chip ${Number(value) === p ? 'is-active' : ''}`} onClick={() => onChange(String(p))}>
            {formatMinutes(p)}
          </button>
        ))}
      </div>
    </div>
  );
}
