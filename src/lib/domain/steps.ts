import type { StepDef, StepId, StepOption } from './types';

/**
 * The mission catalog. Each mission is a kid-friendly "command prompt" that
 * maps to a field of a professional build-intake / product-design spec
 * (see Grown-ups modal). Missions 9-11 form the design portfolio:
 * sketch (wireframe), pitch (value proposition), test plan (user testing).
 *
 * Originality-first: the UI puts "my own answer" inputs BEFORE the quick
 * picks, and DETAIL_QUESTIONS nudges every pick toward a personal detail.
 */
export const STEPS: StepDef[] = [
  {
    id: 'problem',
    mission: 1,
    title: 'Spot the Problem',
    emoji: '🐛',
    kind: 'single',
    mascot:
      "Be a problem detective! What bug in your world would you LOVE to fix? Original detectives write their OWN notes…",
    options: [
      { id: 'homework', label: 'People forget homework or due dates', emoji: '📚' },
      { id: 'supplies', label: 'Stuff gets lost or messy', emoji: '🎒' },
      { id: 'pets', label: 'Nobody remembers to feed the class pet', emoji: '🐹' },
      { id: 'noise', label: "It's too noisy to think", emoji: '🔊' },
      { id: 'chores', label: 'Chores get mixed up at home', emoji: '🧹' },
      { id: 'turns', label: "Arguing over whose turn it is", emoji: '🎮' },
      { id: 'leftout', label: 'Someone feels left out', emoji: '💗' },
      { id: 'trash', label: 'Recycling gets thrown away', emoji: '♻️' },
      { id: 'safety', label: 'Crossing the street feels unsafe', emoji: '🚸' },
      { id: 'snacks', label: 'Kids get hungry after school', emoji: '🍎' },
    ],
  },
  {
    id: 'who',
    mission: 2,
    title: 'Find Your Heroes',
    emoji: '🦸',
    kind: 'single',
    mascot:
      'Every app has heroes — the people (or pets!) it helps. Real designers give heroes a NAME. Who are yours?',
    options: [
      { id: 'me', label: 'Me, myself, and I', emoji: '😎' },
      { id: 'class', label: 'My class', emoji: '🏫' },
      { id: 'family', label: 'My family', emoji: '👨‍👩‍👧‍👦' },
      { id: 'team', label: 'My team or club', emoji: '⚽' },
      { id: 'town', label: 'My neighborhood or town', emoji: '🏘️' },
    ],
  },
  {
    id: 'idea',
    mission: 3,
    title: 'The Big Idea',
    emoji: '💡',
    kind: 'sentence',
    mascot:
      "Build your app's superpower sentence! Tap tiles to start — then change any words to make it YOURS.",
  },
  {
    id: 'memory',
    mission: 4,
    title: 'Brain Check',
    emoji: '🧠',
    kind: 'single',
    mascot:
      "What does your app need to remember? (Don't worry — everything stays safe on the inventor's device.)",
    options: [
      { id: 'nothing', label: 'Nothing — start fresh every time', emoji: '🧼' },
      { id: 'notes', label: 'Notes and lists', emoji: '📝' },
      { id: 'scores', label: 'Scores and stickers', emoji: '⭐' },
      { id: 'art', label: 'Photos and drawings', emoji: '🎨' },
    ],
  },
  {
    id: 'where',
    mission: 5,
    title: 'Where & When',
    emoji: '📶',
    kind: 'single',
    mascot: 'Where will your heroes pull out their phone and use your app? Picture the exact spot!',
    options: [
      { id: 'offline', label: 'No internet (like at school)', emoji: '📵' },
      { id: 'online', label: 'With Wi-Fi or data', emoji: '📶' },
      { id: 'both', label: 'Both — anywhere, anytime', emoji: '🔁' },
    ],
  },
  {
    id: 'share',
    mission: 6,
    title: 'Sharing Plan',
    emoji: '🚀',
    kind: 'single',
    mascot: 'How will you share your invention with the world? Every inventor has a first fan!',
    options: [
      { id: 'device', label: 'On my device — demo day!', emoji: '📱' },
      { id: 'expo', label: 'At a class or club expo', emoji: '🎪' },
      {
        id: 'world',
        label: 'With the WHOLE world — app store someday',
        emoji: '🌍',
        hint: 'Needs a grown-up helper',
      },
    ],
  },
  {
    id: 'budget',
    mission: 7,
    title: 'Money & Time Plan',
    emoji: '💰',
    kind: 'budget',
    mascot:
      'Real inventors make a plan for money and time — even small ones! What is YOUR plan?',
  },
  {
    id: 'name',
    mission: 8,
    title: 'Name It!',
    emoji: '🏷️',
    kind: 'name',
    mascot: 'Every app needs a great name. Borrow one of mine — or invent your own!',
  },
  {
    id: 'sketch',
    mission: 9,
    title: 'Sketch Your Screen!',
    emoji: '🎨',
    kind: 'sketch',
    mascot:
      "Every famous app started as a scribble! Draw the FIRST screen of your app inside your very own phone. No drawing skills needed — stickers count!",
  },
  {
    id: 'pitch',
    mission: 10,
    title: 'Build Your Pitch',
    emoji: '🎤',
    kind: 'pitch',
    mascot:
      'Inventors have 30 seconds to wow someone. Tap the words to build YOUR pitch — then practice it out loud!',
  },
  {
    id: 'test',
    mission: 11,
    title: 'Test Squad Plan',
    emoji: '🧪',
    kind: 'test',
    mascot:
      'Real designers test with real people — like a scientist! Make a plan: who will you test with, and what will you watch for?',
  },
];

