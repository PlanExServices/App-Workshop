import type {
  Answers,
  Badge,
  BlueprintSummary,
  FinalScript,
  SavedBlueprint,
  TestPlanRow,
} from './types';
import { optionLabel } from './steps';
import { hasSketchContent } from './sketch';

export const BADGES: Badge[] = [
  { emoji: '🐛', label: 'Problem Spotter' },
  { emoji: '🦸', label: 'Hero Finder' },
  { emoji: '💡', label: 'Idea Machine' },
  { emoji: '🧠', label: 'Memory Master' },
  { emoji: '💰', label: 'Money Planner' },
  { emoji: '🏷️', label: 'Name Wizard' },
  { emoji: '🎨', label: 'Screen Artist' },
  { emoji: '🎤', label: 'Pitch Star' },
  { emoji: '🧪', label: 'Test Scientist' },
];

export const BASE_NEXT_STEPS: string[] = [
  'Show this portfolio to 3 people.',
  "Ask them: 'What would make it better?'",
  'Fix ONE thing they found confusing.',
];

const UNKNOWN = { optionId: 'unknown', label: 'No plan yet' };

export function ideaSentence(when: string, does: string, so: string): string {
  return `When someone ${when}, my app ${does}, so that ${so}.`;
}

function lowerFirst(s: string): string {
  return s.length > 0 ? s[0].toLowerCase() + s.slice(1) : s;
}

function stripTrailingPeriod(s: string): string {
  return s.replace(/\.$/, '');
}

const MEMORY_SHORT: Record<string, string> = {
  nothing: 'nothing at all',
  notes: 'notes and lists',
  scores: 'scores and stickers',
  art: 'photos and drawings',
};

const WHERE_SHORT: Record<string, string> = {
  offline: 'even with no internet',
  online: 'online',
  both: 'online or off',
};

const PROBLEM_CATEGORY: Record<string, string> = {
  homework: 'homework',
  supplies: 'lost stuff',
  pets: 'class pets',
  noise: 'noisy rooms',
  chores: 'chores',
  turns: 'turn-taking',
  leftout: 'including everyone',
  trash: 'recycling',
  safety: 'street safety',
  snacks: 'after-school snacks',
  custom: 'this problem',
};

/* ---------------- Final script builders (kid + grown-up format) ---------------- */

export function taglineFor(a: Answers): string {
  const name = a.name || 'My App';
  const best = a.pitch?.bestPart;
  const so = a.idea?.so ?? '';
  const byBest: Record<string, string> = {
    offline: `${name} — the app that works when the Wi-Fi doesn't.`,
    game: `${name}: boring stuff, turned into a game.`,
    friends: `${name}: where friends team up.`,
    fast: `${name}. Faster than a fire drill.`,
    stickers: `${name}: stickers for getting stuff done.`,
    private: `${name}. Your stuff stays yours.`,
  };
  if (best && byBest[best.optionId]) return byBest[best.optionId];
  if (best && best.optionId === 'custom' && best.label) {
    const cleaned = stripTrailingPeriod(best.label);
    return `${name}: ${cleaned}.`.length <= 60 ? `${name}: ${cleaned}.` : `${name} — made by a kid, for real heroes.`;
  }
  if (so) return `${name}: ${stripTrailingPeriod(lowerFirst(so))}.`;
  return `${name} — invented by a kid who spotted a real problem.`;
}

function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

