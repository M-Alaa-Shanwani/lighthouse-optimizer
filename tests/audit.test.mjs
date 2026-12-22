import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const cli = fileURLToPath(new URL('../skills/lighthouse-optimizer/scripts/audit.mjs', import.meta.url));
const invoke = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', shell: false });
const ok = (...args) => {
  const result = invoke(...args);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
};

function batch(t, reports) {
  const dir = mkdtempSync(join(tmpdir(), 'lighthouse sample '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  reports.forEach((r, i) => writeFileSync(join(dir, i + '.json'), JSON.stringify(r)));
  return dir;
}

function report(score = 1, device = 'mobile') {
  const url = 'https://example.org/catalog?q=private-value';
  return {
    lighthouseVersion: 'test', requestedUrl: url, finalUrl: url,
    configSettings: { formFactor: device, throttlingMethod: 'simulate' },
    categories: {
      performance: { score, auditRefs: [{ id: 'speed-index', weight: 10 }] },
      extra: { score: null, auditRefs: [{ id: 'manual', weight: 0 }] },
    },
    audits: { 'speed-index': { score, numericValue: 1200 }, manual: { score: 0 } },
  };
}

test('keeps devices separate, includes extra categories and avoids URL leakage', t => {
  const dir = batch(t, [report(.91), report(1, 'desktop'), report(.20), report(.99)]);
  const result = ok('report', dir);
  assert.equal(result.mobile.scores.performance.median, 91);
  assert.equal(result.desktop.scores.performance.median, 100);
  assert.equal(result.mobile.scores.extra.median, null);
  assert.equal(result.mobile.metrics.CLS.median, null);
  assert.equal(result.mobile.weightedAuditsToReview.length, 1);
  assert.equal(result.mobile.weightedAuditsToReview[0].failures, 3);
  assert.ok(!JSON.stringify(result).includes('private-value'));
});

test('compares PageSpeed API and Lighthouse JSON, including even medians', t => {
  const before = batch(t, [{ lighthouseResult: report(.82) }, report(.94)]);
  const after = batch(t, [report(.96), report(1)]);
  const result = ok('compare', before, after).mobile;
  assert.equal(result.medianChange.scores.performance, 10);
  assert.equal(result.medianChange.metrics.SI_ms, 0);
  assert.equal(result.medianChange.metrics.LCP_ms, null);
});

test('rejects changed destinations, settings, versions and device sets', t => {
  const initial = batch(t, [report()]);
  for (const other of [
    { ...report(), finalUrl: 'https://example.org/login' },
    { ...report(), lighthouseVersion: 'different' },
    { ...report(), configSettings: { formFactor: 'mobile', throttlingMethod: 'provided' } },
    report(1, 'desktop'),
  ]) {
    assert.equal(invoke('compare', initial, batch(t, [other])).status, 1);
  }
});

test('rejects runtime errors and catches incomplete batches', t => {
  for (const value of [null, {}, { ...report(), runtimeError: { code: 'NO_FCP' } }]) {
    assert.equal(invoke('report', batch(t, [value])).status, 1);
  }
  const partial = batch(t, [report()]);
  writeFileSync(join(partial, '.audit-plan'), JSON.stringify({ devices: ['mobile'], count: 3 }));
  assert.equal(invoke('report', partial).status, 1);
});

test('reports missing scored audits and distinguishes them from zero-weight checks', t => {
  const input = report();
  delete input.audits['speed-index'];
  const result = ok('report', batch(t, [input])).mobile;
  assert.deepEqual(result.weightedAuditsToReview,
    [{ category: 'performance', id: 'speed-index', failures: 0, errors: 1 }]);
});

test('refuses credentialed or non-web URLs before any measurement', () => {
  for (const url of ['file:///local', 'https://user:secret@example.org/', '--help']) {
    const result = invoke('run', url);
    assert.equal(result.status, 1);
    assert.ok(!result.stderr.includes('secret'));
  }
});

test('rejects different requested routes even across profiles', t => {
  const other = report(1, 'desktop');
  other.requestedUrl = 'https://example.org/other';
  assert.equal(invoke('report', batch(t, [report(), other])).status, 1);
});

test('flags restricted coverage and keeps header values private', t => {
  const input = report();
  input.configSettings.onlyCategories = ['performance'];
  input.configSettings.extraHeaders = { 'X-Preview': 'private-header' };
  const result = ok('report', batch(t, [input])).mobile;
  assert.deepEqual(result.settingsToReview, ['filtered audits', 'custom headers']);
  assert.ok(!JSON.stringify(result).includes('private-header'));
});

test('keeps a weak run visible even with a perfect median', t => {
  const result = ok('report', batch(t, [report(), report(.81), report()])).mobile;
  assert.deepEqual(result.scores.performance, { median: 100, min: 81, max: 100, runs: [100, 81, 100] });
});

test('distinguishes missing and failed indexing checks and preserves report dates', t => {
  const dated = report();
  dated.fetchTime = '2026-03-01T10:00:00Z';
  dated.audits['is-crawlable'] = { score: 0 };
  const result = ok('report', batch(t, [dated, report()])).mobile;
  assert.deepEqual(result.crawlChecks, ['fail', 'unknown']);
  assert.deepEqual(result.fetchTimes, ['2026-03-01T10:00:00.000Z', null]);
});

test('rejects mismatched quiet-window settings', t => {
  const initial = batch(t, [report()]);
  for (const key of ['cpuQuietThresholdMs', 'networkQuietThresholdMs', 'pauseAfterFcpMs', 'pauseAfterLoadMs']) {
    const other = report();
    other.configSettings[key] = 5000;
    assert.equal(invoke('compare', initial, batch(t, [other])).status, 1, key);
  }
});

function twoAudits() {
  const input = report();
  input.categories.performance.auditRefs.push({ id: 'image-alt', weight: 5 });
  input.audits['image-alt'] = { score: 1, scoreDisplayMode: 'binary' };
  return input;
}

test('rejects dropped or reweighted category audits, across and within sides', t => {
  const initial = batch(t, [twoAudits()]);
  const dropped = twoAudits();
  dropped.categories.performance.auditRefs.pop();
  const reweighted = twoAudits();
  reweighted.categories.performance.auditRefs[1].weight = 1;
  for (const other of [dropped, reweighted]) {
    assert.equal(invoke('compare', initial, batch(t, [other])).status, 1);
    assert.equal(invoke('report', batch(t, [twoAudits(), other])).status, 1);
  }
});

test('compares cleanly when an audit is notApplicable at runtime', t => {
  const skipped = twoAudits();
  skipped.categories.performance.auditRefs[1].weight = 0;
  skipped.audits['image-alt'] = { score: null, scoreDisplayMode: 'notApplicable' };
  const applicable = batch(t, [twoAudits()]);
  const notApplicable = batch(t, [skipped]);
  ok('compare', applicable, notApplicable);
  ok('compare', notApplicable, applicable);
  ok('report', batch(t, [skipped, twoAudits()]));
  const reweighted = twoAudits();
  reweighted.categories.performance.auditRefs[1].weight = 1;
  assert.equal(invoke('report', batch(t, [skipped, twoAudits(), reweighted])).status, 1);
});

test('accepts navigation reports and rejects snapshot or timespan ones', t => {
  ok('report', batch(t, [{ ...report(), gatherMode: 'navigation' }]));
  for (const gatherMode of ['snapshot', 'timespan']) {
    const other = batch(t, [{ ...report(), gatherMode }]);
    assert.equal(invoke('report', other).status, 1, gatherMode);
    assert.equal(invoke('compare', batch(t, [report()]), other).status, 1, gatherMode);
  }
});
