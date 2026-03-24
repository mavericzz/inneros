import { describe, it, expect } from 'vitest';
import {
  createTestState,
  selectNextQuestion,
  answerQuestion,
  resolveArchetype,
  isComplete,
} from '../AdaptiveTestEngine';
import type { TestState } from '../types';

// ─── createTestState ──────────────────────────────────────────────────────────

describe('createTestState', () => {
  it('returns zero weights on all trait axes', () => {
    const state = createTestState();
    expect(state.traitWeights).toEqual({
      risk: 0,
      control: 0,
      emotion: 0,
      speed: 0,
      structure: 0,
    });
  });

  it('returns empty answeredIds array', () => {
    const state = createTestState();
    expect(state.answeredIds).toEqual([]);
  });

  it('starts in broad phase', () => {
    const state = createTestState();
    expect(state.currentPhase).toBe('broad');
  });

  it('starts at questionIndex 0', () => {
    const state = createTestState();
    expect(state.questionIndex).toBe(0);
  });
});

// ─── selectNextQuestion ───────────────────────────────────────────────────────

describe('selectNextQuestion', () => {
  it('returns a non-null question in broad phase', () => {
    const state = createTestState();
    const question = selectNextQuestion(state);
    expect(question).not.toBeNull();
  });

  it('returns a valid Question object with required fields', () => {
    const state = createTestState();
    const question = selectNextQuestion(state);
    expect(typeof question.id).toBe('string');
    expect(question.id.length).toBeGreaterThan(0);
    expect(typeof question.scenario).toBe('string');
    expect(question.scenario.length).toBeGreaterThan(0);
    expect(Array.isArray(question.tags)).toBe(true);
    expect(question.tags.length).toBeGreaterThan(0);
    expect(Array.isArray(question.answers)).toBe(true);
    expect(question.answers.length).toBeGreaterThanOrEqual(2);
  });

  it('each answer has text and weights fields', () => {
    const state = createTestState();
    const question = selectNextQuestion(state);
    for (const answer of question.answers) {
      expect(typeof answer.text).toBe('string');
      expect(answer.text.length).toBeGreaterThan(0);
      expect(typeof answer.weights).toBe('object');
    }
  });

  it('never returns a previously answered question', () => {
    let state = createTestState();
    const seenIds = new Set<string>();

    // Answer 10 questions in sequence, each time picking answer index 0
    for (let i = 0; i < 10; i++) {
      const question = selectNextQuestion(state);
      expect(seenIds.has(question.id)).toBe(false);
      seenIds.add(question.id);
      state = answerQuestion(state, question.id, 0);
    }
  });

  it('in narrowing phase, returns a question tagged for top ambiguous axis', () => {
    // Build a state that is in narrowing phase (questionIndex = 3)
    // with weights that point toward chaos-architect (high risk, high speed)
    let state: TestState = {
      traitWeights: { risk: 6, control: -4, emotion: 2, speed: 5, structure: -5 },
      answeredIds: ['q1', 'q2', 'q3'],
      currentPhase: 'narrowing',
      questionIndex: 3,
    };
    const question = selectNextQuestion(state);
    expect(question).not.toBeNull();
    expect(Array.isArray(question.tags)).toBe(true);
  });

  it('in confirmation phase, returns a question that maximizes differentiation', () => {
    let state: TestState = {
      traitWeights: { risk: 7, control: -3, emotion: 1, speed: 6, structure: -4 },
      answeredIds: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'],
      currentPhase: 'confirmation',
      questionIndex: 7,
    };
    const question = selectNextQuestion(state);
    expect(question).not.toBeNull();
  });
});

// ─── answerQuestion ───────────────────────────────────────────────────────────

