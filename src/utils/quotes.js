export const QUOTES = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'It always seems impossible until it is done.', author: 'Nelson Mandela' },
  { text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
  { text: 'You don’t have to be great to start, but you have to start to be great.', author: 'Zig Ziglar' },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'Learning never exhausts the mind.', author: 'Leonardo da Vinci' },
  { text: 'Education is the passport to the future.', author: 'Malcolm X' },
  { text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'Small daily improvements are the key to staggering long-term results.', author: 'Robin Sharma' },
  { text: 'Believe you can and you’re halfway there.', author: 'Theodore Roosevelt' },
  { text: 'What we learn with pleasure we never forget.', author: 'Alfred Mercier' },
  { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
  { text: 'There are no shortcuts to any place worth going.', author: 'Beverly Sills' },
  { text: 'A little progress each day adds up to big results.', author: 'Satya Nani' },
  { text: 'The beautiful thing about learning is nobody can take it away from you.', author: 'B.B. King' },
  { text: 'Motivation gets you going, but habit gets you there.', author: 'Zig Ziglar' },
  { text: 'Study while others are sleeping; work while others are loafing.', author: 'William A. Ward' },
  { text: 'Rest when you’re weary. Refresh and renew yourself.', author: 'Ralph Marston' },
];

/** Same quote all day, a new one tomorrow. */
export function quoteOfTheDay(date = new Date()) {
  const seed = Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86400000);
  return QUOTES[seed % QUOTES.length];
}

export function randomQuote(exclude) {
  const pool = QUOTES.filter((q) => q.text !== exclude?.text);
  return pool[Math.floor(Math.random() * pool.length)];
}

export const ENCOURAGEMENTS = {
  goalReached: [
    'Daily goal reached! Your future self is cheering for you. 🎉',
    'Goal smashed! Take a well-earned stretch break. 🌸',
    'You did it! That’s what consistency looks like. ✨',
  ],
  halfway: [
    'Halfway to your goal — keep the momentum going! 💪',
    'Nice pace! One or two more sessions and you’re there.',
  ],
  started: ['Great start! Every minute counts. 🌱', 'You showed up today — that’s the hardest part.'],
  notStarted: ['A fresh day, a fresh page. Start with just one focus session. ☕', 'Tiny steps still move you forward. Ready for 25 minutes?'],
};

export function pick(list, seed = Date.now()) {
  return list[Math.abs(Math.floor(seed)) % list.length];
}
