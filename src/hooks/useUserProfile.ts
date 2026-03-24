import { useState, useEffect, useCallback } from 'react'
import type { StoredUserProfile, ArchetypeId, TraitVector } from '../engines/types'
import {
  loadProfile,
  saveProfile,
  updateProfile as persistUpdate,
  clearProfile as persistClear,
  createInitialProfile as persistCreate,
} from '../engines/persistence'

export function useUserProfile() {
  const [profile, setProfile] = useState<StoredUserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load on mount — increment session count for returning users
  useEffect(() => {
    const stored = loadProfile()
    if (stored !== null) {
      const updated = persistUpdate(stored, { sessionCount: stored.sessionCount + 1 })
      setProfile(updated)
    }
    setIsLoading(false)
  }, [])

  const updateProfile = useCallback((updates: Partial<StoredUserProfile>) => {
    setProfile(prev => {
      if (prev === null) return prev
      return persistUpdate(prev, updates)
    })
  }, [])

  const clearProfile = useCallback(() => {
    persistClear()
    setProfile(null)
  }, [])

  const createProfile = useCallback(
    (result: { primary: ArchetypeId; secondary: ArchetypeId | null; traitVector: TraitVector }) => {
      const newProfile = persistCreate(result)
      saveProfile(newProfile)
      setProfile(newProfile)
      return newProfile
    },
    [],
  )

  return {
    profile,
    isLoading,
    isReturningUser: !isLoading && profile !== null,
    updateProfile,
    clearProfile,
    createProfile,
  }
}
