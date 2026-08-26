import { describe, expect, it } from 'vitest';
import {
  descriptionFor,
  differentiatorFor,
  grownUpSpecFor,
  taglineFor,
} from '../src/lib/domain/blueprint';
import { DETAIL_QUESTIONS } from '../src/lib/domain/steps';
import { completeAnswers } from './helpers';

function words(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

describe('tagline', () => {
  it('is non-empty, short, and features the app name', () => {
    const t = taglineFor(completeAnswers());
    expect(t.length).toBeGreaterThan(0);
    expect(words(t)).toBeLessThanOrEqual(12);
    expect(t).toContain('Homework Hero');
  });

  it('falls back through best-part templates to the so-slot', () => {
    const noBest = completeAnswers();
    noBest.pitch = { bestPart: null, ask: { optionId: 'tester', label: 'a friend to test it' } };
    const t = taglineFor(noBest);
    expect(t).toContain('the problem gets smaller');
  });
});

describe('description (120 word max)', () => {
  it('assembles the kid’s answers into at most 120 words and includes the name', () => {
    const d = descriptionFor(completeAnswers());
    expect(words(d)).toBeLessThanOrEqual(120);
    expect(d).toContain('Homework Hero');
    expect(d).toContain('The Forgetters');
    expect(d).toContain('Friday, when the whole class lost their reading logs');
    expect(d).toContain('When someone forgets something important');
  });

  it('still respects the cap with huge custom answers', () => {
    const long = completeAnswers({
      problem: {
        optionId: 'custom',
        customText:
          'the absolutely enormous ongoing catastrophe of every single student losing every single thing every single day of the entire school year without exception',
        detail:
          'on Monday morning at exactly eight oh three when three hundred backpacks simultaneously exploded into a cloud of missing homework and lost permission slips and vanished library books everywhere forever',
      },
      name: 'The Most Incredibly Long Named Application Ever Made By A Fourth Grader Today',
    });
    const d = descriptionFor(long);
    expect(words(d)).toBeLessThanOrEqual(120);
  });
});

describe('differentiator', () => {
  it('names the category, the best part, privacy, and the kid', () => {
    const d = differentiatorFor(completeAnswers());
    expect(d).toContain('apps for homework');
    expect(d).toContain('it turns boring stuff into a game');
    expect(d).toContain("inventor's own device");
    expect(d).toContain('a real kid');
  });
});

describe('grown-up spec (Master Build intake format)', () => {
  it('uses the template field names with the kid’s values', () => {
    const spec = grownUpSpecFor(completeAnswers());
    expect(spec).toContain('PROJECT_NAME: "Homework Hero"');
    expect(spec).toContain('PRIMARY_USER: "my class"');
    expect(spec).toContain('# aka "The Forgetters"');
    expect(spec).toContain('CORE_OUTCOME: "When someone forgets something important');
    expect(spec).toContain('DATA_CLASSIFICATION: device_local');
    expect(spec).toContain('OPERATING_MODE: mobile_offline_first');
    expect(spec).toContain('DEPLOY_TARGET: expo_go -> app stores (grown-up required)');
    expect(spec).toContain('STACK: STACK-EXPO');
    expect(spec).toContain('money: "$0 — free tools only"');
  });
});

describe('creativity nudges', () => {
  it('every key step has a spark micro-question, and the problem one is required', () => {
    for (const id of ['problem', 'who', 'idea', 'where', 'share'] as const) {
      expect(DETAIL_QUESTIONS[id]).toBeDefined();
      expect(DETAIL_QUESTIONS[id]!.question.length).toBeGreaterThan(0);
      expect(DETAIL_QUESTIONS[id]!.placeholder.length).toBeGreaterThan(0);
      expect(DETAIL_QUESTIONS[id]!.praise.length).toBeGreaterThan(0);
    }
    expect(DETAIL_QUESTIONS.problem!.required).toBe(true);
  });
});
