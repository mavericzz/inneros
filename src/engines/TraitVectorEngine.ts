import type { TraitVector, ArchetypeId } from './types';
import { ARCHETYPES } from './archetypes';

const TRAIT_AXES: ReadonlyArray<keyof TraitVector> = [
  'risk',
  'control',
  'emotion',
  'speed',
  'structure',
];

const CLAMP_MIN = -10;
const CLAMP_MAX = 10;
const SECONDARY_THRESHOLD_RATIO = 1.3;

/**
 * Returns a new TraitVector with all axes set to zero.
 */
export function createEmpty(): TraitVector {
  return { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
}

/**
 * Adds partial weights (scaled by optional multiplier, default 1) to a
 * TraitVector and returns a new object. The original is never mutated.
 */
export function applyWeights(
  vector: TraitVector,
  weights: Partial<TraitVector>,
  multiplier: number = 1,
): TraitVector {
  return {
    risk: vector.risk + (weights.risk ?? 0) * multiplier,
    control: vector.control + (weights.control ?? 0) * multiplier,
    emotion: vector.emotion + (weights.emotion ?? 0) * multiplier,
    speed: vector.speed + (weights.speed ?? 0) * multiplier,
    structure: vector.structure + (weights.structure ?? 0) * multiplier,
  };
}

/**
 * Clamps every axis of the vector to the range [-10, 10] and returns a new
 * object. The original is never mutated.
 */
export function normalize(vector: TraitVector): TraitVector {
  const clamp = (v: number): number => Math.min(CLAMP_MAX, Math.max(CLAMP_MIN, v));
  return {
    risk: clamp(vector.risk),
    control: clamp(vector.control),
    emotion: clamp(vector.emotion),
    speed: clamp(vector.speed),
    structure: clamp(vector.structure),
  };
}

/**
 * Computes the Euclidean distance between two TraitVectors across all 5 axes.
 */
export function distance(a: TraitVector, b: TraitVector): number {
  const sumOfSquares = TRAIT_AXES.reduce((sum, axis) => {
    const diff = a[axis] - b[axis];
    return sum + diff * diff;
  }, 0);
  return Math.sqrt(sumOfSquares);
}

/**
 * Returns the ArchetypeId whose reference vector is closest (minimum Euclidean
 * distance) to the given vector.
 */
export function findClosestArchetype(vector: TraitVector): ArchetypeId {
  const archetypeIds = Object.keys(ARCHETYPES) as ArchetypeId[];

  return archetypeIds.reduce<{ id: ArchetypeId; dist: number }>(
    (closest, id) => {
      const d = distance(vector, ARCHETYPES[id].referenceVector);
      return d < closest.dist ? { id, dist: d } : closest;
    },
    { id: archetypeIds[0], dist: Infinity },
  ).id;
}

/**
 * Finds the second-closest archetype to the given vector (excluding `primary`).
 * Returns its ArchetypeId only if its distance is within 130% of the primary's
 * distance (i.e. secondaryDist <= primaryDist * 1.3). Otherwise returns null.
 */
export function findSecondary(
  vector: TraitVector,
  primary: ArchetypeId,
): ArchetypeId | null {
  const primaryDist = distance(vector, ARCHETYPES[primary].referenceVector);

  const archetypeIds = (Object.keys(ARCHETYPES) as ArchetypeId[]).filter(
    (id) => id !== primary,
  );

  const { id: secondaryId, dist: secondaryDist } = archetypeIds.reduce<{
    id: ArchetypeId;
    dist: number;
  }>(
    (closest, id) => {
      const d = distance(vector, ARCHETYPES[id].referenceVector);
      return d < closest.dist ? { id, dist: d } : closest;
    },
    { id: archetypeIds[0], dist: Infinity },
  );

  return secondaryDist <= primaryDist * SECONDARY_THRESHOLD_RATIO ? secondaryId : null;
}
