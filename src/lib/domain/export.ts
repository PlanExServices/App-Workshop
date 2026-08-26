import type { SavedBlueprint } from './types';
import { sketchToSvg } from './sketch';
import { buildPitchScript } from './blueprint';

/** Escape kid-typed text before it goes into exported HTML. */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Plain-text portfolio for sharing apps (messages, notes, posts). */
export function buildShareText(bp: SavedBlueprint): string {
  const s = bp.summary;
  const f = s.finalScript;
  const lines = [
    `🛠️ My App Portfolio: “${s.appName}”`,
    `✨ Tag line: ${f ? f.tagline : ''}`,
    '',
    `🐛 Problem: ${s.problemLine}${bp.answers?.problem?.detail ? ` — ${bp.answers.problem.detail}` : ''}`,
    `🦸 Heroes: ${s.heroLine}${bp.answers?.who?.detail ? ` (“${bp.answers.who.detail}”)` : ''}`,
    `💡 Big idea: ${s.ideaLine}`,
    `🧠 Remembers: ${s.memoryLine}`,
    `📶 Works: ${s.whereLine}`,
    `🚀 Sharing: ${s.shareLine}`,
    `💰 Money plan: ${s.moneyLine}`,
    `⏰ Time plan: ${s.timeLine}`,
  ];
  const pitch = s.pitchLine ?? (bp.answers ? buildPitchScript(bp.answers) : undefined);
  if (pitch) {
    lines.push('', `🎤 My pitch: ${pitch}`);
  }
  if (s.testPlan && s.testPlan.length > 0) {
    lines.push('', '🧪 Test plan:');
    for (const row of s.testPlan) lines.push(`   ${row.emoji} ${row.label}: ${row.value}`);
  }
  if (f) {
    lines.push(
      '',
      `🧰 Stack: ${f.stack}`,
      `🏆 What sets it apart: ${f.differentiator}`
    );
  }
  lines.push(
    '',
    `🏅 Badges: ${s.badges.map((b) => b.label).join(', ')}`,
    '',
    '— Made in The App Workshop'
  );
  return lines.join('\n');
}

function boxHtml(label: string, value: string, width: 'w50' | 'w100', withMoreLine = false): string {
  return [
    `<div class="box ${width}">`,
    `<div class="lbl">${escapeHtml(label.toUpperCase())}</div>`,
    `<div class="val">${escapeHtml(value)}</div>`,
    withMoreLine ? '<div class="more"></div>' : '',
    `</div>`,
  ].join('');
}

/**
 * Standalone, ink-friendly printable portfolio worksheet for one blueprint:
 * blueprint boxes + first-screen sketch (SVG) + pitch + test plan + to-do.
 * Self-contained HTML (inline CSS, no external assets) used by:
 *  - expo-print on iOS/Android (print dialog + save-as-PDF file)
 *  - the hidden-iframe print path on web
 */
