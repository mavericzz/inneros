import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUserProfile } from '../../hooks/useUserProfile'
import { useChatEngine } from '../../hooks/useChatEngine'
import { useDriftEngine } from '../../hooks/useDriftEngine'
import { createProfile } from '../../engines/PersuasionEngine'
import type { TraitVector, PersuasionProfile } from '../../engines/types'
import { ArchetypeSwitcher } from './ArchetypeSwitcher'
import { ScenarioSelector } from './ScenarioSelector'
import { MessageList } from './MessageList'
import styles from './Chat.module.css'

const DEFAULT_DRIFT = { driftScore: 0, status: 'stable' as const, emergingArchetype: null }

export function ChatView() {
  const navigate = useNavigate()
  const { profile, isLoading: profileLoading, updateProfile } = useUserProfile()

  // Local copies of mutable state that feed into engines
  const [currentTraitVector, setCurrentTraitVector] = useState<TraitVector | null>(null)
  const [currentPersuasion, setCurrentPersuasion] = useState<PersuasionProfile | null>(null)
  const [inputText, setInputText] = useState('')

  // Initialise local state from profile once loaded
  useEffect(() => {
    if (profile) {
      setCurrentTraitVector(profile.traitVector)
      setCurrentPersuasion(profile.persuasionProfile)
    }
  }, [profile])

  const driftStatus = useDriftEngine(
    profile?.originalTraitVector ?? null,
    currentTraitVector,
    profile?.primaryArchetype ?? null,
  )

  const handleTraitUpdate = useCallback(
    (vector: TraitVector) => {
      setCurrentTraitVector(vector)
      updateProfile({ traitVector: vector })
    },
    [updateProfile],
  )

  const handlePersuasionUpdate = useCallback(
    (persuasion: PersuasionProfile) => {
      setCurrentPersuasion(persuasion)
      updateProfile({ persuasionProfile: persuasion })
    },
    [updateProfile],
  )

  const { messages, activeArchetype, isLoading, sendMessage, switchArchetype, injectScenario } =
    useChatEngine(
      profile?.primaryArchetype ?? 'silent-strategist',
      currentTraitVector ?? profile?.traitVector ?? { risk: 0, control: 0, emotion: 0, speed: 0, structure: 0 },
      currentPersuasion ?? profile?.persuasionProfile ?? createProfile(),
      driftStatus ?? DEFAULT_DRIFT,
      handleTraitUpdate,
      handlePersuasionUpdate,
    )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        const trimmed = inputText.trim()
        if (trimmed && !isLoading) {
          sendMessage(trimmed)
          setInputText('')
        }
      }
    },
    [inputText, isLoading, sendMessage],
  )

  const handleCompare = useCallback(() => {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')
    const query = lastUserMessage ? `?input=${encodeURIComponent(lastUserMessage.content)}` : ''
    navigate(`/debate${query}`)
  }, [messages, navigate])

  // Redirect to landing if no profile
  if (!profileLoading && !profile) {
    navigate('/')
    return null
  }

  if (profileLoading || !profile) {
    return (
      <div className={styles.container}>
        <div className={styles.card} />
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <ArchetypeSwitcher activeId={activeArchetype} onSwitch={switchArchetype} />

        <ScenarioSelector onSelect={injectScenario} />

        <MessageList messages={messages} isLoading={isLoading} />

        <div className={styles.inputArea}>
          <textarea
            className={styles.input}
            placeholder="What's on your mind?"
            rows={3}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
        </div>

        <div className={styles.footer}>
          <button className={styles.compareButton} onClick={handleCompare}>
            Compare perspectives →
          </button>
        </div>
      </div>
    </div>
  )
}
