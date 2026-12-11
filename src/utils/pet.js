// Virtual pet rules: what pets exist, what the shop sells, how stats decay,
// and how mood is derived from happiness + fullness.

export const PETS = {
  cat: { emoji: '🐱', image: '/pets/cat.png', label: 'Cat', defaultName: 'Mochi', blurb: 'Curious, cuddly and loves quiet study sessions.' },
  dog: { emoji: '🐶', image: '/pets/dog.png', label: 'Puppy', defaultName: 'Biscuit', blurb: 'Endlessly loyal — cheers every finished task.' },
  bunny: { emoji: '🐰', image: '/pets/bunny.png', label: 'Bunny', defaultName: 'Clover', blurb: 'Soft, gentle and fond of daily routines.' },
  panda: { emoji: '🐼', image: '/pets/panda.png', label: 'Panda', defaultName: 'Bao', blurb: 'Calm and steady — the king of long focus.' },
  hamster: { emoji: '🐹', image: '/pets/hamster.png', label: 'Hamster', defaultName: 'Peanut', blurb: 'Tiny but mighty. Always on the wheel.' },
  sloth: { emoji: '🦥', image: '/pets/sloth.png', label: 'Sloth', defaultName: 'Sage', blurb: 'Peaceful, patient and a gentle reminder to take it slow.' },
};

export const FOODS = [
  { id: 'apple', emoji: '🍎', name: 'Apple', price: 4, fullness: 10, happiness: 2 },
  { id: 'cookie', emoji: '🍪', name: 'Cookie', price: 6, fullness: 12, happiness: 5 },
  { id: 'sushi', emoji: '🍣', name: 'Sushi', price: 12, fullness: 25, happiness: 6 },
  { id: 'cake', emoji: '🍰', name: 'Strawberry cake', price: 20, fullness: 30, happiness: 14 },
];

export const TOYS = [
  { id: 'ball', emoji: '⚽', name: 'Bouncy ball', price: 15, happiness: 10 },
  { id: 'yarn', emoji: '🧶', name: 'Yarn ball', price: 22, happiness: 12 },
  { id: 'teddy', emoji: '🧸', name: 'Teddy bear', price: 35, happiness: 16 },
  { id: 'kite', emoji: '🪁', name: 'Kite', price: 50, happiness: 22 },
];

export const TOY_COOLDOWN_MS = 2 * 60 * 60 * 1000;

export const REWARDS = {
  sessionCoinsPerMinute: 0.4, // 25-min focus = 10 coins
  sessionHappiness: 8,
  taskCoins: 5,
  taskHappiness: 4,
  habitCoins: 2,
  habitHappiness: 2,
};

const DECAY_PER_HOUR = { happiness: 1, fullness: 2 };

export const INITIAL_PET = {
  type: null,
  name: '',
  happiness: 70,
  fullness: 70,
  coins: 20,
  totalEarned: 0,
  inventory: {},
  toys: [],
  toyCooldowns: {},
  lastUpdated: Date.now(),
};

export const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));

/** Apply time-based decay since the pet was last updated. */
export function decayPet(pet, now = Date.now()) {
  if (!pet.type) return { ...pet, lastUpdated: now };
  const hours = (now - (pet.lastUpdated || now)) / 3600000;
  if (hours < 1 / 60) return pet;
  return {
    ...pet,
    happiness: clamp(pet.happiness - hours * DECAY_PER_HOUR.happiness),
    fullness: clamp(pet.fullness - hours * DECAY_PER_HOUR.fullness),
    lastUpdated: now,
  };
}

export function petMood(pet, date = new Date()) {
  const h = date.getHours();
  if (pet.fullness < 25) return { key: 'hungry', emoji: '🥺', label: 'Hungry', message: 'My tummy is rumbling… could we have a snack?' };
  if (pet.happiness >= 85) return { key: 'ecstatic', emoji: '🤩', label: 'Ecstatic', message: 'You’re amazing! I’m so proud of you!' };
  if (h >= 23 || h < 6) return { key: 'sleepy', emoji: '😴', label: 'Sleepy', message: 'Yawn… it’s late. Don’t forget to rest too.' };
  if (pet.happiness >= 60) return { key: 'happy', emoji: '😊', label: 'Happy', message: 'This is cozy. Shall we study together?' };
  if (pet.happiness >= 35) return { key: 'okay', emoji: '🙂', label: 'Content', message: 'A focus session would cheer me up!' };
  return { key: 'sad', emoji: '😢', label: 'Lonely', message: 'I miss you… finish a task with me?' };
}
