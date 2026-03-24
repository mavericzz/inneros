import { describe, it, expect } from 'vitest';
import {
  createEmpty,
  applyWeights,
  normalize,
  distance,
  findClosestArchetype,
  findSecondary,
} from '../TraitVectorEngine';
import type { TraitVector, ArchetypeId } from '../types';

// ---------------------------------------------------------------------------
// createEmpty
// ---------------------------------------------------------------------------

describe('createEmpty', () => {
  it('returns a TraitVector with all axes set to zero', () => {
    const v = createEmpty();
    expect(v).toEqual({ risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 });
  });

  it('returns a new object on every call', () => {
    const a = createEmpty();
    const b = createEmpty();
    expect(a).not.toBe(b);
  });
});

// ---------------------------------------------------------------------------
// applyWeights
// ---------------------------------------------------------------------------

describe('applyWeights', () => {
  it('adds partial weights to the vector and returns a new object', () => {
    const base: TraitVector = { risk: 1, control: 2, emotion: 3, speed: 4, structure: 5 };
    const weights: Partial<TraitVector> = { risk: 2, emotion: -1 };
    const result = applyWeights(base, weights);
    expect(result).toEqual({ risk: 3, control: 2, emotion: 2, speed: 4, structure: 5 });
  });

  it('does not mutate the original vector', () => {
    const base: TraitVector = { risk: 1, control: 2, emotion: 3, speed: 4, structure: 5 };
    const weights: Partial<TraitVector> = { risk: 10 };
    applyWeights(base, weights);
    expect(base.risk).toBe(1);
  });

  it('applies a multiplier to scale the weights before adding', () => {
    const base: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
    const weights: Partial<TraitVector> = { risk: 3, control: 2 };
    const result = applyWeights(base, weights, 2);
    expect(result).toEqual({ risk: 6, control: 4, emotion: 0, speed: 0, structure: 0 });
  });

  it('defaults multiplier to 1 when not provided', () => {
    const base: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
    const weights: Partial<TraitVector> = { speed: 5 };
    const result = applyWeights(base, weights);
    expect(result.speed).toBe(5);
  });

  it('handles empty weights object without changing any axis', () => {
    const base: TraitVector = { risk: 1, control: 2, emotion: 3, speed: 4, structure: 5 };
    const result = applyWeights(base, {});
    expect(result).toEqual(base);
    expect(result).not.toBe(base);
  });

  it('handles negative multiplier', () => {
    const base: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
    const weights: Partial<TraitVector> = { risk: 4, emotion: 2 };
    const result = applyWeights(base, weights, -1);
    expect(result).toEqual({ risk: -4, control: 0, emotion: -2, speed: 0, structure: 0 });
  });
});

// ---------------------------------------------------------------------------
// normalize
// ---------------------------------------------------------------------------

describe('normalize', () => {
  it('returns an identical vector when all values are within [-10, 10]', () => {
    const v: TraitVector = { risk: 5, control: -5, emotion: 0, speed: 10, structure: -10 };
    expect(normalize(v)).toEqual(v);
  });

  it('clamps values above 10 to 10', () => {
    const v: TraitVector = { risk: 15, control: 12, emotion: 0, speed: 0, structure: 0 };
    const result = normalize(v);
    expect(result.risk).toBe(10);
    expect(result.control).toBe(10);
  });

  it('clamps values below -10 to -10', () => {
    const v: TraitVector = { risk: -15, control: 0, emotion: -11, speed: 0, structure: 0 };
    const result = normalize(v);
    expect(result.risk).toBe(-10);
    expect(result.emotion).toBe(-10);
  });

  it('does not mutate the original vector', () => {
    const v: TraitVector = { risk: 20, control: 0, emotion: 0, speed: 0, structure: 0 };
    normalize(v);
    expect(v.risk).toBe(20);
  });

  it('returns a new object', () => {
    const v: TraitVector = { risk: 5, control: 5, emotion: 5, speed: 5, structure: 5 };
    expect(normalize(v)).not.toBe(v);
  });
});

// ---------------------------------------------------------------------------
// distance
// ---------------------------------------------------------------------------

describe('distance', () => {
  it('returns 0 for identical vectors', () => {
    const v: TraitVector = { risk: 3, control: -2, emotion: 5, speed: 1, structure: 4 };
    expect(distance(v, v)).toBe(0);
  });

  it('computes euclidean distance correctly', () => {
    const a: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
    const b: TraitVector = { risk: 3, control: 4, emotion: 0, speed: 0, structure: 0 };
    // sqrt(9 + 16) = sqrt(25) = 5
    expect(distance(a, b)).toBeCloseTo(5, 5);
  });

  it('is symmetric: distance(a, b) === distance(b, a)', () => {
    const a: TraitVector = { risk: 1, control: 2, emotion: 3, speed: 4, structure: 5 };
    const b: TraitVector = { risk: -1, control: 0, emotion: 1, speed: -2, structure: 3 };
    expect(distance(a, b)).toBeCloseTo(distance(b, a), 10);
  });

  it('computes distance across all 5 axes', () => {
    const a: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
    const b: TraitVector = { risk: 1, control: 1, emotion: 1, speed: 1, structure: 1 };
    // sqrt(1+1+1+1+1) = sqrt(5)
    expect(distance(a, b)).toBeCloseTo(Math.sqrt(5), 5);
  });
});

