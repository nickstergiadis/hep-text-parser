import {
  buildFallbackVideo,
  isUsefulExerciseName,
  normalizeExerciseName
} from '../video/matcher.js';
import { getCanonicalSearchNameFromLookupKey, isKnownCanonicalLookupKey, normalizeLookupText } from './exercise-lookup.js';

function resolveCanonicalSearchName({ canonicalExerciseId, canonicalExerciseName = '', canonicalLookupKey = '', exerciseName = '' }) {
  if (isKnownCanonicalLookupKey(canonicalLookupKey)) {
    return getCanonicalSearchNameFromLookupKey(canonicalLookupKey);
  }

  if (!canonicalExerciseId) return '';

  const canonicalName = normalizeExerciseName(canonicalExerciseName || exerciseName);
  if (isUsefulExerciseName(canonicalName)) return canonicalName;

  return '';
}


function buildSearchLink(searchName = '') {
  const normalized = normalizeLookupText(searchName);
  if (!normalized) return { query: '', url: '' };

  const query = `${normalized} exercise`;
  return {
    query,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
  };
}

export function resolveExerciseVideoAssignment({
  canonicalExerciseId,
  canonicalExerciseName = '',
  canonicalLookupKey = '',
  exerciseName = '',
  whitelist,
  legacyVideoUrl = '',
  legacyVideoSource = ''
}) {
  const fallbackVideo = buildFallbackVideo(canonicalExerciseId || null);
  const resolvedSearchName = resolveCanonicalSearchName({
    canonicalExerciseId,
    canonicalExerciseName,
    canonicalLookupKey,
    exerciseName
  });
  const { query: videoSearchQuery, url: videoSearchUrl } = buildSearchLink(resolvedSearchName);

  if (videoSearchUrl && videoSearchQuery) {
    return {
      videoMode: 'search',
      videoSource: 'search',
      videoLabel: 'Watch video',
      videoUrl: videoSearchUrl,
      video_links: [videoSearchUrl],
      videoOverrideUrl: videoSearchUrl,
      videoSearchQuery,
      video: fallbackVideo
    };
  }

  return {
    videoMode: 'none',
    videoSource: 'none',
    videoLabel: '',
    videoUrl: '',
    video_links: [],
    videoOverrideUrl: '',
    videoSearchQuery: '',
    video: fallbackVideo
  };
}
