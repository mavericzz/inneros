import { describe, it, expect } from 'vitest';
import {
  createProfile,
  classifyMessage,
  getDominantStyle,
} from '../PersuasionEngine';
import type { PersuasionProfile } from '../types';

// ---------------------------------------------------------------------------
// createProfile
// ---------------------------------------------------------------------------

describe('createProfile', () => {
  it('returns all zeros', () => {
    const profile = createProfile();
    expect(profile).toEqual({
      logic: 0,
      emotion: 0,
      authority: 0,
      challenge: 0,
      lossAversion: 0,
    });
  });

  it('returns a new object on every call', () => {
    const a = createProfile();
    const b = createProfile();
    expect(a).not.toBe(b);
  });
});

// ---------------------------------------------------------------------------
// classifyMessage
// ---------------------------------------------------------------------------

describe('classifyMessage', () => {
  it('increases logic for analytical language', () => {
    const profile = createProfile();
    const result = classifyMessage(
      profile,
      'I analyzed the data and the probability is low',
    );
    expect(result.logic).toBeGreaterThan(0);
  });

  it('increases emotion for emotional language', () => {
    const profile = createProfile();
    const result = classifyMessage(
      profile,
      'I feel frustrated and anxious about this',
    );
    expect(result.emotion).toBeGreaterThan(0);
  });

  it('increases lossAversion for hesitant language', () => {
    const profile = createProfile();
    const result = classifyMessage(
      profile,
      "I'm not sure, maybe I should wait",
    );
    expect(result.lossAversion).toBeGreaterThan(0);
  });

  it('decreases challenge for defensive language', () => {
    const profile = createProfile();
    const result = classifyMessage(
      profile,
      "You don't understand, that's not what I meant",
    );
    expect(result.challenge).toBeLessThan(0);
  });

  it('increases authority for certainty-seeking language', () => {
    const profile = createProfile();
    const result = classifyMessage(
      profile,
      "What's the right approach? Should I do this?",
    );
    expect(result.authority).toBeGreaterThan(0);
  });

  it('returns a new profile object (immutability — original not mutated)', () => {
    const profile = createProfile();
    const result = classifyMessage(profile, 'I feel worried and stressed');
    expect(result).not.toBe(profile);
    expect(profile.emotion).toBe(0);
  });

  it('does not mutate the original profile', () => {
    const profile: PersuasionProfile = {
      logic: 2,
      emotion: 1,
      authority: 0,
      challenge: 0,
      lossAversion: 3,
    };
    const originalLogic = profile.logic;
    classifyMessage(profile, 'I analyzed the data and the evidence is clear');
    expect(profile.logic).toBe(originalLogic);
  });
});

// ---------------------------------------------------------------------------
// getDominantStyle
// ---------------------------------------------------------------------------

describe('getDominantStyle', () => {
  it('returns the key with the highest value', () => {
    const profile: PersuasionProfile = {
      logic: 5,
      emotion: 2,
      authority: 1,
      challenge: 0,
      lossAversion: 3,
    };
    expect(getDominantStyle(profile)).toBe('logic');
  });

  it('returns emotion when emotion is highest', () => {
    const profile: PersuasionProfile = {
      logic: 1,
      emotion: 9,
      authority: 2,
      challenge: -1,
      lossAversion: 4,
    };
    expect(getDominantStyle(profile)).toBe('emotion');
  });

  it('returns authority when authority is highest', () => {
    const profile: PersuasionProfile = {
      logic: 2,
      emotion: 3,
      authority: 7,
      challenge: 1,
      lossAversion: 4,
    };
    expect(getDominantStyle(profile)).toBe('authority');
  });

  it('returns lossAversion when lossAversion is highest', () => {
    const profile: PersuasionProfile = {
      logic: 1,
      emotion: 2,
      authority: 0,
      challenge: -3,
      lossAversion: 6,
    };
    expect(getDominantStyle(profile)).toBe('lossAversion');
  });
});

// ---------------------------------------------------------------------------
// Multiple messages accumulate
// ---------------------------------------------------------------------------

describe('accumulation across multiple messages', () => {
  it('emotion is highest after 3 emotional messages', () => {
    let profile = createProfile();
    profile = classifyMessage(profile, 'I feel afraid and overwhelmed');
    profile = classifyMessage(profile, 'I am so stressed and anxious about this');
    profile = classifyMessage(profile, 'This makes me sad and worried');
    expect(getDominantStyle(profile)).toBe('emotion');
  });

  it('logic accumulates across multiple analytical messages', () => {
    let profile = createProfile();
    const first = classifyMessage(profile, 'I analyze the data logically');
    const second = classifyMessage(first, 'The evidence and statistics are clear');
    expect(second.logic).toBeGreaterThan(first.logic);
  });
});
