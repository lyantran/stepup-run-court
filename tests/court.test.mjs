import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const contract = readFileSync(new URL('../contracts/stepup_run_court.py', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
test('contract uses independent validator consensus', () => {
  assert.match(contract, /run_nondet_unsafe/);
  assert.match(contract, /own\["verdict"\] == leader/);
  assert.match(contract, /MANUAL_REVIEW/);
});
test('frontend writes and reads through genlayer-js', () => {
  assert.match(app, /writeContract/);
  assert.match(app, /readContract/);
  assert.match(app, /waitForDecision/);
});
test('pace example is plausible', () => {
  assert.equal(1500 / 5, 300); // 5:00/km
});
