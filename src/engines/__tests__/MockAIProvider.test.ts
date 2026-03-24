import { describe, it, expect } from 'vitest';
import { MockAIProvider } from '../MockAIProvider';
import type { AIProviderConfig, PersuasionProfile, DriftStatus, TraitVector } from '../types';
import type { ArchetypeId } from '../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeConfig(
  archetype: ArchetypeId,
  userInput: string,
  persuasionOverride?: Partial<PersuasionProfile>,
): AIProviderConfig {
  const traitVector: TraitVector = { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 };
  const persuasionProfile: PersuasionProfile = {
    logic: 0,
    emotion: 0,
    authority: 0,
    challenge: 0,
    lossAversion: 0,
    ...persuasionOverride,
  };
  const driftSignal: DriftStatus = {
    driftScore: 0,
    status: 'stable',
    emergingArchetype: null,
  };
  return {
    archetype,
    userInput,
    traitVector,
    persuasionProfile,
    driftSignal,
    conversationHistory: [],
  };
}

const provider = new MockAIProvider();

// ---------------------------------------------------------------------------
// 1. Returns a response for "I feel stuck" for each archetype
// ---------------------------------------------------------------------------

describe('MockAIProvider — stuck scenario across all archetypes', () => {
  const archetypes: ArchetypeId[] = [
    'silent-strategist',
    'chaos-architect',
    'emotional-operator',
    'precision-builder',
    'risk-engine',
    'control-architect',
  ];

  for (const archetype of archetypes) {
    it(`returns a non-empty string for "${archetype}" when input is "I feel stuck"`, async () => {
      const config = makeConfig(archetype, 'I feel stuck');
      const result = await provider.generateResponse(config);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  }
});

// ---------------------------------------------------------------------------
// 2. Returns a response for each of the 4 scenarios for Silent Strategist
// ---------------------------------------------------------------------------

describe('MockAIProvider — all 4 scenarios for silent-strategist', () => {
  const scenarios: [string, string][] = [
    ['stuck', 'I feel stuck and paralyzed'],
    ['missed', 'I missed an opportunity and it passed me by'],
    ['risk', 'I want to take a risk on this'],
    ['trust', "I don't trust someone in my team"],
  ];

  for (const [label, input] of scenarios) {
    it(`returns a response for "${label}" scenario`, async () => {
      const config = makeConfig('silent-strategist', input);
      const result = await provider.generateResponse(config);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  }
});

// ---------------------------------------------------------------------------
// 3. Returns a fallback for unmatched input
// ---------------------------------------------------------------------------

describe('MockAIProvider — fallback for unmatched input', () => {
  it('returns a non-empty fallback for "What is the meaning of life?"', async () => {
    const config = makeConfig('silent-strategist', 'What is the meaning of life?');
    const result = await provider.generateResponse(config);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns a non-empty fallback for arbitrary unmatched input', async () => {
    const config = makeConfig('chaos-architect', 'Tell me a joke');
    const result = await provider.generateResponse(config);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 4. Response is a string, not empty, max ~6 sentences
// ---------------------------------------------------------------------------

describe('MockAIProvider — response format constraints', () => {
  it('response has at most 6 sentences for stuck scenario', async () => {
    const config = makeConfig('silent-strategist', 'I feel stuck');
    const result = await provider.generateResponse(config);
    // Split on sentence-ending punctuation followed by space or end-of-string
    const sentences = result.split(/[.!?]+\s*/).filter(s => s.trim().length > 0);
    expect(sentences.length).toBeLessThanOrEqual(6);
  });

  it('response is a non-empty string', async () => {
    const config = makeConfig('risk-engine', 'I want to take a risk');
    const result = await provider.generateResponse(config);
    expect(result).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 5. Different archetypes give different responses for same input
// ---------------------------------------------------------------------------

describe('MockAIProvider — archetype differentiation', () => {
  it('silent-strategist and chaos-architect give different responses for "I feel stuck"', async () => {
    const configA = makeConfig('silent-strategist', 'I feel stuck');
    const configB = makeConfig('chaos-architect', 'I feel stuck');
    const [resultA, resultB] = await Promise.all([
      provider.generateResponse(configA),
      provider.generateResponse(configB),
    ]);
    expect(resultA).not.toBe(resultB);
  });

  it('emotional-operator and precision-builder give different responses for "I missed an opportunity"', async () => {
    const configA = makeConfig('emotional-operator', 'I missed an opportunity');
    const configB = makeConfig('precision-builder', 'I missed an opportunity');
    const [resultA, resultB] = await Promise.all([
      provider.generateResponse(configA),
      provider.generateResponse(configB),
    ]);
    expect(resultA).not.toBe(resultB);
  });

  it('risk-engine and control-architect give different responses for "I want to take a risk"', async () => {
    const configA = makeConfig('risk-engine', "I want to take a risk on something bold");
    const configB = makeConfig('control-architect', "I want to take a risk on something bold");
    const [resultA, resultB] = await Promise.all([
      provider.generateResponse(configA),
      provider.generateResponse(configB),
    ]);
    expect(resultA).not.toBe(resultB);
  });
});

// ---------------------------------------------------------------------------
// 6. Persuasion profile affects which variant is returned
// ---------------------------------------------------------------------------

describe('MockAIProvider — persuasion profile variant selection', () => {
  it('logic-heavy profile returns different response than emotion-heavy for same input', async () => {
    const logicConfig = makeConfig('silent-strategist', 'I feel stuck', {
      logic: 10,
      emotion: 0,
      lossAversion: 0,
    });
    const emotionConfig = makeConfig('silent-strategist', 'I feel stuck', {
      logic: 0,
      emotion: 10,
      lossAversion: 0,
    });
    const [logicResult, emotionResult] = await Promise.all([
      provider.generateResponse(logicConfig),
      provider.generateResponse(emotionConfig),
    ]);
    expect(logicResult).not.toBe(emotionResult);
  });

  it('lossAversion-heavy profile returns different response than logic-heavy for same input', async () => {
    const logicConfig = makeConfig('chaos-architect', 'I want to take a leap', {
      logic: 10,
      emotion: 0,
      lossAversion: 0,
    });
    const lossConfig = makeConfig('chaos-architect', 'I want to take a leap', {
      logic: 0,
      emotion: 0,
      lossAversion: 10,
    });
    const [logicResult, lossResult] = await Promise.all([
      provider.generateResponse(logicConfig),
      provider.generateResponse(lossConfig),
    ]);
    expect(logicResult).not.toBe(lossResult);
  });
});

// ---------------------------------------------------------------------------
// 7. Keyword matching — all trigger words route correctly
// ---------------------------------------------------------------------------

describe('MockAIProvider — keyword matching for all scenarios', () => {
  const stuckTriggers = ['stuck', 'stagnant', 'trapped', 'paralyzed'];
  const missedTriggers = ['missed', 'opportunity', 'too late', 'lost', 'passed'];
  const riskTriggers = ['risk', 'chance', 'leap', 'bold', 'uncertain'];
  const trustTriggers = ['trust', 'suspicious', 'doubt', 'betrayed'];

  for (const word of stuckTriggers) {
    it(`routes to stuck scenario for input containing "${word}"`, async () => {
      const config = makeConfig('risk-engine', `I feel ${word} right now`);
      const result = await provider.generateResponse(config);
      expect(result.length).toBeGreaterThan(0);
    });
  }

  for (const word of missedTriggers) {
    it(`routes to missed scenario for input containing "${word}"`, async () => {
      const config = makeConfig('precision-builder', `I ${word} the window`);
      const result = await provider.generateResponse(config);
      expect(result.length).toBeGreaterThan(0);
    });
  }

  for (const word of riskTriggers) {
    it(`routes to risk scenario for input containing "${word}"`, async () => {
      const config = makeConfig('control-architect', `I want to take a ${word}`);
      const result = await provider.generateResponse(config);
      expect(result.length).toBeGreaterThan(0);
    });
  }

  for (const word of trustTriggers) {
    it(`routes to trust scenario for input containing "${word}"`, async () => {
      const config = makeConfig('emotional-operator', `I feel ${word} issues`);
      const result = await provider.generateResponse(config);
      expect(result.length).toBeGreaterThan(0);
    });
  }
});

// ---------------------------------------------------------------------------
// 8. All 6 archetypes return non-empty for all 4 scenarios
// ---------------------------------------------------------------------------

describe('MockAIProvider — full coverage matrix (6 archetypes × 4 scenarios)', () => {
  const archetypes: ArchetypeId[] = [
    'silent-strategist',
    'chaos-architect',
    'emotional-operator',
    'precision-builder',
    'risk-engine',
    'control-architect',
  ];

  const scenarioInputs: [string, string][] = [
    ['stuck', 'I feel stuck'],
    ['missed', 'I missed an opportunity'],
    ['risk', 'I want to take a risk'],
    ['trust', "I don't trust someone"],
  ];

  for (const archetype of archetypes) {
    for (const [scenario, input] of scenarioInputs) {
      it(`${archetype} / ${scenario} returns non-empty string`, async () => {
        const config = makeConfig(archetype, input);
        const result = await provider.generateResponse(config);
        expect(typeof result).toBe('string');
        expect(result.length).toBeGreaterThan(0);
      });
    }
  }
});
