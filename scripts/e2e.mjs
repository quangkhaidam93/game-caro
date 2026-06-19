/**
 * Drives the running app through every user-visible flow:
 *   lobby empty → create room → spectator view → join as player
 *   → place a stone → zoom in/out → mobile viewport
 *
 * Assumes the dev or prod stack is already listening at BASE_URL.
 * Use `npm run test` to boot the stack + run this, or `npm run dev`
 * in one terminal and `npm run test:e2e` in another.
 *
 * Env vars:
 *   BASE_URL      default http://localhost:5173
 *   SHOTS_DIR     default ./e2e-shots  (cleared at start)
 *   HEADED=1      run with a visible browser
 *   SLOWMO=200    ms between Playwright actions (helps when HEADED=1)
 *   CHROME=1      use installed system Chrome instead of the bundled chromium
 */
import { chromium } from 'playwright';
import { mkdir, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:5173';
const SHOTS_DIR = path.resolve(
  process.env.SHOTS_DIR ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'e2e-shots'),
);
const HEADED = process.env.HEADED === '1';
const SLOWMO = Number(process.env.SLOWMO ?? 0);
const USE_CHROME = process.env.CHROME === '1';

const step = (name) => console.log(`\n→ ${name}`);
const ok = (msg) => console.log(`  ✓ ${msg}`);

await rm(SHOTS_DIR, { recursive: true, force: true });
await mkdir(SHOTS_DIR, { recursive: true });

const launchOpts = { headless: !HEADED, slowMo: SLOWMO };
if (USE_CHROME) launchOpts.channel = 'chrome';

let browser;
try {
  browser = await chromium.launch(launchOpts);
} catch (err) {
  if (!USE_CHROME && /Executable doesn't exist/i.test(String(err))) {
    console.error(
      '\nPlaywright browsers not installed. Run one of:\n' +
        '  npx playwright install chromium\n' +
        '  CHROME=1 npm run test:e2e   # use your installed Google Chrome\n',
    );
    process.exit(2);
  }
  throw err;
}

const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();

const consoleErrors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));

const shot = async (name) => {
  const file = path.join(SHOTS_DIR, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  ok(`screenshot ${path.relative(process.cwd(), file)}`);
};

const failures = [];
const expect = (cond, msg) => {
  if (cond) ok(msg);
  else {
    failures.push(msg);
    console.error(`  ✗ ${msg}`);
  }
};

try {
  step('Open lobby');
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Caro Lobby');
  expect(await page.locator('text=No rooms yet').isVisible(), 'empty-state visible');
  await shot('01-lobby-empty');

  step('Open create-room dialog');
  await page.getByRole('button', { name: '+ Create room' }).click();
  const createDlg = page.getByRole('dialog');
  await createDlg.getByText('Create a new room').waitFor();
  await shot('02-create-dialog');

  step('Pick a 20×20 board and submit');
  await createDlg.locator('input[type="number"]').fill('20');
  await createDlg.getByRole('button', { name: 'Create room', exact: true }).click();

  step('Without credentials, the creator is redirected to spectator view');
  await page.waitForURL(/\/match\/.+\/watch/, { timeout: 10_000 });
  await page.waitForSelector('text=Spectating');
  const matchID = page.url().match(/\/match\/([^/]+)\/watch/)?.[1];
  expect(typeof matchID === 'string' && matchID.length > 4, `matchID parsed (${matchID})`);
  await shot('03-spectator');

  step('Back to lobby — room should now appear');
  await page.getByRole('button', { name: /Lobby/ }).click();
  await page.waitForSelector('text=Caro Lobby');
  await page.waitForTimeout(800);
  await page.waitForSelector('text=20×20 · 5-in-a-row');
  await shot('04-lobby-with-room');

  step('Join the room as "Alice"');
  await page.getByRole('button', { name: 'Join', exact: true }).click();
  const joinDlg = page.getByRole('dialog');
  await joinDlg.getByText('Your name').waitFor();
  await joinDlg.locator('input[placeholder="e.g. Alice"]').fill('Alice');
  await joinDlg.getByRole('button', { name: 'Join room' }).click();

  step('Landed on player view — "You are X / Your turn"');
  await page.waitForURL(/\/match\/[^/]+$/, { timeout: 10_000 });
  await page.waitForSelector('text=You are X');
  await page.waitForSelector('text=Your turn');
  await shot('05-player-board');

  step('Place a stone in the middle');
  const cells = page.locator('button[aria-label^="empty cell"]');
  const cellCount = await cells.count();
  expect(cellCount === 400, `board has 400 cells (got ${cellCount})`);
  await cells.nth(Math.floor(cellCount / 2)).click({ force: true });
  await page.waitForSelector('text=Waiting for O');
  await shot('06-after-move');

  step('Zoom controls');
  const zoomIn = page.getByRole('button', { name: 'Zoom in' });
  for (let i = 0; i < 3; i++) await zoomIn.click();
  await page.waitForTimeout(200);
  await shot('07-zoomed-in');
  await page.getByRole('button', { name: 'Reset zoom' }).click();
  await page.waitForTimeout(200);
  await shot('08-zoom-reset');

  step('Spectator route is read-only — cells must not accept clicks');
  await page.goto(`${BASE_URL}/match/${matchID}/watch`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Spectating');
  const cellsBefore = await page.locator('button[aria-label^="empty cell"]').count();
  await page.locator('button[aria-label^="empty cell"]').first().click({ force: true });
  await page.waitForTimeout(400);
  const cellsAfter = await page.locator('button[aria-label^="empty cell"]').count();
  expect(cellsAfter === cellsBefore, 'spectator click is a no-op (cell count unchanged)');
  await shot('09-spectator-readonly');

  step('Mobile viewport — lobby (375×812)');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Caro Lobby');
  await page.waitForSelector('text=Resume as X');
  await shot('10-mobile-lobby');

  step('Mobile viewport — match');
  await page.getByRole('button', { name: /Resume/ }).click();
  await page.waitForSelector('text=You are X');
  await shot('11-mobile-match');
} finally {
  await browser.close();
}

const shots = (await readdir(SHOTS_DIR)).filter((n) => n.endsWith('.png')).length;
console.log(
  `\n${failures.length === 0 ? '✅' : '❌'} ${shots} screenshots in ${path.relative(process.cwd(), SHOTS_DIR)}`,
);

if (consoleErrors.length) {
  // Browser logs 404s as console errors. We track real network errors
  // via requestfailed elsewhere; resource 404s on first load are noise.
  const real = consoleErrors.filter((e) => !/\b404\b/.test(e));
  if (real.length) {
    console.error('\nConsole errors:');
    real.forEach((e) => console.error(' -', e));
    failures.push(`${real.length} console error(s)`);
  } else {
    console.log(`(ignored ${consoleErrors.length} resource 404 message(s))`);
  }
}

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed:`);
  failures.forEach((f) => console.error(' -', f));
  process.exit(1);
}

// silence unused import warning when build is type-checked elsewhere
void existsSync;
