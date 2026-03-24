import { describe, it, expect } from 'vitest';
import { ARCHETYPES } from '../archetypes';
import type { Archetype, ArchetypeId } from '../types';

const EXPECTED_ARCHETYPE_IDS: ArchetypeId[] = [
  'silent-strategist',
  'chaos-architect',
  'emotional-operator',
  'precision-builder',
  'risk-engine',
  'control-architect',
];

const REQUIRED_TRAIT_AXES = ['risk', 'control', 'emotion', 'speed', 'structure'] as const;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

describe('ARCHETYPES', () => {
  it('defines exactly 6 archetypes', () => {
    const ids = Object.keys(ARCHETYPES);
    expect(ids).toHaveLength(6);
  });

  it('contains all expected archetype ids', () => {
    for (const id of EXPECTED_ARCHETYPE_IDS) {
      expect(ARCHETYPES).toHaveProperty(id);
    }
  });

  describe.each(EXPECTED_ARCHETYPE_IDS)('archetype: %s', (id) => {
    let archetype: Archetype;

    beforeEach(() => {
      archetype = ARCHETYPES[id];
    });

    it('has correct id field', () => {
      expect(archetype.id).toBe(id);
    });

    it('has a non-empty name', () => {
      expect(typeof archetype.name).toBe('string');
      expect(archetype.name.length).toBeGreaterThan(0);
    });

    it('has a non-empty emoji', () => {
      expect(typeof archetype.emoji).toBe('string');
      expect(archetype.emoji.length).toBeGreaterThan(0);
    });

    it('has a valid hex color', () => {
      expect(archetype.color).toMatch(HEX_COLOR_REGEX);
    });

    it('has a valid hex lightTint', () => {
      expect(archetype.lightTint).toMatch(HEX_COLOR_REGEX);
    });

    it('has a non-empty coreBelief', () => {
      expect(typeof archetype.coreBelief).toBe('string');
      expect(archetype.coreBelief.length).toBeGreaterThan(0);
    });

    it('has a non-empty strength', () => {
      expect(typeof archetype.strength).toBe('string');
      expect(archetype.strength.length).toBeGreaterThan(0);
    });

    it('has a non-empty blindSpot', () => {
      expect(typeof archetype.blindSpot).toBe('string');
      expect(archetype.blindSpot.length).toBeGreaterThan(0);
    });

    it('has a non-empty fear', () => {
      expect(typeof archetype.fear).toBe('string');
      expect(archetype.fear.length).toBeGreaterThan(0);
    });

    it('has a non-empty contradiction', () => {
      expect(typeof archetype.contradiction).toBe('string');
      expect(archetype.contradiction.length).toBeGreaterThan(0);
    });

    it('has a non-empty tone', () => {
      expect(typeof archetype.tone).toBe('string');
      expect(archetype.tone.length).toBeGreaterThan(0);
    });

    it('has a referenceVector with all 5 trait axes', () => {
      expect(archetype.referenceVector).toBeDefined();
      for (const axis of REQUIRED_TRAIT_AXES) {
        expect(archetype.referenceVector).toHaveProperty(axis);
        expect(typeof archetype.referenceVector[axis]).toBe('number');
      }
    });

    it('has referenceVector with exactly 5 keys', () => {
      const keys = Object.keys(archetype.referenceVector);
      expect(keys).toHaveLength(5);
    });
  });

  describe('specific archetype values', () => {
    it('silent-strategist has correct reference vector', () => {
      const rv = ARCHETYPES['silent-strategist'].referenceVector;
      expect(rv).toEqual({ risk: -3, control: 8, emotion: -5, speed: -6, structure: 7 });
    });

    it('chaos-architect has correct reference vector', () => {
      const rv = ARCHETYPES['chaos-architect'].referenceVector;
      expect(rv).toEqual({ risk: 7, control: -6, emotion: 3, speed: 8, structure: -7 });
    });

    it('emotional-operator has correct reference vector', () => {
      const rv = ARCHETYPES['emotional-operator'].referenceVector;
      expect(rv).toEqual({ risk: 0, control: -2, emotion: 9, speed: 2, structure: -3 });
    });

    it('precision-builder has correct reference vector', () => {
      const rv = ARCHETYPES['precision-builder'].referenceVector;
      expect(rv).toEqual({ risk: -4, control: 5, emotion: -4, speed: -5, structure: 9 });
    });

    it('risk-engine has correct reference vector', () => {
      const rv = ARCHETYPES['risk-engine'].referenceVector;
      expect(rv).toEqual({ risk: 9, control: -3, emotion: 2, speed: 7, structure: -4 });
    });

    it('control-architect has correct reference vector', () => {
      const rv = ARCHETYPES['control-architect'].referenceVector;
      expect(rv).toEqual({ risk: -6, control: 9, emotion: -3, speed: -4, structure: 6 });
    });

    it('silent-strategist has correct color and lightTint', () => {
      expect(ARCHETYPES['silent-strategist'].color).toBe('#2D3A8C');
      expect(ARCHETYPES['silent-strategist'].lightTint).toBe('#E8EBFF');
    });

    it('chaos-architect has correct color and lightTint', () => {
      expect(ARCHETYPES['chaos-architect'].color).toBe('#B8336A');
      expect(ARCHETYPES['chaos-architect'].lightTint).toBe('#FFE4EF');
    });

    it('emotional-operator has correct color and lightTint', () => {
      expect(ARCHETYPES['emotional-operator'].color).toBe('#E07B39');
      expect(ARCHETYPES['emotional-operator'].lightTint).toBe('#FFF0E4');
    });

    it('precision-builder has correct color and lightTint', () => {
      expect(ARCHETYPES['precision-builder'].color).toBe('#2A7B6F');
      expect(ARCHETYPES['precision-builder'].lightTint).toBe('#E0F5F0');
    });

    it('risk-engine has correct color and lightTint', () => {
      expect(ARCHETYPES['risk-engine'].color).toBe('#C23838');
      expect(ARCHETYPES['risk-engine'].lightTint).toBe('#FFE4E4');
    });

    it('control-architect has correct color and lightTint', () => {
      expect(ARCHETYPES['control-architect'].color).toBe('#5B4BA8');
      expect(ARCHETYPES['control-architect'].lightTint).toBe('#EEEBFF');
    });
  });
});
