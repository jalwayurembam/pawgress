import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import usePersistentState from '../hooks/usePersistentState';
import { KEYS, clearAll, uid } from '../utils/storage';
import { dayKey } from '../utils/date';
import { DEFAULT_DURATIONS } from '../utils/timer';
import { minutesOn } from '../utils/statistics';
import { INITIAL_PET, REWARDS, FOODS, TOYS, TOY_COOLDOWN_MS, clamp, decayPet } from '../utils/pet';
import { getPetTheme } from '../utils/petThemes';
import { buildSampleData } from '../utils/sampleData';
import { ENCOURAGEMENTS, pick } from '../utils/quotes';
import { useToast } from './ToastContext';

export const DEFAULT_SETTINGS = {
  name: '',
  dailyGoal: 120,
  durations: DEFAULT_DURATIONS,
  subjects: ['Mathematics', 'Science', 'Languages', 'History'],
  autoStartBreaks: false,
  sound: true,
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const notify = useToast();
  const [initialized, setInitialized] = usePersistentState(KEYS.initialized, false);
  const [storedSettings, setSettings] = usePersistentState(KEYS.settings, DEFAULT_SETTINGS);
  const [sessions, setSessions] = usePersistentState(KEYS.sessions, []);
  const [tasks, setTasks] = usePersistentState(KEYS.tasks, []);
  const [habits, setHabits] = usePersistentState(KEYS.habits, []);
  const [pet, setPet] = usePersistentState(KEYS.pet, INITIAL_PET);
  const [claimed, setClaimed] = usePersistentState(KEYS.claimedChallenges, []);

  // Merge so settings added in later versions always have a default.
  const settings = useMemo(
    () => ({ ...DEFAULT_SETTINGS, ...storedSettings, durations: { ...DEFAULT_DURATIONS, ...storedSettings.durations } }),
    [storedSettings],
  );

  // Apply the adopted buddy's palette at the document root so every page and shared component inherits it.
  useEffect(() => {
    const theme = getPetTheme(pet.type);
    const root = document.documentElement;
    root.dataset.petTheme = pet.type || 'default';
    const values = {
      '--theme-primary': theme.primary, '--theme-secondary': theme.secondary,
      '--theme-accent': theme.accent, '--theme-background': theme.background,
      '--theme-card': theme.card, '--theme-border': theme.border,
      '--theme-text': theme.text, '--theme-muted': theme.muted,
      '--theme-shadow': theme.shadow, '--theme-progress': theme.progress,
      '--bg': theme.background, '--surface': '#ffffff',
      '--surface-soft': theme.palette['lavender-50'], '--border': theme.border,
      '--track': theme.palette['lavender-100'], '--ink': theme.text,
      '--ink-soft': theme.text, '--muted': theme.muted, '--primary': theme.primary,
      '--primary-dark': theme.accent, '--focus': `0 0 0 3px ${theme.secondary}88`,
      '--shadow-sm': `0 2px 8px ${theme.shadow}`,
      '--shadow': `0 8px 24px ${theme.shadow}`,
      '--shadow-lg': `0 18px 48px ${theme.shadow}`,
      ...Object.fromEntries(Object.entries(theme.palette).map(([key, value]) => [`--${key}`, value])),
    };
    Object.entries(values).forEach(([key, value]) => root.style.setProperty(key, value));
  }, [pet.type]);

  // Pet stats decay gently over real time.
  useEffect(() => {
    setPet((p) => decayPet(p));
    const id = setInterval(() => setPet((p) => decayPet(p)), 60000);
    return () => clearInterval(id);
  }, [setPet]);

  const reward = useCallback(
    (coins, happiness) =>
      setPet((p) => {
        const fresh = decayPet(p);
        return {
          ...fresh,
          coins: fresh.coins + coins,
          totalEarned: (fresh.totalEarned || 0) + coins,
          happiness: fresh.type ? clamp(fresh.happiness + happiness) : fresh.happiness,
        };
      }),
    [setPet],
  );

  /* ---------------- settings ---------------- */
  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), [setSettings]);

  const addSubject = useCallback(
    (name) => {
      const clean = name.trim();
      if (!clean) return;
      setSettings((s) => {
        const list = s.subjects || DEFAULT_SETTINGS.subjects;
        return list.some((x) => x.toLowerCase() === clean.toLowerCase()) ? s : { ...s, subjects: [...list, clean] };
      });
    },
    [setSettings],
  );

  const removeSubject = useCallback(
    (name) => setSettings((s) => ({ ...s, subjects: (s.subjects || []).filter((x) => x !== name) })),
    [setSettings],
  );

  /* ---------------- study sessions ---------------- */
  const recordSession = useCallback(
    ({ subject, minutes, endedAt = new Date() }) => {
      const date = dayKey(endedAt);
      const before = minutesOn(sessions, date);
      const after = before + minutes;
      setSessions((list) => [...list, { id: uid(), subject, minutes, date, endedAt: new Date(endedAt).toISOString() }]);
      reward(Math.max(1, Math.round(minutes * REWARDS.sessionCoinsPerMinute)), REWARDS.sessionHappiness);
      if (before < settings.dailyGoal && after >= settings.dailyGoal) {
        setTimeout(() => notify(pick(ENCOURAGEMENTS.goalReached), 'celebrate', 6000), 400);
      }
    },
    [sessions, settings.dailyGoal, setSessions, reward, notify],
  );

  const deleteSession = useCallback((id) => setSessions((list) => list.filter((s) => s.id !== id)), [setSessions]);

  /* ---------------- tasks ---------------- */
  const addTask = useCallback(
    (data) => {
      setTasks((list) => [{ id: uid(), createdAt: new Date().toISOString(), completed: false, completedAt: null, rewarded: false, ...data }, ...list]);
      addSubject(data.subject);
    },
    [setTasks, addSubject],
  );

  const updateTask = useCallback(
    (id, patch) => {
      setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
      if (patch.subject) addSubject(patch.subject);
    },
    [setTasks, addSubject],
  );

  const deleteTask = useCallback((id) => setTasks((list) => list.filter((t) => t.id !== id)), [setTasks]);

  const toggleTask = useCallback(
    (id) => {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      const completed = !task.completed;
      const firstCompletion = completed && !task.rewarded;
      setTasks((list) =>
        list.map((t) =>
          t.id === id ? { ...t, completed, completedAt: completed ? new Date().toISOString() : null, rewarded: t.rewarded || completed } : t,
        ),
      );
      if (firstCompletion) {
        reward(REWARDS.taskCoins, REWARDS.taskHappiness);
        notify(`Task done! +${REWARDS.taskCoins} coins`, 'success');
      }
    },
    [tasks, setTasks, reward, notify],
  );

  /* ---------------- habits ---------------- */
  const addHabit = useCallback(
    ({ name, emoji }) =>
      setHabits((list) => [...list, { id: uid(), name: name.trim(), emoji, createdAt: new Date().toISOString(), log: {}, rewardedDays: [] }]),
    [setHabits],
  );

  const updateHabit = useCallback(
    (id, patch) => setHabits((list) => list.map((h) => (h.id === id ? { ...h, ...patch } : h))),
    [setHabits],
  );

  const deleteHabit = useCallback((id) => setHabits((list) => list.filter((h) => h.id !== id)), [setHabits]);

  const toggleHabit = useCallback(
    (id, key = dayKey()) => {
      const habit = habits.find((h) => h.id === id);
      if (!habit) return;
      const done = !habit.log?.[key];
      const shouldReward = done && !(habit.rewardedDays || []).includes(key);
      setHabits((list) =>
        list.map((h) => {
          if (h.id !== id) return h;
          const log = { ...h.log };
          if (done) log[key] = true;
          else delete log[key];
          return { ...h, log, rewardedDays: shouldReward ? [...(h.rewardedDays || []), key] : h.rewardedDays || [] };
        }),
      );
      if (shouldReward) reward(REWARDS.habitCoins, REWARDS.habitHappiness);
    },
    [habits, setHabits, reward],
  );

  /* ---------------- pet ---------------- */
  const adoptPet = useCallback(
    (type, name) => setPet((p) => ({ ...decayPet(p), type, name, happiness: Math.max(p.happiness, 70), fullness: Math.max(p.fullness, 70) })),
    [setPet],
  );

  const renamePet = useCallback((name) => setPet((p) => ({ ...p, name })), [setPet]);

  const buyItem = useCallback(
    (kind, itemId) => {
      const item = (kind === 'food' ? FOODS : TOYS).find((i) => i.id === itemId);
      if (!item) return false;
      if (pet.coins < item.price) {
        notify(`You need ${item.price - pet.coins} more coins for ${item.name}.`, 'info');
        return false;
      }
      if (kind === 'toy' && pet.toys.includes(itemId)) return false;
      setPet((p) => ({
        ...p,
        coins: p.coins - item.price,
        inventory: kind === 'food' ? { ...p.inventory, [itemId]: (p.inventory[itemId] || 0) + 1 } : p.inventory,
        toys: kind === 'toy' ? [...p.toys, itemId] : p.toys,
      }));
      notify(`Bought ${item.emoji} ${item.name}!`, 'success');
      return true;
    },
    [pet.coins, pet.toys, setPet, notify],
  );

  const feedPet = useCallback(
    (foodId) => {
      const food = FOODS.find((f) => f.id === foodId);
      if (!food || !pet.inventory[foodId]) return;
      setPet((p) => {
        const fresh = decayPet(p);
        const count = (fresh.inventory[foodId] || 0) - 1;
        const inventory = { ...fresh.inventory };
        if (count > 0) inventory[foodId] = count;
        else delete inventory[foodId];
        return { ...fresh, inventory, fullness: clamp(fresh.fullness + food.fullness), happiness: clamp(fresh.happiness + food.happiness) };
      });
      notify(`${pet.name || 'Your pet'} loved the ${food.name.toLowerCase()}! ${food.emoji}`, 'success');
    },
    [pet.inventory, pet.name, setPet, notify],
  );

  const playWithToy = useCallback(
    (toyId) => {
      const toy = TOYS.find((t) => t.id === toyId);
      const last = pet.toyCooldowns?.[toyId] || 0;
      if (!toy || Date.now() - last < TOY_COOLDOWN_MS) return;
      setPet((p) => {
        const fresh = decayPet(p);
        return { ...fresh, happiness: clamp(fresh.happiness + toy.happiness), toyCooldowns: { ...fresh.toyCooldowns, [toyId]: Date.now() } };
      });
      notify(`Playtime with the ${toy.name.toLowerCase()}! ${toy.emoji}`, 'success');
    },
    [pet.toyCooldowns, setPet, notify],
  );

  /* ---------------- challenges ---------------- */
  const claimChallenge = useCallback(
    (challenge) => {
      if (!challenge.done || claimed.includes(challenge.key)) return;
      setClaimed((list) => [...list.filter((k) => k.slice(0, 10) >= dayKey(new Date(Date.now() - 7 * 86400000))), challenge.key]);
      reward(challenge.reward, 5);
      notify(`Challenge complete! +${challenge.reward} coins 🏅`, 'celebrate');
    },
    [claimed, setClaimed, reward, notify],
  );

  /* ---------------- sample data ---------------- */
  const loadSampleData = useCallback(() => {
    const sample = buildSampleData();
    setSessions((list) => [...list.filter((s) => !s.demo), ...sample.sessions]);
    setTasks((list) => [...list.filter((t) => !t.demo), ...sample.tasks]);
    setHabits((list) => [...list.filter((h) => !h.demo), ...sample.habits]);
    setSettings((s) => ({ ...s, subjects: [...new Set([...(s.subjects || []), ...sample.subjects])] }));
  }, [setSessions, setTasks, setHabits, setSettings]);

  const clearSampleData = useCallback(() => {
    setSessions((list) => list.filter((s) => !s.demo));
    setTasks((list) => list.filter((t) => !t.demo));
    setHabits((list) => list.filter((h) => !h.demo));
    notify('Sample data removed — only your own records remain.', 'info');
  }, [setSessions, setTasks, setHabits, notify]);

  const hasSampleData = useMemo(
    () => sessions.some((s) => s.demo) || tasks.some((t) => t.demo) || habits.some((h) => h.demo),
    [sessions, tasks, habits],
  );

  const resetAll = useCallback(() => {
    clearAll();
    window.location.reload();
  }, []);

  const value = {
    initialized,
    setInitialized,
    settings,
    updateSettings,
    addSubject,
    removeSubject,
    sessions,
    recordSession,
    deleteSession,
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    habits,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabit,
    pet,
    adoptPet,
    renamePet,
    buyItem,
    feedPet,
    playWithToy,
    claimed,
    claimChallenge,
    hasSampleData,
    loadSampleData,
    clearSampleData,
    resetAll,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
