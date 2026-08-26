// E2E smoke: load preview, verify home, click START MISSION, pick a problem,
// verify mission 2 appears; then repeat the whole flow inside a sandboxed iframe.
const http = require('node:http');
const { chromium } = require('playwright');

const results = [];
function check(name, ok, extra = '') {
  results.push(`${ok ? 'PASS' : 'FAIL'} — ${name}${extra ? ' (' + extra + ')' : ''}`);
}

async function drive(label, frame, sandboxed) {
  const homeText = await frame.locator('#root').innerText({ timeout: 8000 });
  check(`[${label}] home shows title`, homeText.includes('The App'));
  check(`[${label}] home shows START MISSION`, homeText.includes('START MISSION'));

  const banner = homeText.includes('Preview mode');
  check(`[${label}] preview-mode banner ${sandboxed ? 'EXPECTED (labeled fallback)' : 'should be absent'}`, sandboxed ? banner : !banner);

  await frame.getByRole('button', { name: '🚀 START MISSION' }).click();
  await frame.waitForTimeout(400);
  const m1 = await frame.locator('#root').innerText();
  check(`[${label}] mission 1 (Spot the Problem) opens`, m1.includes('Spot the Problem'));

  await frame.getByText('People forget homework or due dates').click();
  await frame.waitForTimeout(300);
  await frame.getByLabel('problem detail answer').fill('at recess, every single day');
  await frame.waitForTimeout(200);
  const nextEnabled = await frame.getByRole('button', { name: 'Next ➡️' }).isEnabled();
  check(`[${label}] Next enables after picking + own detail`, nextEnabled);

  await frame.getByRole('button', { name: 'Next ➡️' }).click();
  await frame.waitForTimeout(400);
  const m2 = await frame.locator('#root').innerText();
  check(`[${label}] mission 2 (Find Your Heroes) opens`, m2.includes('Find Your Heroes'));
}

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/wrap') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(
        '<!DOCTYPE html><html><body style="margin:0">' +
          '<iframe id="f" sandbox="allow-scripts" src="http://localhost:8080/" style="width:420px;height:800px;border:0"></iframe>' +
          '</body></html>'
      );
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => server.listen(8090, '127.0.0.1', r));

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300));
  });

  // 1) direct load
  await page.goto('http://localhost:8080/', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await drive('direct', page, false);

  // 2) sandboxed iframe load
  await page.goto('http://localhost:8090/wrap', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const appFrame = page.frames().find((f) => f.url().includes('8080'));
  if (!appFrame) {
    check('[sandbox] frame loaded', false);
  } else {
    await drive('sandbox', appFrame, true);
  }

  check('no console/page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  results.forEach((r) => console.log(r));
  await browser.close();
  server.close();
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