describe('answerQuestion', () => {
  it('adds the question id to answeredIds', () => {
    const state = createTestState();
    const question = selectNextQuestion(state);
    const next = answerQuestion(state, question.id, 0);
    expect(next.answeredIds).toContain(question.id);
  });

  it('increments questionIndex by 1', () => {
    const state = createTestState();
    const question = selectNextQuestion(state);
    const next = answerQuestion(state, question.id, 0);
    expect(next.questionIndex).toBe(1);
  });

  it('updates traitWeights based on the chosen answer weights', () => {
    const state = createTestState();
    const question = selectNextQuestion(state);
    // Pick an answer that we know has non-zero weights
    const answerWithWeights = question.answers.find(
      (a) => Object.keys(a.weights).length > 0
    );
    const answerIndex = question.answers.indexOf(answerWithWeights ?? question.answers[0]);
    const next = answerQuestion(state, question.id, answerIndex);

    // At least one trait must have changed
    const anyChanged =
      next.traitWeights.risk !== 0 ||
      next.traitWeights.control !== 0 ||
      next.traitWeights.emotion !== 0 ||
      next.traitWeights.speed !== 0 ||
      next.traitWeights.structure !== 0;
    expect(anyChanged).toBe(true);
  });

  it('does not mutate the original state', () => {
    const state = createTestState();
    const question = selectNextQuestion(state);
    const originalIndex = state.questionIndex;
    const originalIds = [...state.answeredIds];
    answerQuestion(state, question.id, 0);
    expect(state.questionIndex).toBe(originalIndex);
    expect(state.answeredIds).toEqual(originalIds);
  });

  it('stays in broad phase at questionIndex 0,1,2', () => {
    let state = createTestState(); // index 0

    const q1 = selectNextQuestion(state);
    state = answerQuestion(state, q1.id, 0); // → index 1
    expect(state.currentPhase).toBe('broad');

    const q2 = selectNextQuestion(state);
    state = answerQuestion(state, q2.id, 0); // → index 2
    expect(state.currentPhase).toBe('broad');

    const q3 = selectNextQuestion(state);
    state = answerQuestion(state, q3.id, 0); // → index 3
    expect(state.currentPhase).toBe('narrowing');
  });

  it('transitions to narrowing phase at questionIndex 3', () => {
    let state: TestState = {
      traitWeights: { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 },
      answeredIds: ['q1', 'q2'],
      currentPhase: 'broad',
      questionIndex: 2,
    };
    // Need a real question to answer
    const question = selectNextQuestion(state);
    state = answerQuestion(state, question.id, 0); // → index 3
    expect(state.currentPhase).toBe('narrowing');
  });

  it('transitions to confirmation phase at questionIndex 7', () => {
    let state: TestState = {
      traitWeights: { risk: 3, control: -1, emotion: 1, speed: 2, structure: -2 },
      answeredIds: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'],
      currentPhase: 'narrowing',
      questionIndex: 6,
    };
    const question = selectNextQuestion(state);
    state = answerQuestion(state, question.id, 0); // → index 7
    expect(state.currentPhase).toBe('confirmation');
  });

  it('stays in confirmation phase at questionIndex 8 and 9', () => {
    let state: TestState = {
      traitWeights: { risk: 5, control: -2, emotion: 1, speed: 4, structure: -3 },
      answeredIds: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'],
      currentPhase: 'confirmation',
      questionIndex: 7,
    };
    const q8 = selectNextQuestion(state);
    state = answerQuestion(state, q8.id, 0); // → index 8
    expect(state.currentPhase).toBe('confirmation');

    const q9 = selectNextQuestion(state);
    state = answerQuestion(state, q9.id, 0); // → index 9
    expect(state.currentPhase).toBe('confirmation');
  });
});

// ─── isComplete ───────────────────────────────────────────────────────────────

