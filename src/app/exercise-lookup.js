const ABBREVIATION_REPLACEMENTS = [
  [/\bactive\s+range\s+of\s+motion\b/g, 'arom'],
  [/\bactive\s+rom\b/g, 'arom'],
  [/\ba\.r\.o\.m\.?\b/g, 'arom'],
  [/\brom\b/g, 'rom'],
  [/\bw\//g, 'with']
];

const TRAILING_MODIFIER_PATTERNS = [
  /\b(?:with|using|plus|add)\s+([a-z0-9][a-z0-9\s-]*)$/i,
  /\b(elbow\s+(?:fully\s+)?extended)$/i,
  /\b(hold\s+\d+\s*(?:seconds?|secs?|minutes?|mins?|sec|min|s))\b/i,
  /\b(?:each|per)\s+(side|leg|arm)\b/i,
  /\b(left|right)\b/i
];

const EXERCISE_ALIASES = [
  {
    canonicalKey: 'bridge',
    aliases: ['bridge', 'glute bridge', 'supine bridge', 'bridging']
  },
  {
    canonicalKey: 'wrist_extensor_stretch',
    aliases: [
      'wrist extensor stretch',
      'wrist extensor stretch elbow extended',
      'wrist extensor stretch elbow fully extended',
      'wrist extensor stretch with elbow extended'
    ]
  },
  {
    canonicalKey: 'wrist_flexion_arom',
    aliases: [
      'wrist flexion arom',
      'wrist flexion active rom',
      'wrist flexion active range of motion',
      'active wrist flexion'
    ]
  },
  {
    canonicalKey: 'single_leg_stance',
    aliases: ['single leg stance', 'single-leg stance', 'sls']
  }
];

const ALIAS_ENTRIES = EXERCISE_ALIASES.flatMap(group =>
  group.aliases.map(alias => ({
    canonicalKey: group.canonicalKey,
    alias,
    normalizedAlias: normalizeLookupText(alias)
  }))
).sort((a, b) => b.normalizedAlias.length - a.normalizedAlias.length);

const ALIAS_BY_NORMALIZED = new Map(ALIAS_ENTRIES.map(entry => [entry.normalizedAlias, entry.canonicalKey]));
const CANONICAL_SEARCH_NAME_BY_KEY = new Map(EXERCISE_ALIASES.map(group => [group.canonicalKey, group.aliases[0]]));

export function normalizeLookupText(value) {
  let normalized = String(value || '').toLowerCase();
  normalized = normalized.replace(/\([^)]*\)/g, ' ');

  for (const [pattern, replacement] of ABBREVIATION_REPLACEMENTS) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized
    .replace(/[–—_/-]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveCanonicalExerciseKey(value) {
  const normalized = normalizeLookupText(value);
  if (!normalized) return '';

  const exact = ALIAS_BY_NORMALIZED.get(normalized);
  if (exact) return exact;

  const prefixed = ALIAS_ENTRIES.find(entry => normalized.startsWith(`${entry.normalizedAlias} `));
  if (prefixed) return prefixed.canonicalKey;

  return normalized.replace(/\s+/g, '_');
}

export function isKnownCanonicalLookupKey(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return CANONICAL_SEARCH_NAME_BY_KEY.has(normalized);
}

export function getCanonicalSearchNameFromLookupKey(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return CANONICAL_SEARCH_NAME_BY_KEY.get(normalized) || '';
}

export function buildExerciseLookupContext(rawName) {
  const raw = String(rawName || '').replace(/[–—]/g, '-').trim();
  const parentheticalNotes = Array.from(raw.matchAll(/\(([^)]*)\)/g)).map(match => match[1].trim()).filter(Boolean);
  let baseWithoutParentheses = raw.replace(/\([^)]*\)/g, ' ');

  const trailingModifiers = [...parentheticalNotes];
  for (const pattern of TRAILING_MODIFIER_PATTERNS) {
    const match = baseWithoutParentheses.match(pattern);
    if (match?.[1]) {
      trailingModifiers.push(match[1].trim());
      baseWithoutParentheses = baseWithoutParentheses.replace(match[0], ' ');
    }
  }

  const normalizedLookup = normalizeLookupText(baseWithoutParentheses);
  const canonicalLookupKey = resolveCanonicalExerciseKey(normalizedLookup);

  return {
    displayTitle: raw.replace(/\s+/g, ' ').trim(),
    normalizedLookup,
    canonicalLookupKey,
    modifiers: trailingModifiers,
    modifierText: trailingModifiers.join('; ')
  };
}

export function getExerciseAliasDefinitions() {
  return EXERCISE_ALIASES.map(group => ({
    canonicalKey: group.canonicalKey,
    aliases: [...group.aliases]
  }));
}
