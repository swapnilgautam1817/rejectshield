import test from 'node:test';
import assert from 'node:assert/strict';
import { compareFields } from '../src/tools/compareFields.js';

test('compareFields handles case differences as match', () => {
  const res = compareFields({
    fieldType: 'name',
    valueA: 'RAJESH KUMAR PANDA',
    valueB: 'rajesh kumar panda',
  });
  assert.equal(res.status, 'match');
});

test('compareFields handles initials as partial with reason', () => {
  const res = compareFields({
    fieldType: 'name',
    valueA: 'Rajesh K. Panda',
    valueB: 'Rajesh Kumar Panda',
  });
  assert.equal(res.status, 'partial');
  assert.ok(res.reasons[0].toLowerCase().includes('initial'));
});

test('compareFields handles swapped name order as partial', () => {
  const res = compareFields({
    fieldType: 'name',
    valueA: 'Panda Rajesh Kumar',
    valueB: 'Rajesh Kumar Panda',
  });
  assert.equal(res.status, 'partial');
  assert.ok(res.reasons[0].toLowerCase().includes('order'));
});

test('compareFields handles Indian spelling variations as partial', () => {
  const res = compareFields({
    fieldType: 'name',
    valueA: 'Subham Sahoo',
    valueB: 'Subham Sahu',
  });
  assert.equal(res.status, 'partial');
  assert.ok(res.reasons[0].toLowerCase().includes('spelling'));
});

test('compareFields detects swapped day and month in dates', () => {
  const res = compareFields({
    fieldType: 'date',
    valueA: '04/07/2005',
    valueB: '07/04/2005',
  });
  assert.equal(res.status, 'partial');
  assert.ok(res.reasons[0].toLowerCase().includes('swapped'));
});

test('compareFields normalizes YYYY-MM-DD and DD/MM/YYYY to match', () => {
  const res = compareFields({
    fieldType: 'date',
    valueA: '14/08/1995',
    valueB: '1995-08-14',
  });
  assert.equal(res.status, 'match');
});

test('compareFields returns mismatch for different names or dates', () => {
  const nameRes = compareFields({
    fieldType: 'name',
    valueA: 'Rajesh Kumar Panda',
    valueB: 'Ananya Das',
  });
  assert.equal(nameRes.status, 'mismatch');

  const dateRes = compareFields({
    fieldType: 'date',
    valueA: '14/08/1995',
    valueB: '21/04/2005',
  });
  assert.equal(dateRes.status, 'mismatch');
});
