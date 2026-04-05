import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExerciseLookupContext, resolveCanonicalExerciseKey } from '../src/app/exercise-lookup.js';

test('bridge variants normalize to the same canonical key', () => {
  assert.equal(resolveCanonicalExerciseKey('Bridge'), 'bridge');
  assert.equal(resolveCanonicalExerciseKey('Bridge with band'), 'bridge');
  assert.equal(resolveCanonicalExerciseKey('supine bridge'), 'bridge');
});

test('wrist extensor stretch variants normalize and keep modifiers separate', () => {
  const ctx = buildExerciseLookupContext('Wrist Extensor Stretch (elbow fully extended)');
  assert.equal(ctx.canonicalLookupKey, 'wrist_extensor_stretch');
  assert.equal(ctx.normalizedLookup, 'wrist extensor stretch');
  assert.deepEqual(ctx.modifiers, ['elbow fully extended']);
});

test('wrist flexion arom aliases resolve to canonical lookup key', () => {
  assert.equal(resolveCanonicalExerciseKey('Wrist Flexion AROM'), 'wrist_flexion_arom');
  assert.equal(resolveCanonicalExerciseKey('Wrist Flexion Active ROM'), 'wrist_flexion_arom');
  assert.equal(resolveCanonicalExerciseKey('active wrist flexion'), 'wrist_flexion_arom');
});
