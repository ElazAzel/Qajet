import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import test from 'node:test';

// Запускаем настоящий CLI в отдельной папке. Ни pnpm, ни Supabase проекта не вызываются.
function run(t, args, extra = {}) {
  const root = mkdtempSync(join(tmpdir(), 'E2E-local-gates-'));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 3 }));
  for (const dir of ['tools/ci', 'tools/dev', 'apps/web'])
    mkdirSync(join(root, dir), { recursive: true });
  const script = join(root, 'tools/ci/run-local.mjs');
  copyFileSync(new URL('./run-local.mjs', import.meta.url), script);
  copyFileSync(
    new URL('../dev/local-supabase-env.mjs', import.meta.url),
    join(root, 'tools/dev/local-supabase-env.mjs'),
  );
  const win = process.platform === 'win32';
  writeFileSync(
    join(root, win ? 'fixture-db.cmd' : 'fixture-db'),
    win
      ? '@echo off\r\nnode "%~dp0status.mjs"\r\n'
      : '#!/bin/sh\nexec node "$FIXTURE/status.mjs"\n',
    { mode: 0o755 },
  );
  writeFileSync(
    join(root, 'status.mjs'),
    `
    if (!process.env.FAKE_DB) process.exit(1);
    console.log('API_URL=http://127.0.0.1:54321');
    console.log('DB_URL=postgresql://' + process.env.FAKE_DB + ':54322/postgres');
    console.log('ANON_KEY=synthetic-public');
    console.log('SERVICE_ROLE_KEY=synthetic-private');
  `,
  );
  writeFileSync(
    join(root, win ? 'pnpm.cmd' : 'pnpm'),
    win
      ? '@echo off\r\nnode "%~dp0step.mjs" %*\r\n'
      : '#!/bin/sh\nexec node "$FIXTURE/step.mjs" "$@"\n',
    { mode: 0o755 },
  );
  writeFileSync(
    join(root, 'step.mjs'),
    `
    const args = process.argv.slice(2);
    console.log('STEP', ...args, process.env.DATABASE_URL ? 'with-db' : 'no-db');
    if (args.includes(process.env.FAIL_STEP)) process.exit(1);
  `,
  );
  const env = {
    ...process.env,
    FIXTURE: root,
    SUPABASE_BIN: 'fixture-db',
    FAKE_DB: '',
    FAIL_STEP: '',
    DATABASE_URL: 'synthetic-inherited-db',
    ...extra,
  };
  const pathKey = Object.keys(env).find((key) => key.toUpperCase() === 'PATH');
  env[pathKey] = root + delimiter + env[pathKey];
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    env,
    encoding: 'utf8',
    timeout: 20000,
  });
  assert.ifError(result.error);
  const path = join(root, 'gates.local.json');
  assert.equal(existsSync(join(root, 'gates.json')), false);
  return { ...result, report: existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null };
}

test('missing Supabase keeps independent checks running and reports selected gaps', (t) => {
  const r = run(t, ['--only=test,rls-isolation,e2e']);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /STEP test no-db/);
  assert.doesNotMatch(r.stdout, /STEP .*db:migrate|STEP .*playwright/);
  assert.equal(r.report.source, 'local');
  assert.equal(r.report.gates.test, 'PASS');
  assert.equal(r.report.gates.e2e, 'NOT RUN');
  assert.equal(r.report.gates['rls-isolation'], 'NOT RUN');
  assert.equal(r.report.gates.build, 'NOT RUN');
  assert.deepEqual(r.report.blocked, ['rls-isolation', 'e2e']);
  assert.match(r.stderr, /supabase start/);
});

test('explicit subset can pass without a database and --fresh alone proves no reset', (t) => {
  const r = run(t, ['--only=test,e2e', '--skip=e2e', '--fresh']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.report.seeded, false);
  assert.deepEqual(r.report.blocked, []);
  assert.match(r.stdout, /STEP test no-db/);
});

test('a failed step stops its job but preserves later results', (t) => {
  const r = run(t, ['--only=lint-and-typecheck,test'], { FAIL_STEP: 'lint' });
  assert.equal(r.status, 1);
  assert.equal(r.report.gates['lint-and-typecheck'], 'FAIL');
  assert.equal(r.report.gates.test, 'PASS');
  assert.doesNotMatch(r.stdout, /STEP typecheck/);
});

test('seeded means the reset step itself succeeded', (t) => {
  for (const fail of ['db:reset', 'build']) {
    const r = run(t, ['--only=e2e', '--fresh'], { FAKE_DB: '127.0.0.1', FAIL_STEP: fail });
    assert.equal(r.status, 1);
    assert.match(r.stdout, /STEP --filter @qajet\/db db:reset with-db/);
    assert.equal(r.report.seeded, fail !== 'db:reset');
  }
});

test('local API with a non-local database cannot run migrations or reset', (t) => {
  const r = run(t, ['--only=e2e,rls-isolation', '--fresh'], { FAKE_DB: 'remote.invalid' });
  assert.equal(r.status, 1);
  assert.doesNotMatch(r.stdout, /STEP/);
  assert.equal(r.report.seeded, false);
  assert.deepEqual(r.report.blocked, ['rls-isolation', 'e2e']);
  assert.doesNotMatch(
    r.stdout + r.stderr + JSON.stringify(r.report),
    /synthetic-private|postgresql:/,
  );
});

test('invalid selectors fail before any step starts', (t) => {
  for (const arg of ['--only=test,typo', '--skip=typo', '--onnly=test', '--only=']) {
    const r = run(t, [arg]);
    assert.equal(r.status, 1, arg);
    assert.match(r.stderr, /--list/);
    assert.doesNotMatch(r.stdout, /STEP/);
    assert.equal(r.report, null);
  }
});
