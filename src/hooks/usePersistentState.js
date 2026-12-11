import { useEffect, useState } from 'react';
import { load, save } from '../utils/storage';

/** useState that mirrors itself into localStorage. */
export default function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => load(key, typeof initial === 'function' ? initial() : initial));
  useEffect(() => {
    save(key, value);
  }, [key, value]);
  return [value, setValue];
}
