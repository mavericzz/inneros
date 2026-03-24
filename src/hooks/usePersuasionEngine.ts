import { useState, useCallback } from 'react'
import { createProfile, classifyMessage, getDominantStyle } from '../engines/PersuasionEngine'
import type { PersuasionProfile } from '../engines/types'

export function usePersuasionEngine(initialProfile?: PersuasionProfile) {
  const [profile, setProfile] = useState<PersuasionProfile>(initialProfile ?? createProfile())

  const classifyAndUpdate = useCallback((message: string) => {
    setProfile(prev => classifyMessage(prev, message))
  }, [])

  return { profile, classifyAndUpdate, dominantStyle: getDominantStyle(profile) }
}