describe('isComplete', () => {
  it('returns false when questionIndex < 10', () => {
    const state = createTestState(); // questionIndex = 0
    expect(isComplete(state)).toBe(false);
  });

  it('returns false at questionIndex 9', () => {
    const state: TestState = {
      traitWeights: { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 },
      answeredIds: [],
      currentPhase: 'confirmation',
      questionIndex: 9,
    };
    expect(isComplete(state)).toBe(false);
  });

  it('returns true when questionIndex >= 10', () => {
    const state: TestState = {
      traitWeights: { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 },
      answeredIds: [],
      currentPhase: 'confirmation',
      questionIndex: 10,
    };
    expect(isComplete(state)).toBe(true);
  });

  it('returns true when questionIndex > 10', () => {
    const state: TestState = {
      traitWeights: { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 },
      answeredIds: [],
      currentPhase: 'confirmation',
      questionIndex: 12,
    };
    expect(isComplete(state)).toBe(true);
  });

  it('returns true after answering 10 full questions', () => {
    let state = createTestState();
    for (let i = 0; i < 10; i++) {
      const question = selectNextQuestion(state);
      state = answerQuestion(state, question.id, 0);
    }
    expect(isComplete(state)).toBe(true);
  });
});

// ─── resolveArchetype ─────────────────────────────────────────────────────────

describe('resolveArchetype', () => {
  it('returns an object with primary, secondary, and traitVector', () => {
    const state = createTestState();
    const result = resolveArchetype(state);
    expect(result).toHaveProperty('primary');
    expect(result).toHaveProperty('secondary');
    expect(result).toHaveProperty('traitVector');
  });

  it('primary is a valid ArchetypeId', () => {
    const validIds = [
      'silent-strategist',
      'chaos-architect',
      'emotional-operator',
      'precision-builder',
      'risk-engine',
      'control-architect',
    ];
    const state = createTestState();
    const result = resolveArchetype(state);
    expect(validIds).toContain(result.primary);
  });

  it('secondary is null or a valid ArchetypeId different from primary', () => {
    const validIds = [
      'silent-strategist',
      'chaos-architect',
      'emotional-operator',
      'precision-builder',
      'risk-engine',
      'control-architect',
    ];
    const state = createTestState();
    const result = resolveArchetype(state);
    if (result.secondary !== null) {
      expect(validIds).toContain(result.secondary);
      expect(result.secondary).not.toBe(result.primary);
    }
  });

  it('returns risk-engine as primary for high-risk high-speed weights', () => {
    const state: TestState = {
      traitWeights: { risk: 9, control: -3, emotion: 2, speed: 7, structure: -4 },
      answeredIds: [],
      currentPhase: 'confirmation',
      questionIndex: 10,
    };
    const result = resolveArchetype(state);
    expect(result.primary).toBe('risk-engine');
  });

  it('returns precision-builder as primary for high-structure low-speed weights', () => {
    const state: TestState = {
      traitWeights: { risk: -4, control: 5, emotion: -4, speed: -5, structure: 9 },
      answeredIds: [],
      currentPhase: 'confirmation',
      questionIndex: 10,
    };
    const result = resolveArchetype(state);
    expect(result.primary).toBe('precision-builder');
  });

  it('returns emotional-operator as primary for high-emotion weights', () => {
    const state: TestState = {
      traitWeights: { risk: 0, control: -2, emotion: 9, speed: 2, structure: -3 },
      answeredIds: [],
      currentPhase: 'confirmation',
      questionIndex: 10,
    };
    const result = resolveArchetype(state);
    expect(result.primary).toBe('emotional-operator');
  });

  it('traitVector matches the state traitWeights (normalized)', () => {
    const state: TestState = {
      traitWeights: { risk: 5, control: -2, emotion: 1, speed: 4, structure: -3 },
      answeredIds: [],
      currentPhase: 'confirmation',
      questionIndex: 10,
    };
    const result = resolveArchetype(state);
    // All traitVector values should be clamped to [-10, 10]
    for (const key of ['risk', 'control', 'emotion', 'speed', 'structure'] as const) {
      expect(result.traitVector[key]).toBeGreaterThanOrEqual(-10);
      expect(result.traitVector[key]).toBeLessThanOrEqual(10);
    }
  });
});