export function buildExportHtml(bp: SavedBlueprint): string {
  const s = bp.summary;
  const date = new Date(bp.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const badgeHtml = s.badges.map((b) => `<span class="badge">${b.emoji} ${escapeHtml(b.label)}</span>`).join('');
  const todoHtml = s.nextSteps.map((t) => `<div class="item"><span class="cb"></span>${escapeHtml(t)}</div>`).join('');
  const sketchHtml = sketchToSvg(bp.answers?.sketch, 240);
  const pitch = s.pitchLine ?? (bp.answers ? buildPitchScript(bp.answers) : undefined);
  const testRows = (s.testPlan ?? []).map((r) => `<div class="item"><b>${r.emoji} ${escapeHtml(r.label)}:</b> ${escapeHtml(r.value)}</div>`).join('');
  const f = s.finalScript;
  const scriptBlock = f
    ? `<div class="script">
         <div class="lbl">🏁 THE FINAL SCRIPT — STAMPED BY BIT 🤖</div>
         <div class="scriptrow"><b>Name:</b> ${escapeHtml(f.name)}</div>
         <div class="scriptrow"><b>Tag line:</b> ${escapeHtml(f.tagline)}</div>
         <div class="scriptrow"><b>Description:</b> ${escapeHtml(f.description)}</div>
         <div class="scriptrow"><b>Stack:</b> ${escapeHtml(f.stack)}</div>
         <div class="scriptrow"><b>What sets it apart:</b> ${escapeHtml(f.differentiator)}</div>
       </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/>
<title>The App Workshop — ${escapeHtml(s.appName)}</title>
<style>
  @page { margin: 14mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #241E4E; margin: 0 auto; padding: 20px; max-width: 740px; }
  .hdr { border: 3px solid #241E4E; border-radius: 22px; padding: 16px 20px; text-align: center; background: #FFF3D6; }
  .hdr h1 { margin: 2px 0; font-size: 26px; letter-spacing: 0.5px; }
  .meta { font-size: 12px; color: #5E5A7A; font-weight: 700; letter-spacing: 1px; }
  .name { font-size: 28px; font-weight: 900; margin-top: 10px; }
  .by { font-size: 13px; margin-top: 6px; font-weight: 700; color: #5E5A7A; }
  .grid { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
  .box { border: 2.5px solid #241E4E; border-radius: 16px; padding: 12px 14px; }
  .lbl { font-size: 11px; font-weight: 900; letter-spacing: 1.5px; color: #5E5A7A; }
  .val { font-size: 15px; font-weight: 700; margin-top: 4px; line-height: 1.45; }
  .w50 { flex: 1 1 46%; }
  .w100 { flex: 1 1 100%; }
  .more { margin-top: 10px; border-bottom: 2px dotted #9b96b8; height: 18px; }
  .badges { margin-top: 12px; text-align: center; }
  .badge { display: inline-block; border: 2px solid #241E4E; border-radius: 999px; padding: 4px 12px; margin: 3px; font-size: 12px; font-weight: 800; background: #FFF3D6; }
  .sketch { margin-top: 12px; border: 2.5px solid #241E4E; border-radius: 18px; padding: 14px; text-align: center; }
  .sketch h2, .pitch h2, .todo h2, .test h2 { margin: 0 0 6px; font-size: 16px; }
  .pitch { margin-top: 12px; border: 2.5px solid #241E4E; border-radius: 18px; padding: 12px 16px; background: #F3F0FF; }
  .pitch .val { font-size: 16px; font-style: italic; }
  .script { margin-top: 12px; border: 3px solid #241E4E; border-radius: 18px; padding: 14px 16px; background: #FFF3D6; }
  .script .scriptrow { font-size: 13.5px; line-height: 1.55; margin-top: 6px; }
  .script .scriptrow b { font-size: 12px; letter-spacing: 0.5px; }
  .spec { margin-top: 12px; border: 2px dashed #5E5A7A; border-radius: 14px; padding: 12px 14px; background: #F6F5FA; font-family: "SFMono-Regular", Menlo, Consolas, monospace; font-size: 10.5px; line-height: 1.6; white-space: pre-wrap; color: #241E4E; }
  .test { margin-top: 12px; border: 2.5px solid #241E4E; border-radius: 18px; padding: 12px 16px; }
  .todo { margin-top: 12px; border: 2.5px solid #241E4E; border-radius: 18px; padding: 12px 16px; }
  .item { font-size: 14px; font-weight: 700; margin: 9px 0; }
  .cb { display: inline-block; width: 14px; height: 14px; border: 2px solid #241E4E; border-radius: 4px; margin-right: 9px; vertical-align: -2px; }
  .foot { text-align: center; font-size: 11px; color: #5E5A7A; margin-top: 14px; font-weight: 700; }
  @media print { .sketch svg { page-break-inside: avoid; } }
</style></head><body>
<div class="hdr">
  <div class="meta">🛠️ THE APP WORKSHOP — OFFICIAL APP PORTFOLIO</div>
  <h1>📱 ${escapeHtml(s.appName)}</h1>
  <div class="by">Inventor: ______________________________ &nbsp;·&nbsp; Date: ${escapeHtml(date)}</div>
</div>
<div class="grid">
  ${boxHtml('🐛 The Problem', s.problemLine, 'w100', true)}
  ${boxHtml('🦸 The Heroes', s.heroLine, 'w50')}
  ${boxHtml('🧠 It Remembers', s.memoryLine, 'w50')}
  ${boxHtml('💡 The Big Idea', s.ideaLine, 'w100', true)}
  ${boxHtml('📶 It Works', s.whereLine, 'w50')}
  ${boxHtml('🚀 Sharing Plan', s.shareLine, 'w50')}
  ${boxHtml('💰 Money Plan', s.moneyLine, 'w50')}
  ${boxHtml('⏰ Time Plan', s.timeLine, 'w50')}
</div>
<div class="sketch"><h2>🎨 The First Screen</h2>${sketchHtml}</div>
${pitch ? `<div class="pitch"><h2>🎤 My 30-Second Pitch</h2><div class="val">${escapeHtml(pitch)}</div></div>` : ''}
${testRows ? `<div class="test"><h2>🧪 Test Squad Plan</h2>${testRows}</div>` : ''}
${scriptBlock}
${s.grownUpSpec ? `<pre class="spec">${escapeHtml(s.grownUpSpec)}</pre>` : ''}
<div class="badges">${badgeHtml}</div>
<div class="todo"><h2>✅ Inventor To-Do</h2>${todoHtml}</div>
<div class="foot">Made in The App Workshop · 🔒 Ideas stay on the inventor’s device</div>
</body></html>`;
}
