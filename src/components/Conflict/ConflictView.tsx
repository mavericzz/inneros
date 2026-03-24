import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useUserProfile } from '../../hooks/useUserProfile'
import { MockAIProvider } from '../../engines/MockAIProvider'
import { generatePerspectives, generateDebate } from '../../engines/ConflictEngine'
import { createProfile as createPersuasionProfile } from '../../engines/PersuasionEngine'
import { ARCHETYPES } from '../../engines/archetypes'
import type { ArchetypeId } from '../../engines/types'
import type { ConflictPerspective } from '../../engines/ConflictEngine'
import { DebateCard } from './DebateCard'
import styles from './Conflict.module.css'

const provider = new MockAIProvider()

export function ConflictView() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { profile } = useUserProfile()
  const [perspectives, setPerspectives] = useState<ConflictPerspective[]>([])
  const [debateMode, setDebateMode] = useState(false)
  const [debates, setDebates] = useState<{ archetypeId: ArchetypeId; response: string; critique: string }[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDebateLoading, setIsDebateLoading] = useState(false)

  const userInput = searchParams.get('input') || 'I feel stuck'

  // Redirect if no profile
  useEffect(() => {
    if (!profile) navigate('/', { replace: true })
  }, [profile, navigate])

  // Generate perspectives on mount
  useEffect(() => {
    if (!profile) return
    const archetypeIds = selectDebateArchetypes(profile.primaryArchetype)
    const context = {
      traitVector: profile.traitVector,
      persuasionProfile: profile.persuasionProfile ?? createPersuasionProfile(),
      driftSignal: { driftScore: profile.driftScore, status: profile.driftStatus, emergingArchetype: profile.emergingArchetype },
      conversationHistory: [],
    }
    setIsLoading(true)
    generatePerspectives(provider, archetypeIds, userInput, context)
      .then(setPerspectives)
      .finally(() => setIsLoading(false))
  }, [profile, userInput])

  const handleDebate = async () => {
    if (!profile || perspectives.length === 0) return
    setIsDebateLoading(true)
    const context = {
      traitVector: profile.traitVector,
      persuasionProfile: profile.persuasionProfile ?? createPersuasionProfile(),
      driftSignal: { driftScore: profile.driftScore, status: profile.driftStatus, emergingArchetype: profile.emergingArchetype },
      conversationHistory: [],
    }
    const result = await generateDebate(provider, perspectives, userInput, context)
    setDebates(result)
    setDebateMode(true)
    setIsDebateLoading(false)
  }

  if (!profile) return null

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <button className={styles.backBtn} onClick={() => navigate('/chat')}>← Back to chat</button>
        <div className={styles.promptSection}>
          <div className={styles.promptLabel}>You said:</div>
          <div className={styles.promptQuote}>"{userInput}"</div>
        </div>
        <div className={styles.debateCards}>
          {isLoading ? (
            <div className={styles.loading}>Generating perspectives...</div>
          ) : (
            (debateMode ? debates : perspectives).map(p => (
              <DebateCard
                key={p.archetypeId}
                archetypeId={p.archetypeId}
                response={p.response}
                critique={'critique' in p ? (p as { critique: string }).critique : undefined}
              />
            ))
          )}
        </div>
        {!debateMode && !isLoading && (
          <button className={styles.debateToggle} onClick={handleDebate} disabled={isDebateLoading}>
            {isDebateLoading ? 'Generating...' : 'Let them challenge each other →'}
          </button>
        )}
      </div>
    </div>
  )
}

// Select 3 archetypes for debate: primary + 2 most different
function selectDebateArchetypes(primary: ArchetypeId): ArchetypeId[] {
  const allIds = Object.keys(ARCHETYPES) as ArchetypeId[]
  const others = allIds.filter(id => id !== primary)
  // Just pick first 2 others for simplicity
  return [primary, others[0], others[1]]
}