/** App-store-style description assembled from every answer, hard-capped at 120 words. */
export function descriptionFor(a: Answers): string {
  const name = a.name || 'My app';
  const hero =
    a.who?.optionId === 'custom'
      ? a.who.customText || 'someone awesome'
      : optionLabel('who', a.who?.optionId ?? '') || 'my heroes';
  const problem =
    a.problem?.optionId === 'custom'
      ? a.problem.customText || 'a problem worth fixing'
      : optionLabel('problem', a.problem?.optionId ?? '') || 'a problem worth fixing';
  const best = a.pitch?.bestPart?.label;
  const ask = a.pitch?.ask?.label;
  const memory = MEMORY_SHORT[a.memory?.optionId ?? ''] ?? 'what it needs';
  const where = WHERE_SHORT[a.where?.optionId ?? ''] ?? 'anywhere';

  const core = [
    `${name} helps ${lowerFirst(hero)}${a.who?.detail ? ` ("${a.who.detail}")` : ''} with a real problem: ${lowerFirst(problem)}.`,
    a.problem?.detail ? `The inventor saw it happen: ${stripTrailingPeriod(a.problem.detail)}.` : '',
    a.idea ? ideaSentence(a.idea.when, a.idea.does, a.idea.so) : '',
    a.idea?.detail ? `It matters because ${stripTrailingPeriod(lowerFirst(a.idea.detail))}.` : '',
    `It remembers ${memory} and works ${where}${a.where?.detail ? ` (${stripTrailingPeriod(a.where.detail)})` : ''}.`,
    best ? `The best part? ${best}.` : '',
    a.share?.detail ? `First fan: ${stripTrailingPeriod(a.share.detail)}.` : '',
    ask ? `Next step: ${ask}.` : '',
  ].filter(Boolean);

  // Drop optional sentences (least-important first) until ≤ 120 words.
  const dropOrder = [6, 5, 7, 4, 3];
  let sentences = [...core];
  let idx = 0;
  while (countWords(sentences.join(' ')) > 120 && idx < dropOrder.length) {
    const dropAt = sentences.findIndex((_, i) => i === dropOrder[idx]);
    if (dropAt >= 0) sentences.splice(dropAt, 1);
    idx += 1;
  }
  let text = sentences.join(' ');
  if (countWords(text) > 120) {
    text = `${text.split(/\s+/).slice(0, 117).join(' ')}…`;
  }
  return text;
}

export function differentiatorFor(a: Answers): string {
  const name = a.name || 'This app';
  const category = PROBLEM_CATEGORY[a.problem?.optionId ?? 'custom'] ?? 'this problem';
  const best = a.pitch?.bestPart?.label ?? 'it was designed start-to-finish by a real kid';
  const where = WHERE_SHORT[a.where?.optionId ?? ''] ?? 'anywhere';
  return `Unlike other apps for ${category}, ${name} ${stripTrailingPeriod(best)} — and it works ${where}, keeps every idea private on the inventor's own device, and was designed by a real kid from a problem they saw with their own eyes.`;
}

/** Grown-up spec in the Master Build Agent v14.3.0 intake field format. */
export function grownUpSpecFor(a: Answers): string {
  const q = (s: string | undefined): string => {
    if (!s) return '""';
    return '"' + s.split(String.fromCharCode(34)).join(String.fromCharCode(39)) + '"';
  };
  const deployMap: Record<string, string> = {
    device: 'device_demo',
    expo: 'class_expo',
    world: 'expo_go -> app stores (grown-up required)',
  };
  const modeMap: Record<string, string> = {
    offline: 'mobile_offline_first',
    online: 'mobile_hybrid',
    both: 'mobile_offline_first',
  };
  const hero =
    a.who?.optionId === 'custom'
      ? a.who.customText || 'unknown'
      : optionLabel('who', a.who?.optionId ?? '') || 'unknown';
  const problem =
    a.problem?.optionId === 'custom'
      ? a.problem.customText || 'unknown'
      : optionLabel('problem', a.problem?.optionId ?? '') || 'unknown';
  return [
    'GROWN-UP SPEC — Master Build Agent v14.3.0 intake format',
    `PROJECT_NAME: ${q(a.name || 'My App')}`,
    `PRIMARY_USER: ${q(lowerFirst(hero))}${a.who?.detail ? `  # aka "${a.who.detail}"` : ''}`,
    `CORE_OUTCOME: ${q(a.idea ? ideaSentence(a.idea.when, a.idea.does, a.idea.so) : '')}`,
    `  PROBLEM_SOURCE: ${q(lowerFirst(problem))}${a.problem?.detail ? ` — ${a.problem.detail}` : ''}`,
    'DATA_CLASSIFICATION: device_local  # anonymous; nothing leaves the device',
    `OPERATING_MODE: ${modeMap[a.where?.optionId ?? 'offline'] ?? 'mobile_offline_first'}`,
    `PERSISTENCE_MODEL: device_local (AsyncStorage)`,
    `DEPLOY_TARGET: ${deployMap[a.share?.optionId ?? 'device'] ?? 'device_demo'}`,
    `BUDGETS: money: ${q(a.budget?.money?.label ?? 'unset')} | time: ${q(a.budget?.time?.label ?? 'unset')}`,
    'STACK: STACK-EXPO (React Native + Expo)',
    `PITCH_READY: ${a.pitch?.bestPart && a.pitch?.ask ? 'true' : 'false'}  TEST_PLAN_READY: ${a.test?.tester ? 'true' : 'false'}`,
  ].join('\n');
}

