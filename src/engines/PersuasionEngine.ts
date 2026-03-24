import type { PersuasionProfile } from './types';

// ---------------------------------------------------------------------------
// Word lists for classification
// ---------------------------------------------------------------------------

const LOGIC_WORDS: readonly string[] = [
  'because',
  'therefore',
  'analyze',
  'data',
  'evidence',
  'ratio',
  'probability',
  'logically',
  'calculate',
  'measure',
  'statistic',
  'objectively',
  'reason',
];

const EMOTION_WORDS: readonly string[] = [
  'feel',
  'afraid',
  'hurt',
  'love',
  'frustrated',
  'anxious',
  'worried',
  'angry',
  'scared',
  'happy',
  'sad',
  'overwhelmed',
  'stressed',
];

const HESITATION_WORDS: readonly string[] = [
  'maybe',
  'not sure',
  'what if',
  'might',
  'could',
  "don't know",
  'uncertain',
  'possibly',
  'perhaps',
  'unclear',
];

const DEFENSIVE_PHRASES: readonly string[] = [
  "you don't understand",
  "that's not",
  'wrong',
  'disagree',
  'no but',
  'actually no',
  "you're missing",
];

const AUTHORITY_PHRASES: readonly string[] = [
  'should i',
  "what's the right",
  'tell me',
  'is it correct',
  'best way',
  'what would you',
  'advise me',
  'recommend',
];

// ---------------------------------------------------------------------------
// Pure helper: count matches in lowercased text
// ---------------------------------------------------------------------------

function countMatches(text: string, terms: readonly string[]): number {
  return terms.reduce((count, term) => {
    // Escape special regex characters in the term
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'g');
    const matches = text.match(regex);
    return count + (matches ? matches.length : 0);
  }, 0);
}

// ---------------------------------------------------------------------------
// Public pure functions
// ---------------------------------------------------------------------------

export function createProfile(): PersuasionProfile {
  return {
    logic: 0,
    emotion: 0,
    authority: 0,
    challenge: 0,
    lossAversion: 0,
  };
}

export function classifyMessage(
  profile: PersuasionProfile,
  message: string,
): PersuasionProfile {
  const lower = message.toLowerCase();

  const logicDelta = countMatches(lower, LOGIC_WORDS);
  const emotionDelta = countMatches(lower, EMOTION_WORDS);
  const lossAversionDelta = countMatches(lower, HESITATION_WORDS);
  const defensiveDelta = countMatches(lower, DEFENSIVE_PHRASES);
  const authorityDelta = countMatches(lower, AUTHORITY_PHRASES);

  return {
    logic: profile.logic + logicDelta,
    emotion: profile.emotion + emotionDelta,
    authority: profile.authority + authorityDelta,
    // Defensive language decreases challenge
    challenge: profile.challenge - defensiveDelta,
    lossAversion: profile.lossAversion + lossAversionDelta,
  };
}

export function getDominantStyle(
  profile: PersuasionProfile,
): keyof PersuasionProfile {
  const entries = Object.entries(profile) as [keyof PersuasionProfile, number][];
  return entries.reduce(
    (dominant, [key, value]) => (value > profile[dominant] ? key : dominant),
    entries[0][0],
  );
}
