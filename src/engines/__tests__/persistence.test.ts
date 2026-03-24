import { describe, it, expect, beforeEach } from 'vitest'
import {
  saveProfile,
  loadProfile,
  updateProfile,
  clearProfile,
  createInitialProfile,
} from '../persistence'
import type { StoredUserProfile, TraitVector, ArchetypeId } from '../types'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock })

// ─── Helpers ────────────────────────────────────────────────────────────────

const SAMPLE_TRAIT_VECTOR: TraitVector = {
  risk: 5,
  control: 3,
  emotion: -2,
  speed: 7,
  structure: 1,
}

const SAMPLE_PROFILE: StoredUserProfile = {
  primaryArchetype: 'risk-engine',
  secondaryInfluence: 'chaos-architect',
  traitVector: SAMPLE_TRAIT_VECTOR,
  originalTraitVector: SAMPLE_TRAIT_VECTOR,
  persuasionProfile: { logic: 4, emotion: 2, authority: 1, challenge: 3, lossAversion: 2 },
  driftScore: 5,
  driftStatus: 'stable',
  emergingArchetype: null,
  conversationHistory: [],
  lastScenario: null,
  sessionCount: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('saveProfile / loadProfile', () => {
  beforeEach(() => localStorageMock.clear())

  it('saveProfile writes to localStorage and loadProfile reads it back correctly', () => {
    saveProfile(SAMPLE_PROFILE)
    const loaded = loadProfile()

    expect(loaded).not.toBeNull()
    expect(loaded?.primaryArchetype).toBe('risk-engine')
    expect(loaded?.secondaryInfluence).toBe('chaos-architect')
    expect(loaded?.traitVector).toEqual(SAMPLE_TRAIT_VECTOR)
    expect(loaded?.sessionCount).toBe(1)
    expect(loaded?.driftScore).toBe(5)
    expect(loaded?.persuasionProfile).toEqual(SAMPLE_PROFILE.persuasionProfile)
  })

  it('loadProfile returns null when nothing is stored', () => {
    const result = loadProfile()
    expect(result).toBeNull()
  })

  it('loadProfile returns null for invalid JSON', () => {
    localStorageMock.setItem('inneros-profile', '{invalid-json}')
    const result = loadProfile()
    expect(result).toBeNull()
  })
})

describe('updateProfile', () => {
  beforeEach(() => localStorageMock.clear())

  it('returns a new object with updates applied (does not mutate the original)', () => {
    const updated = updateProfile(SAMPLE_PROFILE, { sessionCount: 42 })

    expect(updated.sessionCount).toBe(42)
    // Original must be unchanged (immutability)
    expect(SAMPLE_PROFILE.sessionCount).toBe(1)
    expect(updated).not.toBe(SAMPLE_PROFILE)
  })

  it('applies partial updates while preserving unchanged fields', () => {
    const updated = updateProfile(SAMPLE_PROFILE, { driftStatus: 'hybrid' })

    expect(updated.driftStatus).toBe('hybrid')
    expect(updated.primaryArchetype).toBe('risk-engine')
    expect(updated.traitVector).toEqual(SAMPLE_TRAIT_VECTOR)
  })

  it('auto-saves to localStorage after update', () => {
    updateProfile(SAMPLE_PROFILE, { sessionCount: 99 })
    const loaded = loadProfile()

    expect(loaded?.sessionCount).toBe(99)
  })

  it('sets updatedAt to a new ISO timestamp', () => {
    const before = new Date(SAMPLE_PROFILE.updatedAt).getTime()
    const updated = updateProfile(SAMPLE_PROFILE, { sessionCount: 2 })
    const after = new Date(updated.updatedAt).getTime()

    expect(after).toBeGreaterThanOrEqual(before)
    // Ensure it's a valid ISO string
    expect(new Date(updated.updatedAt).toISOString()).toBe(updated.updatedAt)
  })
})

describe('clearProfile', () => {
  beforeEach(() => localStorageMock.clear())

  it('removes the profile from localStorage', () => {
    saveProfile(SAMPLE_PROFILE)
    expect(loadProfile()).not.toBeNull()

    clearProfile()
    expect(loadProfile()).toBeNull()
  })
})

describe('createInitialProfile', () => {
  it('returns a complete StoredUserProfile with correct defaults', () => {
    const primary: ArchetypeId = 'silent-strategist'
    const secondary: ArchetypeId = 'precision-builder'
    const traitVector: TraitVector = { risk: -3, control: 8, emotion: -5, speed: -6, structure: 7 }

    const profile = createInitialProfile({ primary, secondary, traitVector })

    expect(profile.primaryArchetype).toBe(primary)
    expect(profile.secondaryInfluence).toBe(secondary)
    expect(profile.traitVector).toEqual(traitVector)
    expect(profile.originalTraitVector).toEqual(traitVector)
    expect(profile.persuasionProfile).toEqual({
      logic: 0,
      emotion: 0,
      authority: 0,
      challenge: 0,
      lossAversion: 0,
    })
    expect(profile.driftScore).toBe(0)
    expect(profile.driftStatus).toBe('stable')
    expect(profile.emergingArchetype).toBeNull()
    expect(profile.conversationHistory).toEqual([])
    expect(profile.lastScenario).toBeNull()
    expect(profile.sessionCount).toBe(1)
    expect(new Date(profile.createdAt).toISOString()).toBe(profile.createdAt)
    expect(new Date(profile.updatedAt).toISOString()).toBe(profile.updatedAt)
  })

  it('handles null secondary influence', () => {
    const profile = createInitialProfile({
      primary: 'chaos-architect',
      secondary: null,
      traitVector: { risk: 7, control: -6, emotion: 3, speed: 8, structure: -7 },
    })

    expect(profile.secondaryInfluence).toBeNull()
  })
})
