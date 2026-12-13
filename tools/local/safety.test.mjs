import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkEnv, checkEnvText, credentials, localDocker, localUrl } from './safety.mjs';

const status = {
  DB_URL: 'postgresql://postgres:postgres@127.0.0.1:54322/postgres',
  API_URL: 'http://127.0.0.1:54321',
  ANON_KEY: 'local-anon',
  SERVICE_ROLE_KEY: 'local-service',
};
test('accepts only local expected endpoints from status', () => {
  assert.equal(credentials(status).DATABASE_URL, status.DB_URL);
  for (const url of [
    'https://project.supabase.co',
    'http://127.0.0.1.evil:54321',
    'http://0.0.0.0:54321',
    'http://127.0.0.1:54322',
    'http://127.0.0.1:54321?host=remote',
  ]) {
    assert.throws(() => credentials({ ...status, API_URL: url }));
  }
  assert.throws(() => credentials({ ...status, DB_URL: `${status.DB_URL}?host=remote` }));
  assert.throws(() =>
    credentials({ ...status, DB_URL: status.DB_URL.replace('/postgres', '/production') }),
  );
  assert.throws(() => localUrl(undefined, 'http:', 54321));
});
test('requires both keys and rejects env injection', () => {
  for (const value of [undefined, '', 'secret\nINJECT=true', 'secret$EXPANSION']) {
    assert.throws(() => credentials({ ...status, SERVICE_ROLE_KEY: value }));
  }
});
test('conflicts are refused without revealing secrets', () => {
  const expected = credentials(status);
  assert.doesNotThrow(() => checkEnv({}, expected, 'process'));
  assert.doesNotThrow(() =>
    checkEnvText('NEXT_PUBLIC_SUPABASE_ANON_KEY="local-anon"\n', expected, 'file'),
  );
  assert.throws(
    () => checkEnv({ SUPABASE_SERVICE_ROLE_KEY: 'private-secret' }, expected, 'file'),
    (error) =>
      error.message.includes('SUPABASE_SERVICE_ROLE_KEY') &&
      !error.message.includes('private-secret'),
  );
  assert.throws(() => checkEnvText('DATABASE_URL=\n', expected, 'file'));
  assert.throws(() => checkEnv({ FEATURE_LLM_ASSIST: 'true' }, expected, 'process'));
});
test('rejects remote Docker contexts including loopback TCP tunnels', () => {
  for (const value of ['ssh://host', 'tcp://127.0.0.1:2375', 'tcp://remote:2376', undefined]) {
    assert.throws(() => localDocker(value));
  }
  localDocker('unix:///var/run/docker.sock');
  localDocker('npipe:////./pipe/docker_engine');
});