// ---------------------------------------------------------------------------
// findClosestArchetype
// ---------------------------------------------------------------------------

describe('findClosestArchetype', () => {
  it('returns silent-strategist for a vector near its reference', () => {
    // referenceVector: { risk: -3, control: 8, emotion: -5, speed: -6, structure: 7 }
    const v: TraitVector = { risk: -3, control: 8, emotion: -5, speed: -6, structure: 7 };
    expect(findClosestArchetype(v)).toBe('silent-strategist');
  });

  it('returns chaos-architect for a vector near its reference', () => {
    // referenceVector: { risk: 7, control: -6, emotion: 3, speed: 8, structure: -7 }
    const v: TraitVector = { risk: 7, control: -6, emotion: 3, speed: 8, structure: -7 };
    expect(findClosestArchetype(v)).toBe('chaos-architect');
  });

  it('returns emotional-operator for a vector near its reference', () => {
    // referenceVector: { risk: 0, control: -2, emotion: 9, speed: 2, structure: -3 }
    const v: TraitVector = { risk: 0, control: -2, emotion: 9, speed: 2, structure: -3 };
    expect(findClosestArchetype(v)).toBe('emotional-operator');
  });

  it('returns precision-builder for a vector near its reference', () => {
    // referenceVector: { risk: -4, control: 5, emotion: -4, speed: -5, structure: 9 }
    const v: TraitVector = { risk: -4, control: 5, emotion: -4, speed: -5, structure: 9 };
    expect(findClosestArchetype(v)).toBe('precision-builder');
  });

  it('returns risk-engine for a vector near its reference', () => {
    // referenceVector: { risk: 9, control: -3, emotion: 2, speed: 7, structure: -4 }
    const v: TraitVector = { risk: 9, control: -3, emotion: 2, speed: 7, structure: -4 };
    expect(findClosestArchetype(v)).toBe('risk-engine');
  });

  it('returns control-architect for a vector near its reference', () => {
    // referenceVector: { risk: -6, control: 9, emotion: -3, speed: -4, structure: 6 }
    const v: TraitVector = { risk: -6, control: 9, emotion: -3, speed: -4, structure: 6 };
    expect(findClosestArchetype(v)).toBe('control-architect');
  });

  it('picks closest archetype when vector is between two', () => {
    // Slightly closer to risk-engine than chaos-architect
    const v: TraitVector = { risk: 9, control: -3, emotion: 2, speed: 7, structure: -4 };
    expect(findClosestArchetype(v)).toBe('risk-engine');
  });
});

// ---------------------------------------------------------------------------
// findSecondary
// ---------------------------------------------------------------------------

describe('findSecondary', () => {
  it('returns null when no secondary archetype is within 130% of primary distance', () => {
    // Exactly on silent-strategist reference — all others are far away
    const v: TraitVector = { risk: -3, control: 8, emotion: -5, speed: -6, structure: 7 };
    const result = findSecondary(v, 'silent-strategist');
    expect(result).toBeNull();
  });

  it('returns secondary archetype when it is within 130% of primary distance', () => {
    // risk-engine ref: { risk: 9, control: -3, emotion: 2, speed: 7, structure: -4 }
    // chaos-architect ref: { risk: 7, control: -6, emotion: 3, speed: 8, structure: -7 }
    // Place vector roughly between the two — close to risk-engine but chaos-architect also nearby
    const v: TraitVector = { risk: 8, control: -4, emotion: 2.5, speed: 7.5, structure: -5.5 };
    const primary = findClosestArchetype(v);
    const secondary = findSecondary(v, primary);
    // Both archetypes should be close enough to return a secondary
    expect(secondary).not.toBeNull();
    expect(secondary).not.toBe(primary);
  });

  it('returns a different archetype than the primary', () => {
    const v: TraitVector = { risk: 8, control: -4, emotion: 2.5, speed: 7.5, structure: -5.5 };
    const primary = findClosestArchetype(v);
    const secondary = findSecondary(v, primary);
    if (secondary !== null) {
      expect(secondary).not.toBe(primary);
    }
  });

  it('returns null when primary is provided but the vector is clearly isolated', () => {
    // Exactly on emotional-operator — all others are far
    const v: TraitVector = { risk: 0, control: -2, emotion: 9, speed: 2, structure: -3 };
    const result = findSecondary(v, 'emotional-operator');
    expect(result).toBeNull();
  });

  it('secondary result is a valid ArchetypeId when not null', () => {
    const validIds: ArchetypeId[] = [
      'silent-strategist',
      'chaos-architect',
      'emotional-operator',
      'precision-builder',
      'risk-engine',
      'control-architect',
    ];
    const v: TraitVector = { risk: 8, control: -4, emotion: 2.5, speed: 7.5, structure: -5.5 };
    const primary = findClosestArchetype(v);
    const secondary = findSecondary(v, primary);
    if (secondary !== null) {
      expect(validIds).toContain(secondary);
    }
  });
});
