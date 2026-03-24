import { useMemo } from 'react'
import { calculateDrift } from '../engines/DriftEngine'
import type { TraitVector, ArchetypeId, DriftStatus } from '../engines/types'

export function useDriftEngine(
  original: TraitVector | null,
  current: TraitVector | null,
  archetype: ArchetypeId | null,
): DriftStatus | null {
  return useMemo(() => {
    if (!original || !current || !archetype) return null
    return calculateDrift(original, current, archetype)
  }, [original, current, archetype])
}
