import { FlaskConical } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SampleBanner() {
  const { hasSampleData, clearSampleData } = useApp();
  if (!hasSampleData) return null;
  return (
    <div className="sample-banner" role="note">
      <FlaskConical size={18} aria-hidden />
      <p>
        <strong>You’re exploring with sample data.</strong> Demo records are marked <span className="sample-tag">Sample</span> and
        are included in the statistics. Your own entries are kept separately.
      </p>
      <button className="btn btn--sm btn--ghost" onClick={clearSampleData}>
        Clear sample data
      </button>
    </div>
  );
}
