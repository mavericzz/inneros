import type { TraitVector, ArchetypeId, DriftStatus } from './types';
import { distance, findClosestArchetype } from './TraitVectorEngine';

const STABLE_THRESHOLD = 20;
const HYBRID_THRESHOLD = 50;

/**
 * Determines the drift status label and emerging archetype based on a
 * euclidean distance score.
 *
 * Thresholds (inclusive lower, inclusive upper):
 *   0  – 20  → 'stable'
 *   >20 – 50 → 'hybrid'
 *   >50      → 'shift'
 *
 * Pure function — does not mutate any input.
 */
function resolveStatus(
  driftScore: number,
): 'stable' | 'hybrid' | 'shift' {
  if (driftScore <= STABLE_THRESHOLD) return 'stable';
  if (driftScore <= HYBRID_THRESHOLD) return 'hybrid';
  return 'shift';
}

/**
 * Calculates the drift between an original trait vector and a current trait
 * vector, relative to the user's assigned archetype.
 *
 * @param original         - The trait vector recorded when the user completed the test.
 * @param current          - The trait vector as updated by recent chat behaviour.
 * @param originalArchetype - The archetype assigned at test completion.
 * @returns A DriftStatus describing the score, status label, and any emerging archetype.
 */
export function calculateDrift(
  original: TraitVector,
  current: TraitVector,
  originalArchetype: ArchetypeId,
): DriftStatus {
  const driftScore = distance(original, current);
  const status = resolveStatus(driftScore);

  if (status === 'stable') {
    return { driftScore, status, emergingArchetype: null };
  }

  const closestToCurrentArchetype = findClosestArchetype(current);
  const emergingArchetype =
    closestToCurrentArchetype !== originalArchetype
      ? closestToCurrentArchetype
      : null;

  return { driftScore, status, emergingArchetype };
}
