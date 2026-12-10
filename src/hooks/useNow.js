import { useEffect, useState } from 'react';

/** Re-renders every `interval` ms so time-based UI (greeting, date) stays fresh. */
export default function useNow(interval = 60000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}