/**
 * Micro-questions ("sparks") shown after a kid answers. These pull ORIGINAL
 * thinking out of quick-pickers and feed the final script.
 */
export interface DetailQuestion {
  question: string;
  placeholder: string;
  required?: boolean;
  praise: string;
}

export const DETAIL_QUESTIONS: Partial<Record<StepId, DetailQuestion>> = {
  problem: {
    question: '🔥 When did you SEE it happen? Tell Bit the exact moment — even 3 words!',
    placeholder: 'e.g. Friday, when the gym shoes vanished',
    required: true,
    praise: '🤯 That detail is GOLD, inventor!',
  },
  who: {
    question: '🔥 Give your heroes an inventor nickname!',
    placeholder: 'e.g. The Homework Squad',
    praise: '😍 Named heroes — just like a real design team!',
  },
  idea: {
    question: '🔥 Why does this matter to YOU?',
    placeholder: 'e.g. because I hate losing my reading log',
    praise: '💖 Every real app has a WHY. Now yours does too!',
  },
  where: {
    question: '🔥 Picture it: where are they standing when they open your app?',
    placeholder: 'e.g. by the school gate, in the morning',
    praise: '📍 NOW it feels real — great designers picture the place!',
  },
  share: {
    question: "🔥 Who is the FIRST person you'll show it to?",
    placeholder: 'e.g. my grandma, or my best friend Max',
    praise: '🚀 Every inventor needs a first fan!',
  },
};

/** Placeholders for the always-first "my own answer" input. */
export const CUSTOM_PLACEHOLDERS: Partial<Record<StepId, string>> = {
  problem: 'Type the problem YOU see — even 3 words! ✏️',
  who: 'Type your own heroes — be specific! ✏️',
  memory: 'Something else to remember? ✏️',
  where: 'Somewhere else? Type it! ✏️',
  share: 'Your own sharing idea? ✏️',
};

/** Word tiles for the mad-lib "superpower sentence". */
export const WHEN_CHIPS: string[] = [
  'forgets something important',
  'feels left out',
  'gets bored',
  'has too much to do',
  "can't find their stuff",
  'wants to play',
];

export const DOES_CHIPS: string[] = [
  'sends a friendly reminder',
  'turns it into a game',
  'helps friends team up',
  'keeps score with stickers',
  'shows the steps one by one',
  'makes a cheer sound',
];

export const SO_CHIPS: string[] = [
  'the problem gets smaller',
  'nobody feels left out',
  'it gets done faster',
  'everyone has more fun',
  'the day goes smoother',
];

/** Money options for the budget mission. Fee hints are rounded, kid-friendly
 * versions of real store fees — volatile facts a grown-up should re-check. */
