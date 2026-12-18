import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRulePack } from '../src/rules/rulesLoader.js';

test('rule packs load cleanly and mark all rules needs_verification with TODO sourceUrl', () => {
  const sections = [
    { name: 'pf', expectedCount: 9 },
    { name: 'odisha-scholarship', expectedCount: 12 },
    { name: 'education-loan', expectedCount: 8 },
  ];

  for (const { name, expectedCount } of sections) {
    const pack = loadRulePack(name);
    assert.equal(pack.section, name);
    assert.equal(pack.rules.length, expectedCount);

    for (const rule of pack.rules) {
      assert.equal(rule.confidence, 'needs_verification');
      assert.equal(rule.sourceUrl, 'TODO: official link');
      assert.ok(rule.fixSteps.length >= 1);
    }
  }
});

test('loadRulePack rejects unknown section', () => {
  assert.throws(() => loadRulePack('unknown-section'), /Unsupported rule pack/);
});
