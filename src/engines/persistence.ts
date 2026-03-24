import type { StoredUserProfile, ArchetypeId, TraitVector } from './types'

const STORAGE_KEY = 'inneros-profile'

export function saveProfile(profile: StoredUserProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
}

export function loadProfile(): StoredUserProfile | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return null

  try {
    return JSON.parse(raw) as StoredUserProfile
  } catch {
    return null
  }
}

export function updateProfile(
  profile: StoredUserProfile,
  updates: Partial<StoredUserProfile>,
): StoredUserProfile {
  const updated: StoredUserProfile = {
    ...profile,
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  saveProfile(updated)
  return updated
}

export function clearProfile(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function createInitialProfile(result: {
  primary: ArchetypeId
  secondary: ArchetypeId | null
  traitVector: TraitVector
}): StoredUserProfile {
  const now = new Date().toISOString()
  return {
    primaryArchetype: result.primary,
    secondaryInfluence: result.secondary,
    traitVector: result.traitVector,
    originalTraitVector: result.traitVector,
    persuasionProfile: {
      logic: 0,
      emotion: 0,
      authority: 0,
      challenge: 0,
      lossAversion: 0,
    },
    driftScore: 0,
    driftStatus: 'stable',
    emergingArchetype: null,
    conversationHistory: [],
    lastScenario: null,
    sessionCount: 1,
    createdAt: now,
    updatedAt: now,
  }
}