export function buildFinalScript(a: Answers): FinalScript {
  return {
    name: a.name || 'My Amazing App',
    tagline: taglineFor(a),
    description: descriptionFor(a),
    stack: 'React Native + Expo (with a grown-up helper)',
    differentiator: differentiatorFor(a),
  };
}

/* ---------------- Completeness + portfolio ---------------- */

/** Type guard: true only when every mission has a complete answer. */
export function isCompleteAnswers(a: Partial<Answers> | null | undefined): a is Answers {
  if (!a) return false;
  const nonEmpty = (s?: string): boolean => Boolean(s && s.trim().length > 0);
  return Boolean(
    a.problem?.optionId &&
      (a.problem.optionId !== 'custom' || nonEmpty(a.problem.customText)) &&
      a.problem.detail &&
      a.problem.detail.trim().length >= 2 &&
      a.who?.optionId &&
      (a.who.optionId !== 'custom' || nonEmpty(a.who.customText)) &&
      nonEmpty(a.idea?.when) &&
      nonEmpty(a.idea?.does) &&
      nonEmpty(a.idea?.so) &&
      a.memory?.optionId &&
      (a.memory.optionId !== 'custom' || nonEmpty(a.memory.customText)) &&
      a.where?.optionId &&
      (a.where.optionId !== 'custom' || nonEmpty(a.where.customText)) &&
      a.share?.optionId &&
      (a.share.optionId !== 'custom' || nonEmpty(a.share.customText)) &&
      a.budget?.money &&
      a.budget?.time &&
      nonEmpty(a.name) &&
      a.sketch &&
      (hasSketchContent(a.sketch) || a.sketch.skipped) &&
      a.pitch?.bestPart &&
      a.pitch?.ask &&
      a.test?.tester &&
      a.test?.task &&
      a.test?.watch &&
      a.test?.success
  );
}

export function buildTestPlan(a: Answers): TestPlanRow[] {
  const rows: [string, string, string | undefined][] = [
    ['🙋', 'Tester', a.test?.tester?.label],
    ['🎯', 'The mission', a.test?.task?.label],
    ['👀', 'Watch for', a.test?.watch?.label],
    ['🏆', 'It worked if…', a.test?.success?.label],
  ];
  return rows
    .filter((r) => Boolean(r[2]))
    .map((r) => ({ emoji: r[0], label: r[1], value: r[2] as string }));
}

