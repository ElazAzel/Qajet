import assert from 'node:assert/strict';
import test from 'node:test';
import { launchKeys, launchProblems, minimums } from './launch-contract.mjs';

const sha = 'c'.repeat(40);
function fixture() {
  return {
    sourceSha: sha,
    data: 'synthetic',
    evidence: Object.fromEntries(
      launchKeys.map((key) => [key, { status: 'PASS', sourceSha: sha, report: `qa/run-7/${key}` }]),
    ),
    counts: { ...minimums },
    recoveryMinutes: 240,
    lostMinutes: 60,
    criticalIncidents: 0,
  };
}
test('opening requires all engineering tasks, T28A and external evidence, without assuming T28B', () => {
  assert.equal(launchKeys.filter((k) => /^T\d\d$/.test(k)).length, 27);
  assert.ok(launchKeys.includes('T28A'));
  assert.ok(!launchKeys.includes('T28B'));
  assert.deepEqual(launchProblems(fixture(), sha), []);
  for (const key of launchKeys) {
    const m = fixture();
    m.evidence[key].sourceSha = 'a'.repeat(40);
    assert.ok(launchProblems(m, sha).length);
  }
});
test('unverified or stale runs, live data, short rehearsals and slow recovery block opening', () => {
  for (const input of [
    null,
    {},
    { ...fixture(), data: 'live' },
    { ...fixture(), sourceSha: 'd'.repeat(40) },
    { ...fixture(), lostMinutes: 61 },
    { ...fixture(), recoveryMinutes: 241 },
    { ...fixture(), criticalIncidents: 1 },
    { ...fixture(), recoveryMinutes: null },
  ])
    assert.ok(launchProblems(input, sha).length);
  for (const [key, n] of Object.entries(minimums)) {
    for (const value of [n - 1, String(n), null, 1.5]) {
      const m = fixture();
      m.counts[key] = value;
      assert.ok(launchProblems(m, sha).length);
    }
  }
  const m = fixture();
  m.evidence.T01.report = '  ';
  m.evidence.T27.status = 'NOT RUN';
  assert.equal(launchProblems(m, sha).length, 2);
});
