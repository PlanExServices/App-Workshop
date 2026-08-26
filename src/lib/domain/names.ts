/**
 * Original app-name suggestions, seeded so the same problem + seed always
 * produces the same three names (testable and reproducible).
 */

const PREFIX_POOLS: Record<string, string[]> = {
  homework: ['Homework', 'Remember-It', 'Task', 'Due-Date'],
  supplies: ['Supply', 'Gear', 'Backpack', 'Tidy'],
  pets: ['Pet', 'Paws', 'Feedy', 'Snack'],
  noise: ['Focus', 'Quiet', 'Calm', 'Hush'],
  chores: ['Chore', 'Tidy', 'Dust', 'Spin'],
  turns: ['Turn', 'Fair', 'Play', 'Rotate'],
  leftout: ['Buddy', 'Include', 'Friend', 'Welcome'],
  trash: ['Recycle', 'Earth', 'Sort', 'Green'],
  safety: ['Safe', 'Cross', 'Lookout', 'Glow'],
  snacks: ['Snack', 'Munch', 'Fuel', 'Crunch'],
  custom: ['Fix-It', 'Idea', 'Super', 'Bright'],
};

const FALLBACK_PREFIXES = ['Idea', 'Fix-It', 'Super', 'Bright'];

const SUFFIXES = [
  'Hero',
  'Buddy',
  'Rocket',
  'Quest',
  'Bot',
  'Lab',
  'Squad',
  'Star',
  'Genie',
  'Ninja',
  'Machine',
  'Panda',
];

/** Deterministic PRNG (mulberry32). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function suggestNames(problemOptionId: string, seed: number): string[] {
  const pool = PREFIX_POOLS[problemOptionId] ?? FALLBACK_PREFIXES;
  const rand = mulberry32(seed);
  const picks: string[] = [];
  let guard = 0;
  while (picks.length < 3 && guard < 60) {
    guard += 1;
    const prefix = pool[Math.floor(rand() * pool.length)];
    const suffix = SUFFIXES[Math.floor(rand() * SUFFIXES.length)];
    const name = `${prefix} ${suffix}`;
    if (!picks.includes(name)) picks.push(name);
  }
  // Deterministic backfill if the pool somehow cannot produce three unique names.
  let i = 0;
  while (picks.length < 3) {
    picks.push(`${FALLBACK_PREFIXES[i % FALLBACK_PREFIXES.length]} ${SUFFIXES[i % SUFFIXES.length]}`);
    i += 1;
  }
  return picks;
}