export function buildBlueprint(a: Answers): BlueprintSummary {
  const money = a.budget?.money ?? UNKNOWN;
  const time = a.budget?.time ?? UNKNOWN;

  const problemLine =
    a.problem?.optionId === 'custom'
      ? a.problem.customText || 'A brand-new problem'
      : optionLabel('problem', a.problem?.optionId ?? '') || 'A problem worth fixing';

  const heroLine =
    a.who?.optionId === 'custom'
      ? a.who.customText || 'Someone special'
      : optionLabel('who', a.who?.optionId ?? '') || 'My heroes';

  const ideaLine = ideaSentence(
    a.idea?.when ?? 'need help',
    a.idea?.does ?? 'helps out',
    a.idea?.so ?? 'things get better'
  );

  const memoryLine =
    a.memory?.optionId === 'custom'
      ? a.memory.customText || 'Whatever it needs'
      : optionLabel('memory', a.memory?.optionId ?? '') || 'Nothing yet';
  const whereLine =
    a.where?.optionId === 'custom'
      ? a.where.customText || 'Anywhere'
      : optionLabel('where', a.where?.optionId ?? '') || 'Anywhere';
  const shareLine =
    a.share?.optionId === 'custom'
      ? a.share.customText || 'My own way'
      : optionLabel('share', a.share?.optionId ?? '') || 'On my device';

  const shareNote =
    a.share?.optionId === 'world'
      ? 'App-store plan: you will need a grown-up helper. Real stores charge a fee (about $25 once for Google Play, about $99 every year for Apple). Prices can change — check with a grown-up!'
      : undefined;

  const moneyNote =
    money.optionId === 'free'
      ? 'Smart start! Free tools can build a LOT.'
      : money.optionId === 'small'
        ? "That's close to Google Play's one-time publish fee. Prices can change — check with a grown-up!"
        : money.optionId === 'yearly'
          ? "That's close to Apple's yearly developer fee. Prices can change — check with a grown-up!"
          : money.optionId === 'sponsor'
            ? 'Next step: show your plan to your sponsor!'
            : undefined;

  const nextSteps = [...BASE_NEXT_STEPS];
  if (money.optionId === 'sponsor') nextSteps.push('Show your money plan to your grown-up helper.');
  if (a.share?.optionId === 'world') nextSteps.push('Ask a grown-up about app-store rules.');
  if (!hasSketchContent(a.sketch)) nextSteps.push('Sketch your first screen on paper!');

  return {
    appName: a.name || 'My Amazing App',
    problemLine,
    heroLine,
    ideaLine,
    memoryLine,
    whereLine,
    shareLine,
    shareNote,
    moneyLine: money.label,
    moneyNote,
    timeLine: time.label,
    pitchLine: a.pitch?.bestPart && a.pitch?.ask ? buildPitchScript(a) : undefined,
    testPlan: buildTestPlan(a),
    hasSketch: hasSketchContent(a.sketch),
    finalScript: buildFinalScript(a),
    grownUpSpec: grownUpSpecFor(a),
    badges: BADGES,
    nextSteps,
  };
}

/** The 30-second pitch script composed from the kid's answers. */
export function buildPitchScript(a: Answers): string {
  const name = a.name || 'My Amazing App';
  const heroLine =
    a.who?.optionId === 'custom'
      ? a.who.customText || 'someone awesome'
      : optionLabel('who', a.who?.optionId ?? '') || 'my heroes';
  const problemLine =
    a.problem?.optionId === 'custom'
      ? a.problem.customText || 'a problem I found'
      : optionLabel('problem', a.problem?.optionId ?? '') || 'a problem worth fixing';
  const bestPart = a.pitch?.bestPart?.label ?? 'it solves a real problem';
  const ask = a.pitch?.ask?.label ?? 'a friend to test it';
  return [
    `My app is ${name}.`,
    `It helps ${lowerFirst(heroLine)} with a big problem: ${lowerFirst(problemLine)}.`,
    `The best part? ${bestPart}!`,
    `To make it real, I need ${ask}.`,
    'Want to hear more?',
  ].join(' ');
}

export function makeBlueprintRecord(a: Answers): SavedBlueprint {
  return {
    id: `bp-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`,
    createdAt: new Date().toISOString(),
    answers: a,
    summary: buildBlueprint(a),
  };
}

/**
 * Migration guard for records saved by older app versions: if the stored
 * summary predates a field (e.g. finalScript), regenerate it from the stored
 * answers so old portfolios keep rendering instead of crashing.
 */
export function ensureCurrentSummary(
  bp: SavedBlueprint
): SavedBlueprint {
  if (bp?.summary?.finalScript?.name && bp.summary.grownUpSpec) return bp;
  if (!bp?.answers) return bp;
  try {
    return { ...bp, summary: buildBlueprint(bp.answers) };
  } catch {
    return bp;
  }
}
