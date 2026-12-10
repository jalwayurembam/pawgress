import { Link } from 'react-router-dom';

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="StudyNest home">
      <svg className="logo__mark" viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" rx="18" fill="var(--lavender-400)" />
        <path d="M14 40c0-10 8-18 18-18s18 8 18 18" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <circle cx="25" cy="38" r="4" fill="#fff" />
        <circle cx="39" cy="38" r="4" fill="#fff" />
        <path d="M28 46q4 3 8 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
      <span className="logo__text">StudyNest</span>
    </Link>
  );
}
