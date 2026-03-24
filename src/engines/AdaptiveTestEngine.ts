import type { TestState, Question, TraitVector, ArchetypeId } from './types';
import { QUESTION_POOL } from './questionPool';
import {
  createEmpty,
  applyWeights,
  normalize,
  distance,
  findClosestArchetype,
  findSecondary,
} from './TraitVectorEngine';
import { ARCHETYPES } from './archetypes';

// ─── Constants ────────────────────────────────────────────────────────────────

const TOTAL_QUESTIONS = 10;
const NARROWING_START = 3;  // questionIndex at which we enter narrowing phase
const CONFIRMATION_START = 7; // questionIndex at which we enter confirmation phase

const TRAIT_AXES: readonly (keyof TraitVector)[] = [
  'risk',
  'control',
  'emotion',
  'speed',
  'structure',
];

// ─── Phase helpers ────────────────────────────────────────────────────────────

function phaseForIndex(index: number): TestState['currentPhase'] {
  if (index < NARROWING_START) return 'broad';
  if (index < CONFIRMATION_START) return 'narrowing';
  return 'confirmation';
}

// ─── Pure API ─────────────────────────────────────────────────────────────────

/**
 * Returns an initial TestState with zero weights, empty answeredIds,
 * 'broad' phase, and questionIndex 0.
 */
export function createTestState(): TestState {
  return {
    traitWeights: createEmpty(),
    answeredIds: [],
    currentPhase: 'broad',
    questionIndex: 0,
  };
}

/**
 * Returns true when the test is complete (questionIndex >= TOTAL_QUESTIONS).
 */
export function isComplete(state: TestState): boolean {
  return state.questionIndex >= TOTAL_QUESTIONS;
}

/**
 * Returns a new state with:
 * - the answer's weights added to traitWeights
 * - the questionId appended to answeredIds
 * - questionIndex incremented
 * - currentPhase updated based on the new index
 *
 * Throws if questionId or answerIndex is invalid.
 * Pure function — original state is never mutated.
 */
export function answerQuestion(
  state: TestState,
  questionId: string,
  answerIndex: number,
): TestState {
  const question = QUESTION_POOL.find((q) => q.id === questionId);
  if (!question) {
    throw new Error(`Unknown question id: "${questionId}"`);
  }
  if (answerIndex < 0 || answerIndex >= question.answers.length) {
    throw new Error(
      `Answer index ${answerIndex} out of range for question "${questionId}" (${question.answers.length} answers)`,
    );
  }

  const chosenWeights = question.answers[answerIndex].weights;
  const updatedWeights = applyWeights(state.traitWeights, chosenWeights);
  const normalizedWeights = normalize(updatedWeights);
  const newIndex = state.questionIndex + 1;
  const newPhase = phaseForIndex(newIndex);

  return {
    traitWeights: normalizedWeights,
    answeredIds: [...state.answeredIds, questionId],
    currentPhase: newPhase,
    questionIndex: newIndex,
  };
}

/**
 * Selects the next question using adaptive logic:
 *
 * Broad (Q1–Q3):
 *   Pick questions that cover the most un-sampled trait axes.
 *
 * Narrowing (Q4–Q7):
 *   Find top-2 archetype candidates, identify the axis with highest ambiguity
 *   between them, pick a question tagged for that axis.
 *
 * Confirmation (Q8–Q10):
 *   Pick questions that maximise differentiation between the top-2 candidates.
 *
 * Never returns a previously answered question.
 * Throws if no eligible question remains.
 */
export function selectNextQuestion(state: TestState): Question {
  const available = QUESTION_POOL.filter((q) => !state.answeredIds.includes(q.id));
  if (available.length === 0) {
    throw new Error('No eligible questions remaining in the pool.');
  }

  switch (state.currentPhase) {
    case 'broad':
      return selectBroad(state, available);
    case 'narrowing':
      return selectNarrowing(state, available);
    case 'confirmation':
      return selectConfirmation(state, available);
  }
}

/**
 * Resolves the primary/secondary archetype and the normalised traitVector
 * from the current state.
 */
export function resolveArchetype(state: TestState): {
  primary: ArchetypeId;
  secondary: ArchetypeId | null;
  traitVector: TraitVector;
} {
  const traitVector = normalize(state.traitWeights);
  const primary = findClosestArchetype(traitVector);
  const secondary = findSecondary(traitVector, primary);
  return { primary, secondary, traitVector };
}

