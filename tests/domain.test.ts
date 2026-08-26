import { describe, expect, it } from 'vitest';
import {
  BADGES,
  BASE_NEXT_STEPS,
  buildBlueprint,
  buildPitchScript,
  buildTestPlan,
  ensureCurrentSummary,
  ideaSentence,
  isCompleteAnswers,
  makeBlueprintRecord,
} from '../src/lib/domain/blueprint';
import {
  CUSTOM_PLACEHOLDERS,
  MONEY_OPTIONS,
  PITCH_ASK_CHIPS,
  PITCH_BEST_CHIPS,
  STEPS,
  TEST_SUCCESS_CHIPS,
  TEST_TASK_CHIPS,
  TEST_TESTER_CHIPS,
  TEST_WATCH_CHIPS,
  TIME_OPTIONS,
  WHEN_CHIPS,
  DOES_CHIPS,
  SO_CHIPS,
} from '../src/lib/domain/steps';
import { suggestNames } from '../src/lib/domain/names';
import { normalizeKidText, normalizeKidTextLive } from '../src/lib/domain/sanitize';
import { hasSketchContent } from '../src/lib/domain/sketch';
import { completeAnswers } from './helpers';

describe('mission catalog integrity', () => {
  it('has 11 missions numbered 1..11 with unique ids', () => {
    expect(STEPS).toHaveLength(11);
    expect(STEPS.map((s) => s.id)).toEqual([...new Set(STEPS.map((s) => s.id))]);
    expect(STEPS.map((s) => s.mission)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it('single-choice missions have at least 3 options with emoji + label', () => {
    for (const step of STEPS.filter((s) => s.kind === 'single')) {
      expect(step.options!.length).toBeGreaterThanOrEqual(3);
      for (const o of step.options!) {
        expect(o.label.length).toBeGreaterThan(0);
        expect(o.emoji.length).toBeGreaterThan(0);
      }
    }
  });

  it('originality-first: problem and who lead with a "my own answer" input (no custom chip needed)', () => {
    const ids = (id: string) => STEPS.find((s) => s.id === id)!.options!.map((o) => o.id);
    expect(ids('problem')).not.toContain('custom'); // custom is the always-first typed input now
    expect(ids('who')).not.toContain('custom');
    expect(CUSTOM_PLACEHOLDERS.problem).toBeTruthy();
    expect(CUSTOM_PLACEHOLDERS.who).toBeTruthy();
  });

  it('the budget mission asks for money AND time', () => {
    expect(STEPS.find((s) => s.id === 'budget')).toBeDefined();
    expect(MONEY_OPTIONS.length).toBeGreaterThanOrEqual(4);
    expect(TIME_OPTIONS.length).toBeGreaterThanOrEqual(3);
    expect(MONEY_OPTIONS.map((o) => o.id)).toContain('free');
  });

  it('sentence builder has word tiles for all three slots', () => {
    expect(WHEN_CHIPS.length).toBeGreaterThanOrEqual(4);
    expect(DOES_CHIPS.length).toBeGreaterThanOrEqual(4);
    expect(SO_CHIPS.length).toBeGreaterThanOrEqual(4);
  });

  it('the portfolio missions exist: sketch, pitch, test', () => {
    for (const id of ['sketch', 'pitch', 'test'] as const) {
      expect(STEPS.find((s) => s.id === id)).toBeDefined();
    }
    expect(PITCH_BEST_CHIPS.length).toBeGreaterThanOrEqual(4);
    expect(PITCH_ASK_CHIPS.length).toBeGreaterThanOrEqual(4);
    expect(TEST_TESTER_CHIPS.length).toBeGreaterThanOrEqual(4);
    expect(TEST_TASK_CHIPS.length).toBeGreaterThanOrEqual(3);
    expect(TEST_WATCH_CHIPS.length).toBeGreaterThanOrEqual(3);
    expect(TEST_SUCCESS_CHIPS.length).toBeGreaterThanOrEqual(3);
  });
});

describe('kid input hygiene', () => {
  it('strips control characters, collapses whitespace, trims, caps length', () => {
    expect(normalizeKidText('  hi\u0000there \n\u200B again  ', 100)).toBe('hi there again');
    expect(normalizeKidText('abcdefghij', 5)).toBe('abcde');
    expect(normalizeKidText('   ', 10)).toBe('');
  });

  it('LIVE variant keeps a trailing space so the space bar advances the cursor', () => {
    expect(normalizeKidTextLive('at recess ', 80)).toBe('at recess ');
    expect(normalizeKidTextLive('at recess  ', 80)).toBe('at recess ');
    expect(normalizeKidTextLive('at recess e', 80)).toBe('at recess e');
    expect(normalizeKidTextLive('  leading', 80)).toBe('leading');
    expect(normalizeKidTextLive('one\u0000two', 80)).toBe('one two');
  });
});

describe('name suggestions', () => {
  it('returns exactly 3 unique, capitalized, two-word names', () => {
    const names = suggestNames('homework', 42);
    expect(names).toHaveLength(3);
    expect(new Set(names).size).toBe(3);
    for (const n of names) expect(n).toMatch(/^[A-Z][A-Za-z-]+ [A-Z][A-Za-z-]+$/);
  });

  it('is deterministic for the same seed and survives unknown problems', () => {
    expect(suggestNames('trash', 7)).toEqual(suggestNames('trash', 7));
    expect(suggestNames('not-a-real-problem', 7)).toHaveLength(3);
  });
});

describe('sketch content', () => {
  it('detects strokes and stamps, and treats empty/skipped as no content', () => {
    expect(hasSketchContent(completeAnswers().sketch)).toBe(true);
    expect(hasSketchContent({ strokes: [], stamps: [] })).toBe(false);
    expect(hasSketchContent({ strokes: [], stamps: [], skipped: true })).toBe(false);
    expect(hasSketchContent(undefined)).toBe(false);
  });
});

describe('portfolio generation', () => {
  it('composes the big-idea sentence in input → transformation → result order', () => {
    const s = buildBlueprint(completeAnswers());
    expect(s.ideaLine).toBe(
      ideaSentence('forgets something important', 'sends a friendly reminder', 'the problem gets smaller')
    );
    expect(s.ideaLine.startsWith('When someone ')).toBe(true);
    expect(s.appName).toBe('Homework Hero');
    expect(s.hasSketch).toBe(true);
  });

  it('builds the 30-second pitch script from the kid answers', () => {
    const script = buildPitchScript(completeAnswers());
    expect(script).toContain('My app is Homework Hero.');
    expect(script).toContain('It helps my class with a big problem:');
    expect(script).toContain('The best part? it turns boring stuff into a game!');
    expect(script).toContain('To make it real, I need a friend to test it.');
    expect(script.endsWith('Want to hear more?')).toBe(true);
  });

  it('builds the four-row test plan', () => {
    const plan = buildTestPlan(completeAnswers());
    expect(plan).toHaveLength(4);
    expect(plan[0]).toEqual({ emoji: '🙋', label: 'Tester', value: 'my best friend' });
    expect(plan[3].label).toBe('It worked if…');
  });

  it('awards all nine badges and at least three next steps', () => {
    const s = buildBlueprint(completeAnswers());
    expect(s.badges).toEqual(BADGES);
    expect(s.badges.length).toBe(9);
    expect(s.nextSteps.length).toBeGreaterThanOrEqual(BASE_NEXT_STEPS.length);
  });

  it('adds a paper-sketch nudge when the kid skipped drawing', () => {
    const skipped = buildBlueprint(
      completeAnswers({ sketch: { strokes: [], stamps: [], skipped: true } })
    );
    expect(skipped.hasSketch).toBe(false);
    expect(skipped.nextSteps.some((t) => t.toLowerCase().includes('paper'))).toBe(true);
  });

  it('adds an honest app-store fee note when sharing with the world', () => {
    const world = buildBlueprint(completeAnswers());
    expect(world.shareNote).toBeTruthy();
    expect(world.shareNote!).toContain('$');
    const local = buildBlueprint(completeAnswers({ share: { optionId: 'device' } }));
    expect(local.shareNote).toBeUndefined();
  });

  it('uses the kid’s own words for custom problems', () => {
    const s = buildBlueprint(
      completeAnswers({ problem: { optionId: 'custom', customText: 'Recess balls go missing' } })
    );
    expect(s.problemLine).toBe('Recess balls go missing');
  });
});

describe('completeness + record creation', () => {
  it('rejects drafts missing portfolio missions', () => {
    const noPitchAsk = completeAnswers();
    noPitchAsk.pitch = { bestPart: { optionId: 'game', label: 'x' }, ask: null };
    expect(isCompleteAnswers(noPitchAsk)).toBe(false);

    const noTestWatch = completeAnswers();
    noTestWatch.test = { tester: { optionId: 'bff', label: 'x' }, task: { optionId: 'pitch', label: 'x' }, watch: null, success: { optionId: 'wow', label: 'x' } };
    expect(isCompleteAnswers(noTestWatch)).toBe(false);

    const emptySketch = completeAnswers();
    emptySketch.sketch = { strokes: [], stamps: [] };
    expect(isCompleteAnswers(emptySketch)).toBe(false);

    const skippedSketch = completeAnswers();
    skippedSketch.sketch = { strokes: [], stamps: [], skipped: true };
    expect(isCompleteAnswers(skippedSketch)).toBe(true);

    expect(isCompleteAnswers(completeAnswers({ name: '' }))).toBe(false);
    expect(isCompleteAnswers(completeAnswers())).toBe(true);
  });

  it('requires one true, original detail about the problem', () => {
    const noDetail = completeAnswers();
    noDetail.problem = { optionId: 'homework' };
    expect(isCompleteAnswers(noDetail)).toBe(false);
    const tinyDetail = completeAnswers();
    tinyDetail.problem = { optionId: 'homework', detail: 'at recess' };
    expect(isCompleteAnswers(tinyDetail)).toBe(true);
  });

  it('creates unique record ids', () => {
    const a = makeBlueprintRecord(completeAnswers());
    const b = makeBlueprintRecord(completeAnswers());
    expect(a.id).not.toBe(b.id);
    expect(a.summary.appName).toBe('Homework Hero');
  });

  it('whitespace-only answers fail completeness (no silent dead Finish)', () => {
    const spaces = completeAnswers();
    spaces.name = '   ';
    expect(isCompleteAnswers(spaces)).toBe(false);
    const spaceyCustom = completeAnswers({
      problem: { optionId: 'custom', customText: '   ', detail: 'at recess' },
    });
    expect(isCompleteAnswers(spaceyCustom)).toBe(false);
  });
});

describe('migration of old saved portfolios', () => {
  it('regenerates a pre-Final-Script summary so old saves keep rendering', () => {
    const rec = makeBlueprintRecord(completeAnswers());
    const legacy = { ...rec, summary: { ...rec.summary } } as typeof rec;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (legacy.summary as any).finalScript = undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (legacy.summary as any).grownUpSpec = undefined;
    const fixed = ensureCurrentSummary(legacy);
    expect(fixed.summary.finalScript.name).toBe('Homework Hero');
    expect(fixed.summary.grownUpSpec).toContain('PROJECT_NAME');
  });

  it('also upgrades answers from the pre-portfolio era (no sketch/pitch/test)', () => {
    const ancient = completeAnswers() as unknown as Record<string, unknown>;
    delete ancient.sketch;
    delete ancient.pitch;
    delete ancient.test;
    const rec = makeBlueprintRecord(ancient as unknown as Parameters<typeof makeBlueprintRecord>[0]);
    const legacy = { ...rec, summary: { ...rec.summary } } as typeof rec;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (legacy.summary as any).finalScript = undefined;
    const fixed = ensureCurrentSummary(legacy);
    expect(fixed.summary.hasSketch).toBe(false);
    expect(fixed.summary.finalScript.name).toBe('Homework Hero');
  });

  it('leaves current records untouched', () => {
    const rec = makeBlueprintRecord(completeAnswers());
    expect(ensureCurrentSummary(rec)).toBe(rec);
  });
});
