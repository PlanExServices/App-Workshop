/**
 * Domain types for The App Workshop.
 * Pure TypeScript — no React Native imports (port boundary per spec).
 */

export type StepId =
  | 'problem'
  | 'who'
  | 'idea'
  | 'memory'
  | 'where'
  | 'share'
  | 'budget'
  | 'name'
  | 'sketch'
  | 'pitch'
  | 'test';

export type StepKind = 'single' | 'sentence' | 'budget' | 'name' | 'sketch' | 'pitch' | 'test';

export interface StepOption {
  id: string;
  label: string;
  emoji: string;
  hint?: string;
}

export interface StepDef {
  id: StepId;
  mission: number;
  title: string;
  emoji: string;
  /** What Bit the robot says for this mission. */
  mascot: string;
  kind: StepKind;
  options?: StepOption[];
}

export interface SentenceSlots {
  when: string;
  does: string;
  so: string;
  /** The kid's "why does this matter to me?" micro-answer. */
  detail?: string;
}

/** A chosen option plus its human-readable label (label may come from kid typing). */
export interface LabeledPick {
  optionId: string;
  label: string;
}

/** A single-choice answer: quick pick or the kid's own typed answer,
 *  plus an optional (sometimes required) originality micro-detail. */
export interface SingleAnswer {
  optionId: string;
  customText?: string;
  detail?: string;
}

/* ---------- Sketch (mission 9) ---------- */

/** Canvas coordinate space is 1000 wide x 1600 tall (a phone screen). */
export const SKETCH_VB_W = 1000;
export const SKETCH_VB_H = 1600;

export interface SketchPoint {
  x: number;
  y: number;
}

export interface SketchStroke {
  color: string;
  width: number;
  points: SketchPoint[];
}

export interface SketchStamp {
  emoji: string;
  x: number;
  y: number;
  size: number;
}

export interface SketchData {
  strokes: SketchStroke[];
  stamps: SketchStamp[];
  skipped?: boolean;
}

/* ---------- Pitch (mission 10) ---------- */

export interface PitchData {
  bestPart: LabeledPick | null;
  ask: LabeledPick | null;
}

/* ---------- Test plan (mission 11) ---------- */

export interface TestData {
  tester: LabeledPick | null;
  task: LabeledPick | null;
  watch: LabeledPick | null;
  success: LabeledPick | null;
}

/* ---------- Answers & results ---------- */

export interface Answers {
  problem: SingleAnswer;
  who: SingleAnswer;
  idea: SentenceSlots;
  memory: SingleAnswer;
  where: SingleAnswer;
  share: SingleAnswer;
  budget: { money: LabeledPick | null; time: LabeledPick | null };
  name: string;
  sketch: SketchData;
  pitch: PitchData;
  test: TestData;
}

/** The final, professional-format script auto-assembled from every answer. */
export interface FinalScript {
  name: string;
  tagline: string;
  description: string;
  stack: string;
  differentiator: string;
}

export interface Badge {
  emoji: string;
  label: string;
}

export interface TestPlanRow {
  emoji: string;
  label: string;
  value: string;
}

export interface BlueprintSummary {
  appName: string;
  problemLine: string;
  heroLine: string;
  ideaLine: string;
  memoryLine: string;
  whereLine: string;
  shareLine: string;
  shareNote?: string;
  moneyLine: string;
  moneyNote?: string;
  timeLine: string;
  pitchLine?: string;
  testPlan?: TestPlanRow[];
  hasSketch: boolean;
  finalScript: FinalScript;
  grownUpSpec: string;
  badges: Badge[];
  nextSteps: string[];
}

export interface SavedBlueprint {
  id: string;
  createdAt: string;
  answers: Answers;
  summary: BlueprintSummary;
}
