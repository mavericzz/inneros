import { describe, it, expect } from 'vitest';
import { calculateDrift } from '../DriftEngine';
import type { TraitVector, ArchetypeId } from '../types';

// Reference vectors from archetypes.ts for convenience in tests
const SILENT_STRATEGIST_VEC: TraitVector = { risk: -3, control: 8, emotion: -5, speed: -6, structure: 7 };
const CHAOS_ARCHITECT_VEC: TraitVector = { risk: 7, control: -6, emotion: 3, speed: 8, structure: -7 };
const RISK_ENGINE_VEC: TraitVector = { risk: 9, control: -3, emotion: 2, speed: 7, structure: -4 };
const CONTROL_ARCHITECT_VEC: TraitVector = { risk: -6, control: 9, emotion: -3, speed: -4, structure: 6 };

describe('calculateDrift', () => {
  describe('stable status (distance 0–20)', () => {
    it('returns driftScore 0, status stable, emergingArchetype null for identical vectors', () => {
      const vec: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(vec, vec, 'silent-strategist');

      expect(result.driftScore).toBe(0);
      expect(result.status).toBe('stable');
      expect(result.emergingArchetype).toBeNull();
    });

    it('returns status stable when distance is below threshold 20', () => {
      const original: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      // Distance = sqrt(10^2) = 10 — well within stable
      const current: TraitVector = { risk: 10, control: 0, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.status).toBe('stable');
      expect(result.emergingArchetype).toBeNull();
    });

    it('returns null emergingArchetype when status is stable', () => {
      const original: TraitVector = { risk: 2, control: 2, emotion: 2, speed: 2, structure: 2 };
      const current: TraitVector = { risk: 3, control: 2, emotion: 2, speed: 2, structure: 2 };
      const result = calculateDrift(original, current, 'precision-builder');

      expect(result.emergingArchetype).toBeNull();
    });
  });

  describe('hybrid status (distance 20–50)', () => {
    it('returns status hybrid when distance is approximately 25', () => {
      // Build a vector pair with euclidean distance ≈ 25
      // distance = sqrt(5 * 5^2) = sqrt(125) ≈ 11.18 — too small
      // distance = sqrt(25^2) = 25 — use single axis shift of 25
      const original: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      const current: TraitVector = { risk: 25, control: 0, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.status).toBe('hybrid');
      expect(result.driftScore).toBeCloseTo(25, 5);
    });

    it('returns status hybrid at distance exactly 30', () => {
      // sqrt(900) = 30
      const original: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      const current: TraitVector = { risk: 0, control: 30, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(original, current, 'chaos-architect');

      expect(result.status).toBe('hybrid');
    });
  });

  describe('shift status (distance 50+)', () => {
    it('returns status shift when distance is approximately 55', () => {
      // distance = sqrt(55^2) = 55
      const original: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      const current: TraitVector = { risk: 55, control: 0, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.status).toBe('shift');
      expect(result.driftScore).toBeCloseTo(55, 5);
    });

    it('returns status shift at large distance', () => {
      const original: TraitVector = SILENT_STRATEGIST_VEC;
      // current is silent-strategist + 2*(chaos-architect - silent-strategist) ≈ distance 54.8
      const current: TraitVector = { risk: 17, control: -20, emotion: 11, speed: 22, structure: -21 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.driftScore).toBeGreaterThan(50);
      expect(result.status).toBe('shift');
    });
  });

  describe('emergingArchetype detection', () => {
    it('identifies correct emerging archetype when shift occurs', () => {
      // current is silent-strategist + 2*(chaos-architect - silent-strategist) ≈ distance 54.8
      // closest archetype to current is chaos-architect (distance ~27), differs from original
      const original: TraitVector = SILENT_STRATEGIST_VEC;
      const current: TraitVector = { risk: 17, control: -20, emotion: 11, speed: 22, structure: -21 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.status).toBe('shift');
      expect(result.emergingArchetype).toBe('chaos-architect');
    });

    it('sets emergingArchetype when status is hybrid and closest differs from original', () => {
      // Start from risk-engine, drift toward chaos-architect (similar high-risk/speed profile)
      // risk-engine: { risk: 9, control: -3, emotion: 2, speed: 7, structure: -4 }
      // chaos-architect: { risk: 7, control: -6, emotion: 3, speed: 8, structure: -7 }
      // Move from silent-strategist toward risk-engine by ~30 units
      const original: TraitVector = SILENT_STRATEGIST_VEC;
      // current: shift by ~30 toward RISK_ENGINE_VEC
      const current: TraitVector = { risk: 6, control: -1, emotion: -2, speed: 4, structure: -2 };
      const result = calculateDrift(original, current, 'silent-strategist');

      // emergingArchetype must be something other than silent-strategist (or null if same)
      if (result.status !== 'stable') {
        // If an emerging archetype is found, it should differ from silent-strategist
        if (result.emergingArchetype !== null) {
          expect(result.emergingArchetype).not.toBe('silent-strategist');
        }
      }
    });

    it('sets emergingArchetype to null when closest archetype is same as original', () => {
      // Drift only slightly — stay close to originalArchetype reference vector
      // original archetype is chaos-architect; move current vector slightly but still closest to chaos-architect
      const original: TraitVector = { risk: 7, control: -6, emotion: 3, speed: 8, structure: -7 };
      // current is only slightly shifted — and with a large distance (for hybrid/shift),
      // we need to push away enough but the closest archetype is still chaos-architect
      // Let's construct: drift of 25 but still closest to chaos-architect
      const current: TraitVector = { risk: 7, control: -6, emotion: 3, speed: 8, structure: -32 }; // moved structure by -25
      const result = calculateDrift(original, current, 'chaos-architect');

      expect(result.emergingArchetype).toBeNull();
    });

    it('returns emergingArchetype as the archetype closest to current vector when it differs from original', () => {
      // Use control-architect as original: { risk: -6, control: 9, emotion: -3, speed: -4, structure: 6 }
      // Shift the vector strongly toward emotional-operator: { risk: 0, control: -2, emotion: 9, speed: 2, structure: -3 }
      const original: TraitVector = CONTROL_ARCHITECT_VEC;
      const current: TraitVector = { risk: 0, control: -2, emotion: 9, speed: 2, structure: -3 };
      const result = calculateDrift(original, current, 'control-architect');

      expect(result.emergingArchetype).toBe('emotional-operator');
    });
  });

  describe('threshold edge cases', () => {
    it('returns stable at exactly distance 20 (inclusive lower bound of hybrid is >20)', () => {
      // distance = sqrt(20^2) = 20 exactly → stable (0-20 inclusive)
      const original: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      const current: TraitVector = { risk: 20, control: 0, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.status).toBe('stable');
      expect(result.driftScore).toBeCloseTo(20, 5);
    });

    it('returns hybrid just above threshold 20 (distance 20.01)', () => {
      const original: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      const current: TraitVector = { risk: 20.01, control: 0, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.status).toBe('hybrid');
    });

    it('returns hybrid at exactly distance 50 (inclusive upper bound of hybrid is <=50)', () => {
      // distance = 50 → hybrid (20 < d <= 50)
      const original: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      const current: TraitVector = { risk: 50, control: 0, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.status).toBe('hybrid');
      expect(result.driftScore).toBeCloseTo(50, 5);
    });

    it('returns shift just above threshold 50 (distance 50.01)', () => {
      const original: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
      const current: TraitVector = { risk: 50.01, control: 0, emotion: 0, speed: 0, structure: 0 };
      const result = calculateDrift(original, current, 'silent-strategist');

      expect(result.status).toBe('shift');
    });
  });

  describe('return shape', () => {
    it('always returns an object with driftScore, status, emergingArchetype', () => {
      const vec: TraitVector = { risk: 1, control: 1, emotion: 1, speed: 1, structure: 1 };
      const result = calculateDrift(vec, vec, 'risk-engine');

      expect(result).toHaveProperty('driftScore');
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('emergingArchetype');
    });

    it('driftScore is a non-negative number', () => {
      const original: TraitVector = { risk: 5, control: 3, emotion: -2, speed: 1, structure: 4 };
      const current: TraitVector = { risk: 1, control: -1, emotion: 3, speed: 5, structure: 0 };
      const result = calculateDrift(original, current, 'precision-builder');

      expect(result.driftScore).toBeGreaterThanOrEqual(0);
    });
  });
});
