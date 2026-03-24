import { describe, it, expect } from 'vitest';
import { generatePerspectives, generateDebate } from '../ConflictEngine';
import type { AIProvider } from '../AIProvider';
import type { AIProviderConfig, TraitVector, PersuasionProfile, DriftStatus, Message } from '../types';

const mockProvider: AIProvider = {
  async generateResponse(config: AIProviderConfig): Promise<string> {
    return `Response from ${config.archetype}: ${config.userInput.substring(0, 20)}`;
  },
};

const traitVector: TraitVector = {
  risk: 3,
  control: 2,
  emotion: 1,
  speed: 4,
  structure: 2,
};

const persuasionProfile: PersuasionProfile = {
  logic: 0.7,
  emotion: 0.3,
  authority: 0.5,
  challenge: 0.4,
  lossAversion: 0.6,
};

const driftSignal: DriftStatus = {
  driftScore: 5,
  status: 'stable',
  emergingArchetype: null,
};

const conversationHistory: Message[] = [];

const context = { traitVector, persuasionProfile, driftSignal, conversationHistory };

describe('generatePerspectives', () => {
  it('returns one response per requested archetype', async () => {
    const archetypeIds = ['silent-strategist', 'chaos-architect'] as const;
    const results = await generatePerspectives(mockProvider, [...archetypeIds], 'What should I do?', context);

    expect(results).toHaveLength(2);
  });

  it('returns exactly 3 results when given 3 archetypes', async () => {
    const archetypeIds = ['silent-strategist', 'chaos-architect', 'precision-builder'] as const;
    const results = await generatePerspectives(mockProvider, [...archetypeIds], 'Tell me something.', context);

    expect(results).toHaveLength(3);
  });

  it('each result has the correct archetypeId', async () => {
    const archetypeIds = ['risk-engine', 'emotional-operator', 'control-architect'] as const;
    const results = await generatePerspectives(mockProvider, [...archetypeIds], 'Help me decide.', context);

    expect(results[0].archetypeId).toBe('risk-engine');
    expect(results[1].archetypeId).toBe('emotional-operator');
    expect(results[2].archetypeId).toBe('control-architect');
  });

  it('each result has a non-empty response string', async () => {
    const archetypeIds = ['silent-strategist', 'chaos-architect'] as const;
    const results = await generatePerspectives(mockProvider, [...archetypeIds], 'What now?', context);

    for (const result of results) {
      expect(result.response).toBeTruthy();
      expect(typeof result.response).toBe('string');
      expect(result.response.length).toBeGreaterThan(0);
    }
  });

  it('works with empty conversation history', async () => {
    const emptyContext = { ...context, conversationHistory: [] };
    const results = await generatePerspectives(
      mockProvider,
      ['silent-strategist'],
      'Just starting out.',
      emptyContext
    );

    expect(results).toHaveLength(1);
    expect(results[0].response).toBeTruthy();
  });
});

describe('generateDebate', () => {
  it('returns results with critique field added', async () => {
    const perspectives = [
      { archetypeId: 'silent-strategist' as const, response: 'Think carefully before acting.' },
      { archetypeId: 'chaos-architect' as const, response: 'Just leap and figure it out.' },
    ];

    const results = await generateDebate(mockProvider, perspectives, 'Should I quit my job?', context);

    expect(results).toHaveLength(2);
    expect(results[0]).toHaveProperty('critique');
    expect(results[1]).toHaveProperty('critique');
  });

  it('critique is non-empty for each perspective', async () => {
    const perspectives = [
      { archetypeId: 'risk-engine' as const, response: 'Go all in.' },
      { archetypeId: 'precision-builder' as const, response: 'Map every step first.' },
      { archetypeId: 'emotional-operator' as const, response: 'Trust your gut.' },
    ];

    const results = await generateDebate(mockProvider, perspectives, 'Big life decision.', context);

    for (const result of results) {
      expect(result.critique).toBeTruthy();
      expect(typeof result.critique).toBe('string');
      expect(result.critique.length).toBeGreaterThan(0);
    }
  });

  it('preserves archetypeId and response from original perspectives', async () => {
    const perspectives = [
      { archetypeId: 'silent-strategist' as const, response: 'Observe first.' },
      { archetypeId: 'chaos-architect' as const, response: 'Break things.' },
    ];

    const results = await generateDebate(mockProvider, perspectives, 'What is strategy?', context);

    expect(results[0].archetypeId).toBe('silent-strategist');
    expect(results[0].response).toBe('Observe first.');
    expect(results[1].archetypeId).toBe('chaos-architect');
    expect(results[1].response).toBe('Break things.');
  });

  it('works with empty conversation history', async () => {
    const emptyContext = { ...context, conversationHistory: [] };
    const perspectives = [
      { archetypeId: 'control-architect' as const, response: 'Control the process.' },
      { archetypeId: 'risk-engine' as const, response: 'Accept the risk.' },
    ];

    const results = await generateDebate(mockProvider, perspectives, 'How to handle uncertainty?', emptyContext);

    expect(results).toHaveLength(2);
    for (const result of results) {
      expect(result.critique).toBeTruthy();
    }
  });
});
