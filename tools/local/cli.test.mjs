import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./cli.mjs', import.meta.url));
const envPath = fileURLToPath(new URL('../../apps/web/.env.local', import.meta.url));
const snapshot = () => (existsSync(envPath) ? readFileSync(envPath) : null);
const env = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => key.toLowerCase() !== 'path'),
);
env.PATH = '';

for (const mode of ['check', 'bootstrap', 'reset']) {
  test(`${mode}: missing Docker fails before mutations and preserves env`, () => {
    const before = snapshot();
    const result = spawnSync(process.execPath, [cli, mode], { env, encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /docker is not on PATH/);
    assert.equal(result.stdout, '');
    assert.deepEqual(snapshot(), before);
  });
}
test('remote overrides and unknown arguments are rejected before prerequisites', () => {
  for (const args of [
    ['reset', '--linked'],
    ['reset', '--db-url', 'postgres://remote'],
    ['unknown'],
  ]) {
    const result = spawnSync(process.execPath, [cli, ...args], { env, encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /no database URLs or extra flags accepted/);
  }
});
