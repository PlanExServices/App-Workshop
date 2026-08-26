import { describe, expect, it } from 'vitest';
import { buildExportHtml, buildShareText, escapeHtml } from '../src/lib/domain/export';
import { makeBlueprintRecord } from '../src/lib/domain/blueprint';
import { sketchToSvg } from '../src/lib/domain/sketch';
import { completeAnswers } from './helpers';
import type { SavedBlueprint } from '../src/lib/domain/types';

function fixture(overrides: Parameters<typeof completeAnswers>[0] = {}): SavedBlueprint {
  return makeBlueprintRecord(completeAnswers(overrides));
}

describe('export text', () => {
  it('escapeHtml escapes all dangerous characters', () => {
    expect(escapeHtml('<script>&"\'')).toBe('&lt;script&gt;&amp;&quot;&#39;');
  });

  it('builds a plain-text portfolio with every section incl. pitch and test plan', () => {
    const text = buildShareText(fixture());
    expect(text).toContain('“Homework Hero”');
    expect(text).toContain('Tag line: Homework Hero: boring stuff, turned into a game.');
    expect(text).toContain('Problem: People forget homework or due dates');
    expect(text).toContain('When someone forgets something important');
    expect(text).toContain('Money plan: $0 — free tools only');
    expect(text).toContain('🎤 My pitch: My app is Homework Hero.');
    expect(text).toContain('🧪 Test plan:');
    expect(text).toContain('Tester: my best friend');
    expect(text).toContain('What sets it apart:');
    expect(text).toContain('Badges: Problem Spotter');
    expect(text).not.toMatch(/<[a-z]+>/);
  });
});

describe('sketch SVG', () => {
  it('renders strokes as paths and stamps as text in the 1000x1600 space', () => {
    const svg = sketchToSvg(completeAnswers().sketch, 240);
    expect(svg).toContain('viewBox="0 0 1000 1600"');
    expect(svg).toContain('<path');
    expect(svg).toContain('stroke="#241E4E"');
    expect(svg).toContain('⭐');
  });

  it('shows a friendly placeholder when there is no sketch', () => {
    const svg = sketchToSvg({ strokes: [], stamps: [], skipped: true }, 240);
    expect(svg).toContain('No sketch yet');
    expect(svg).not.toContain('<path');
  });
});

describe('printable portfolio worksheet', () => {
  it('is a standalone document with blueprint, sketch, pitch, and test plan', () => {
    const html = buildExportHtml(fixture());
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html).toContain('<title>The App Workshop — Homework Hero</title>');
    expect(html).toContain('OFFICIAL APP PORTFOLIO');
    expect(html).toContain('When someone forgets something important');
    expect(html).toContain('My 30-Second Pitch');
    expect(html).toContain('a friend to test it');
    expect(html).toContain('Test Squad Plan');
    expect(html).toContain('they say WOW');
    expect(html).toContain('<svg');
    expect(html).toContain('The First Screen');
    expect(html).toContain('THE FINAL SCRIPT');
    expect(html).toContain('Tag line:');
    expect(html).toContain('Description:');
    expect(html).toContain('What sets it apart:');
    expect(html).toContain('GROWN-UP SPEC');
    expect(html).toContain('PROJECT_NAME:');
    expect(html).toContain('Screen Artist');
    expect(html).toContain('@page');
    expect(html).not.toMatch(/src=|href=/); // self-contained, no external assets
  });

  it('escapes kid-typed text (no script injection into print output)', () => {
    const evil = fixture({ name: '<script>x</script>' });
    const html = buildExportHtml(evil);
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });
});
