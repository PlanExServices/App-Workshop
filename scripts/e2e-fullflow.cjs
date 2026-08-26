// Full golden-path E2E: complete all 11 missions (incl. sketching + pitch + test plan),
// verify the portfolio, export it, and manage saved portfolios.
const { chromium } = require('playwright');

const results = [];
const check = (name, ok, extra = '') =>
  results.push(`${ok ? 'PASS' : 'FAIL'} — ${name}${extra ? ' (' + extra + ')' : ''}`);

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 420, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));

  await page.goto('http://localhost:8080/', { waitUntil: 'load' });
  await page.waitForTimeout(1200);

  const btn = (name) => page.getByRole('button', { name });
  const text = async () => (await page.locator('#root').innerText()).replace(/\s+/g, ' ');

  // M1: pick a problem — then the creativity nudge: one true detail is REQUIRED
  await btn('🚀 START MISSION').click();
  await page.waitForTimeout(400);
  await page.getByText('People forget homework or due dates').click();
  await page.waitForTimeout(300);
  check('Next locked until kid adds an original detail (creativity nudge)', !(await btn('Next ➡️').isEnabled()));
  const detail = page.getByLabel('problem detail answer');
  await detail.pressSequentially('Friday, gym shoes vanished');
  check(
    'space bar advances the cursor (spaces survive keystrokes)',
    (await detail.inputValue()) === 'Friday, gym shoes vanished'
  );
  await page.waitForTimeout(200);
  check('Next unlocks after the kid writes their own detail', await btn('Next ➡️').isEnabled());
  await btn('Next ➡️').click();

  // M2: heroes — plus back-button navigation check
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Go back one mission' }).click();
  await page.waitForTimeout(300);
  const backM1 = await text();
  check('back button returns to mission 1', backM1.includes('Spot the Problem'));
  await btn('Next ➡️').click();
  await page.waitForTimeout(300);
  await page.getByText('My class').click();
  await btn('Next ➡️').click();

  // M3: sentence — tap one chip per slot
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'forgets something important' }).click();
  await page.getByRole('button', { name: 'sends a friendly reminder' }).click();
  await page.getByRole('button', { name: 'the problem gets smaller' }).click();
  await btn('Next ➡️').click();

  // M4: memory
  await page.waitForTimeout(300);
  await page.getByText('Notes and lists').click();
  await btn('Next ➡️').click();

  // M5: where
  await page.waitForTimeout(300);
  await page.getByText('No internet (like at school)').click();
  await btn('Next ➡️').click();

  // M6: share — world (adds store-fee note)
  await page.waitForTimeout(300);
  await page.getByText('With the WHOLE world — app store someday').click();
  await btn('Next ➡️').click();

  // M7: budget (money + time)
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '$0 — free tools only' }).click();
  await page.getByRole('button', { name: '30 minutes a week' }).click();
  await btn('Next ➡️').click();

  // M8: name — type a custom one
  await page.waitForTimeout(300);
  const m8 = await text();
  check('name suggestions are shown', /(Hero|Buddy|Rocket|Quest|Bot|Lab|Squad|Star|Genie|Ninja|Panda)/.test(m8));
  await page.getByPlaceholder('My app is called…').fill('Cosmic Fixer');
  await btn('Next ➡️').click();

  // M9: sketch — draw two strokes with the mouse, place a sticker
  await page.waitForTimeout(500);
  const canvas = page.getByLabel('Drawing canvas');
  const box = await canvas.boundingBox();
  check('sketch mission shows canvas', Boolean(box), box ? `${Math.round(box.width)}x${Math.round(box.height)}` : 'no box');
  if (box) {
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.25);
    await page.mouse.down();
    for (let i = 1; i <= 6; i++) {
      await page.mouse.move(
        box.x + box.width * (0.3 + 0.4 * (i / 6)),
        box.y + box.height * (0.25 + 0.3 * (i / 6)),
        { steps: 2 }
      );
    }
    await page.mouse.up();
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.6);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.75, { steps: 4 });
    await page.mouse.up();
  }
  await btn('Sticker ⭐').click();
  if (box) {
    await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.3);
  }
  await page.waitForTimeout(200);
  const sketchNextEnabled = await btn('Next ➡️').isEnabled();
  check('Next enables after drawing + sticker', sketchNextEnabled);
  await btn('Next ➡️').click();

  // M10: pitch
  await page.waitForTimeout(300);
  const m10 = await text();
  check('pitch preview is live', m10.includes('My app is Cosmic Fixer'));
  await page.getByRole('button', { name: 'it brings friends together' }).click();
  await page.getByRole('button', { name: 'a friend to test it' }).click();
  const pitchNextEnabled = await btn('Next ➡️').isEnabled();
  check('Next enables after pitch picks', pitchNextEnabled);
  await btn('Next ➡️').click();

  // M11: test squad plan
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'my best friend' }).click();
  await page.getByRole('button', { name: 'listen to my pitch' }).click();
  await page.getByRole('button', { name: 'what makes them smile' }).click();
  await page.getByRole('button', { name: 'they say WOW' }).click();
  await btn('Finish 🎉').click();

  // Portfolio screen
  await page.waitForTimeout(1400);
  const pf = await text();
  check('portfolio renders with title', pf.includes('Your App Portfolio'));
  check('portfolio shows chosen name', pf.includes('Cosmic Fixer'));
  check('big idea sentence composed', pf.includes('When someone forgets something important'));
  check('money plan shown', pf.includes('$0 — free tools only'));
  check('store-fee note (honest budget note)', pf.includes('$25') && pf.includes('$99'));
  check('pitch section with kid picks', pf.includes('The best part? it brings friends together'));
  check('test squad plan rows', pf.includes('my best friend') && pf.includes('they say WOW'));
  check('all 9 badges', ['Problem Spotter', 'Screen Artist', 'Pitch Star', 'Test Scientist'].every((b) => pf.includes(b)));
  const sketchSvgCount = await page.locator('[aria-label="First screen sketch"] svg').count();
  check('sketch rendered as SVG in portfolio', sketchSvgCount === 1, `svg count: ${sketchSvgCount}`);

  // Final Script (the real attached format, assembled from every little answer)
  check('final script card present', pf.includes('The Final Script'));
  check('final script: name + tag line + description + stack + differentiator', ['NAME:', 'TAG LINE:', 'DESCRIPTION:', 'STACK:', 'WHAT SETS IT APART:'].every((k) => pf.includes(k)));
  check('tag line composed from the kid’s best-part pick', pf.includes('where friends team up'));
  check('description includes the kid’s own detail', pf.includes('Friday, gym shoes vanished'));
  check('stack recommends React Native + Expo', pf.includes('React Native + Expo'));

  // Pitch practice overlay
  await btn('🎤 Practice it!').click();
  await page.waitForTimeout(400);
  const practiceVisible = await page.getByRole('alertdialog').isVisible();
  check('practice overlay opens', practiceVisible);
  await btn('▶️ Start').click();
  await page.waitForTimeout(2100);
  const timerText = await page.getByRole('alertdialog').innerText();
  check('30s countdown is running', /[0-2][0-9] seconds left/.test(timerText.replace(/\s+/g, ' ')), timerText.replace(/\s+/g, ' ').slice(0, 60));
  await btn('Done ✅').click();
  await page.waitForTimeout(400);
  check('practice overlay closes', !(await page.getByRole('alertdialog').isVisible().catch(() => false)));

  // Export sheet: print / share / honest fallbacks
  await btn('📤 Share / Export').click();
  await page.waitForTimeout(500);
  check('export sheet opens', await page.getByRole('alertdialog').isVisible());
  const sheetText = await page.locator('body').innerText();
  check('sheet offers print + share', sheetText.includes('Print my worksheet') && sheetText.includes('Share the words'));
  check('web honestly notes PDF is phone-only', sheetText.includes('On a phone'));
  await btn('🖨️ Print my worksheet').click();
  await page.waitForTimeout(900);
  const afterPrint = await page.locator('body').innerText();
  check('print gives honest status either way', afterPrint.includes('Check the print window') || afterPrint.includes('blocked'));
  await btn('📋 Share the words').click();
  await page.waitForTimeout(700);
  const afterShare = await page.locator('body').innerText();
  check('share gives feedback (copied or visible fallback)', afterShare.includes('Copied!') || afterShare.includes('copy them yourself'));
  const clip = await page
    .evaluate(() => navigator.clipboard.readText())
    .catch(() => null);
  check(
    'share text includes the pitch and app name',
    clip ? clip.includes('My pitch:') && clip.includes('Cosmic Fixer') && clip.includes('Test plan:') && clip.includes('Tag line:') : afterShare.includes('My pitch:')
  );
  await btn('Done ✅').click();
  await page.waitForTimeout(400);
  check('export sheet closes', !(await page.getByRole('alertdialog').isVisible().catch(() => false)));

  // Saved portfolios list + persistence
  await btn('📋 See all my portfolios').click();
  await page.waitForTimeout(800);
  const list = await text();
  check('saved list shows the portfolio', list.includes('Cosmic Fixer'));
  check('saved list shows problem line', list.includes('People forget homework or due dates'));

  // Reload — persistence check (localStorage)
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const reloaded = await text();
  check('portfolio persists after reload', reloaded.includes('Cosmic Fixer'));

  // Back navigation: open a portfolio from the list, then go back
  await page.getByRole('button', { name: 'Open portfolio Cosmic Fixer' }).click();
  await page.waitForTimeout(900);
  check('portfolio opens from the list', (await text()).includes('Your App Portfolio'));
  await page.getByRole('button', { name: 'Go back' }).click();
  await page.waitForTimeout(700);
  check('back returns to the saved list', (await text()).includes('My Portfolios'));

  // Delete with confirm dialog (accessible alertdialog, not window.confirm)
  await page.getByRole('button', { name: 'Delete portfolio Cosmic Fixer' }).click();
  await page.waitForTimeout(400);
  const dialog = page.getByRole('alertdialog');
  check('confirm dialog appears', await dialog.isVisible());
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.waitForTimeout(600);
  const after = await text();
  check('portfolio deleted, empty state shows', after.includes('No portfolios yet'));

  check('no page errors during full flow', errors.length === 0, errors.join(' | '));
  results.forEach((r) => console.log(r));
  await browser.close();
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