export const MONEY_OPTIONS: StepOption[] = [
  { id: 'free', label: '$0 — free tools only', emoji: '🆓', hint: 'You can build a LOT for free' },
  { id: 'small', label: 'About $25', emoji: '🪙', hint: "Close to Google Play's one-time publish fee" },
  { id: 'yearly', label: 'About $100 a year', emoji: '💵', hint: "Close to Apple's yearly developer fee" },
  { id: 'sponsor', label: 'Find a sponsor', emoji: '🤝', hint: 'Teacher, club, PTA, or a grown-up' },
  { id: 'own', label: 'My own amount', emoji: '✏️' },
];

export const TIME_OPTIONS: StepOption[] = [
  { id: 't15', label: '15 minutes a week', emoji: '⏰' },
  { id: 't30', label: '30 minutes a week', emoji: '🕐' },
  { id: 't60', label: '1 hour a week', emoji: '⏱️' },
  { id: 'sat', label: 'One Saturday a month', emoji: '🗓️' },
];

/** Pitch word tiles. */
export const PITCH_BEST_CHIPS: StepOption[] = [
  { id: 'offline', label: 'it works with NO internet', emoji: '📴' },
  { id: 'game', label: 'it turns boring stuff into a game', emoji: '🎮' },
  { id: 'friends', label: 'it brings friends together', emoji: '🤝' },
  { id: 'fast', label: 'it is SO fast', emoji: '⚡' },
  { id: 'stickers', label: 'it gives out awesome stickers', emoji: '⭐' },
  { id: 'private', label: 'it keeps everything private', emoji: '🔒' },
  { id: 'custom', label: 'something else!', emoji: '✏️' },
];

export const PITCH_ASK_CHIPS: StepOption[] = [
  { id: 'tester', label: 'a friend to test it', emoji: '🧪' },
  { id: 'builder', label: 'a grown-up to help build it', emoji: '🛠️' },
  { id: 'sponsor', label: 'a teacher or club to sponsor it', emoji: '🤝' },
  { id: 'fee', label: '$25 for the app store fee', emoji: '🪙' },
  { id: 'nothing', label: 'nothing — I have got this!', emoji: '😎' },
  { id: 'custom', label: 'something else!', emoji: '✏️' },
];

/** Test squad word tiles. */
export const TEST_TESTER_CHIPS: StepOption[] = [
  { id: 'bff', label: 'my best friend', emoji: '🌟' },
  { id: 'classmate', label: 'a classmate', emoji: '🏫' },
  { id: 'grownup', label: 'a parent or grown-up', emoji: '👨‍👩‍👧' },
  { id: 'sibling', label: 'my sibling', emoji: '🧒' },
  { id: 'teacher', label: 'my teacher', emoji: '🍎' },
  { id: 'team', label: 'my whole team', emoji: '⚽' },
];

export const TEST_TASK_CHIPS: StepOption[] = [
  { id: 'look', label: 'look at my sketched screen', emoji: '👀' },
  { id: 'pitch', label: 'listen to my pitch', emoji: '🎤' },
  { id: 'try', label: 'pretend to tap my buttons', emoji: '👆' },
  { id: 'confuse', label: 'tell me one confusing part', emoji: '🤔' },
];

export const TEST_WATCH_CHIPS: StepOption[] = [
  { id: 'stuck', label: 'where they get stuck', emoji: '🧩' },
  { id: 'smile', label: 'what makes them smile', emoji: '😄' },
  { id: 'ask', label: 'what they ask about', emoji: '❓' },
  { id: 'turn', label: 'if they want another turn', emoji: '🔁' },
];

export const TEST_SUCCESS_CHIPS: StepOption[] = [
  { id: 'nohelp', label: 'they can use it with no help', emoji: '💪' },
  { id: 'wow', label: 'they say WOW', emoji: '😮' },
  { id: 'keep', label: 'they ask to keep it', emoji: '🙏' },
  { id: 'bug', label: 'they spot a bug to fix', emoji: '🐞' },
];

export function getStep(id: StepId): StepDef {
  const step = STEPS.find((s) => s.id === id);
  if (!step) throw new Error(`Unknown step: ${id}`);
  return step;
}

export function optionLabel(stepId: StepId, optionId: string): string | null {
  const step = getStep(stepId);
  const opt = step.options?.find((o) => o.id === optionId);
  return opt ? opt.label : null;
}