// ─── Selection strategies ─────────────────────────────────────────────────────

/**
 * Broad phase: prefer questions whose tags cover axes not yet targeted by
 * previously answered questions. Maximise uncovered axes per question.
 */
function selectBroad(state: TestState, available: readonly Question[]): Question {
  // Collect axes already targeted by answered questions
  const coveredAxes = new Set<keyof TraitVector>();
  for (const id of state.answeredIds) {
    const q = QUESTION_POOL.find((x) => x.id === id);
    if (q) {
      for (const tag of q.tags) coveredAxes.add(tag);
    }
  }

  // Score each available question by how many new axes it introduces
  const scored = available.map((q) => {
    const newAxes = q.tags.filter((t) => !coveredAxes.has(t)).length;
    return { q, score: newAxes };
  });

  // Pick the highest scorer; tie-break by first appearance in pool
  const best = scored.reduce((prev, curr) => (curr.score > prev.score ? curr : prev));
  return best.q;
}

/**
 * Narrowing phase: find the axis of highest ambiguity between the top-2
 * archetype candidates, then pick a question tagged for that axis.
 */
function selectNarrowing(state: TestState, available: readonly Question[]): Question {
  const { primaryId, secondaryId } = getTopTwoCandidates(state.traitWeights);

  // Find the axis where the two candidates differ the most (highest ambiguity)
  const ambiguousAxis = findMostAmbiguousAxis(primaryId, secondaryId);

  // Prefer questions tagged for the ambiguous axis
  const tagged = available.filter((q) => q.tags.includes(ambiguousAxis));
  if (tagged.length > 0) {
    return tagged[0];
  }

  // Fallback: return any available question
  return available[0];
}

/**
 * Confirmation phase: maximise differentiation between the top-2 candidates
 * by picking the question whose tags cover the axes with greatest reference
 * vector difference between the two candidates.
 */
function selectConfirmation(state: TestState, available: readonly Question[]): Question {
  const { primaryId, secondaryId } = getTopTwoCandidates(state.traitWeights);
  const refA = ARCHETYPES[primaryId].referenceVector;
  const refB = ARCHETYPES[secondaryId].referenceVector;

  // Compute per-axis differentiation magnitude
  const axisDiff = TRAIT_AXES.reduce<Record<keyof TraitVector, number>>(
    (acc, axis) => {
      return { ...acc, [axis]: Math.abs(refA[axis] - refB[axis]) };
    },
    { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 },
  );

  // Score each question by sum of differentiation for its tags
  const scored = available.map((q) => {
    const score = q.tags.reduce((sum, tag) => sum + axisDiff[tag], 0);
    return { q, score };
  });

  const best = scored.reduce((prev, curr) => (curr.score > prev.score ? curr : prev));
  return best.q;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

/**
 * Returns the top-2 archetype candidates sorted by ascending distance to the
 * current traitWeights.
 */
function getTopTwoCandidates(traitWeights: TraitVector): {
  primaryId: ArchetypeId;
  secondaryId: ArchetypeId;
} {
  const archetypeIds = Object.keys(ARCHETYPES) as ArchetypeId[];
  const sorted = archetypeIds
    .map((id) => ({ id, dist: distance(traitWeights, ARCHETYPES[id].referenceVector) }))
    .sort((a, b) => a.dist - b.dist);

  return {
    primaryId: sorted[0].id,
    secondaryId: sorted[1].id,
  };
}

/**
 * Returns the trait axis on which the two archetype reference vectors differ
 * the most. This is the axis where asking a question is most informative.
 */
function findMostAmbiguousAxis(
  primaryId: ArchetypeId,
  secondaryId: ArchetypeId,
): keyof TraitVector {
  const refA = ARCHETYPES[primaryId].referenceVector;
  const refB = ARCHETYPES[secondaryId].referenceVector;

  return TRAIT_AXES.reduce<{ axis: keyof TraitVector; diff: number }>(
    (best, axis) => {
      const diff = Math.abs(refA[axis] - refB[axis]);
      return diff > best.diff ? { axis, diff } : best;
    },
    { axis: 'risk', diff: -1 },
  ).axis;
}
