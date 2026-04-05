import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveExerciseVideoAssignment } from '../src/app/exercise-video.js';
import { buildExerciseLookupContext } from '../src/app/exercise-lookup.js';
import { VIDEO_MATCHING_CONFIG } from '../src/video/config.js';

function assignFromName(name, overrides = {}) {
  const lookup = buildExerciseLookupContext(name);
  return resolveExerciseVideoAssignment({
    canonicalExerciseId: overrides.canonicalExerciseId ?? null,
    canonicalExerciseName: overrides.canonicalExerciseName ?? lookup.normalizedLookup,
    canonicalLookupKey: lookup.canonicalLookupKey,
    exerciseName: lookup.displayTitle,
    whitelist: [],
    ...overrides
  });
}

test('Bridge resolves to durable YouTube search url', () => {
  const result = assignFromName('Bridge', {
    canonicalExerciseId: 'bridge',
    canonicalExerciseName: 'Glute Bridge'
  });

  assert.equal(result.videoMode, 'search');
  assert.equal(result.videoSource, 'search');
  assert.equal(result.videoLabel, 'Watch video');
  assert.equal(result.video_links.length, 1);
  assert.equal(result.video_links[0], 'https://www.youtube.com/results?search_query=bridge%20exercise');
  assert.equal(result.videoSearchQuery, 'bridge exercise');
});

test('Bridge with band still uses base bridge query', () => {
  const result = assignFromName('Bridge with band', {
    canonicalExerciseId: 'bridge',
    canonicalExerciseName: 'Bridge'
  });

  assert.equal(result.videoMode, 'search');
  assert.equal(result.video_links[0], 'https://www.youtube.com/results?search_query=bridge%20exercise');
  assert.equal(result.videoSearchQuery, 'bridge exercise');
});

test('Wrist Extensor Stretch resolves to search url', () => {
  const result = assignFromName('Wrist Extensor Stretch');
  assert.equal(result.videoMode, 'search');
  assert.equal(result.video_links[0], 'https://www.youtube.com/results?search_query=wrist%20extensor%20stretch%20exercise');
});

test('Wrist Extensor Stretch with parentheses keeps query clean', () => {
  const result = assignFromName('Wrist Extensor Stretch (elbow fully extended)');
  assert.equal(result.videoMode, 'search');
  assert.equal(result.video_links[0], 'https://www.youtube.com/results?search_query=wrist%20extensor%20stretch%20exercise');
});

test('Single Leg Stance resolves to search url', () => {
  const result = assignFromName('Single Leg Stance');
  assert.equal(result.videoMode, 'search');
  assert.equal(result.video_links[0], 'https://www.youtube.com/results?search_query=single%20leg%20stance%20exercise');
});

test('unknown unmatched custom exercise shows unavailable fallback', () => {
  const result = assignFromName('Custom zipper drill no-equipment');

  assert.equal(result.videoMode, 'none');
  assert.equal(result.videoSource, 'none');
  assert.equal(result.videoLabel, '');
  assert.equal(result.video_links.length, 0);
  assert.equal(result.video.message, VIDEO_MATCHING_CONFIG.fallback.message);
});

test('legacy direct watch links are ignored by default', () => {
  const result = resolveExerciseVideoAssignment({
    canonicalExerciseId: null,
    canonicalExerciseName: '',
    canonicalLookupKey: '',
    exerciseName: 'Bird Dog',
    whitelist: [],
    legacyVideoUrl: 'https://www.youtube.com/watch?v=legacy123',
    legacyVideoSource: 'curated'
  });

  assert.equal(result.videoMode, 'none');
  assert.equal(result.video_links.length, 0);
});
