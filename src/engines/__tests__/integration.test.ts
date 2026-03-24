import { describe, it, expect } from 'vitest'
import { createTestState, selectNextQuestion, answerQuestion, resolveArchetype, isComplete } from '../AdaptiveTestEngine'
import { createProfile, classifyMessage, getDominantStyle } from '../PersuasionEngine'
import { calculateDrift } from '../DriftEngine'
import { MockAIProvider } from '../MockAIProvider'
import { generatePerspectives } from '../ConflictEngine'

describe('Integration: Full Engine Flow', () => {
  it('completes a full test → archetype → chat → drift cycle', async () => {
    // 1. Run through the adaptive test
    let state = createTestState()
    for (let i = 0; i < 10; i++) {
      const question = selectNextQuestion(state)
      expect(question).toBeDefined()
      expect(question.answers.length).toBe(4)
      // Always pick answer 0 for determinism
      state = answerQuestion(state, question.id, 0)
    }
    expect(isComplete(state)).toBe(true)

    // 2. Resolve archetype
    const result = resolveArchetype(state)
    expect(result.primary).toBeTruthy()
    expect(result.traitVector).toBeDefined()

    // 3. Classify messages and build persuasion profile
    let profile = createProfile()
    profile = classifyMessage(profile, 'I analyzed the data and the probability is low')
    profile = classifyMessage(profile, 'What should I do? Tell me the right approach')
    const dominant = getDominantStyle(profile)
    expect(typeof dominant).toBe('string')

    // 4. Generate AI response
    const provider = new MockAIProvider()
    const response = await provider.generateResponse({
      archetype: result.primary,
      userInput: 'I feel stuck',
      traitVector: result.traitVector,
      persuasionProfile: profile,
      driftSignal: { driftScore: 0, status: 'stable', emergingArchetype: null },
      conversationHistory: [],
    })
    expect(response).toBeTruthy()
    expect(response.length).toBeGreaterThan(10)

    // 5. Check drift (should be stable with no changes)
    const drift = calculateDrift(result.traitVector, result.traitVector, result.primary)
    expect(drift.status).toBe('stable')
    expect(drift.driftScore).toBe(0)

    // 6. Generate conflict perspectives
    const perspectives = await generatePerspectives(
      provider,
      [result.primary, 'chaos-architect', 'risk-engine'],
      'I feel stuck',
      {
        traitVector: result.traitVector,
        persuasionProfile: profile,
        driftSignal: drift,
        conversationHistory: [],
      }
    )
    expect(perspectives).toHaveLength(3)
    perspectives.forEach(p => {
      expect(p.response).toBeTruthy()
    })
  })

  it('detects drift when trait vector changes significantly', () => {
    const original = { risk: -3, control: 8, emotion: -5, speed: -6, structure: 7 }
    const shifted = { risk: 7, control: -2, emotion: 3, speed: 5, structure: -3 }
    const drift = calculateDrift(original, shifted, 'silent-strategist')
    expect(drift.status).not.toBe('stable')
    expect(drift.driftScore).toBeGreaterThan(20)
  })
})
