/**
 * One-shot integration test:
 *   1. Spawn `npm run dev` (server :8000 + Vite :5173) as a child process
 *   2. Wait until both ports are responding
 *   3. Run scripts/e2e.mjs against http://localhost:5173
 *   4. Kill the dev stack on success, failure, or SIGINT
 *
 * Usage:
 *   npm run test              # full boot + drive
 *   HEADED=1 npm run test     # see the browser
 *   CHROME=1 npm run test     # use installed Chrome (skip playwright download)
 */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

const log = (...a) => console.log('[test]', ...a);
const err = (...a) => console.error('[test]', ...a);

const dev = spawn('npm', ['run', 'dev'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, FORCE_COLOR: '0' },
});

let devOutput = '';
const tap = (chunk) => {
  const s = chunk.toString();
  devOutput += s;
  process.stdout.write(s.replace(/^/gm, '[dev] '));
};
dev.stdout.on('data', tap);
dev.stderr.on('data', tap);

const cleanup = (code) => {
  if (dev.pid && !dev.killed) {
    try {
      process.kill(-dev.pid, 'SIGTERM');
    } catch {
      dev.kill('SIGTERM');
    }
  }
  process.exit(code ?? 0);
};
process.on('SIGINT', () => cleanup(130));
process.on('SIGTERM', () => cleanup(143));

const waitForPort = async (url, label, timeoutMs = 60_000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok || res.status === 404) {
        log(`${label} ready`);
        return;
      }
    } catch {
      /* not up yet */
    }
    await sleep(500);
  }
  throw new Error(`${label} not ready within ${timeoutMs}ms`);
};

try {
  log('booting dev stack…');
  await waitForPort('http://localhost:5173/', 'vite');
  await waitForPort('http://localhost:8000/games', 'server');

  log('running e2e drive…');
  const e2e = spawn('node', [path.join(here, 'e2e.mjs')], {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
  });

  const code = await new Promise((resolve) => e2e.on('close', resolve));
  log(`e2e exited with code ${code}`);
  cleanup(code ?? 0);
} catch (e) {
  err('failed:', e instanceof Error ? e.message : e);
  err('--- last dev output ---');
  err(devOutput.split('\n').slice(-40).join('\n'));
  cleanup(1);
}
