import { useState, useCallback } from 'react'
import { MockAIProvider } from '../engines/MockAIProvider'
import { classifyMessage } from '../engines/PersuasionEngine'
import { applyWeights } from '../engines/TraitVectorEngine'
import type {
  Message,
  ArchetypeId,
  TraitVector,
  PersuasionProfile,
  DriftStatus,
} from '../engines/types'

const provider = new MockAIProvider()

export function useChatEngine(
  initialArchetype: ArchetypeId,
  traitVector: TraitVector,
  persuasionProfile: PersuasionProfile,
  driftSignal: DriftStatus,
  onTraitUpdate?: (vector: TraitVector) => void,
  onPersuasionUpdate?: (profile: PersuasionProfile) => void,
) {
  const [messages, setMessages] = useState<Message[]>([])
  const [activeArchetype, setActiveArchetype] = useState<ArchetypeId>(initialArchetype)
  const [isLoading, setIsLoading] = useState(false)

  const sendMessage = useCallback(
    async (text: string) => {
      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text,
        timestamp: Date.now(),
      }
      setMessages(prev => [...prev, userMsg])
      setIsLoading(true)

      // Update persuasion profile
      const updatedPersuasion = classifyMessage(persuasionProfile, text)
      onPersuasionUpdate?.(updatedPersuasion)

      // Update trait vector based on message content (small weight)
      const lower = text.toLowerCase()
      const messageWeights: {
        risk?: number
        control?: number
        emotion?: number
        speed?: number
        structure?: number
      } = {}
      if (lower.includes('risk') || lower.includes('bold') || lower.includes('chance')) {
        messageWeights.risk = 1
      }
      if (lower.includes('control') || lower.includes('plan') || lower.includes('safe')) {
        messageWeights.control = 1
      }
      if (lower.includes('feel') || lower.includes('emotion') || lower.includes('people')) {
        messageWeights.emotion = 1
      }
      if (lower.includes('fast') || lower.includes('now') || lower.includes('quick')) {
        messageWeights.speed = 1
      }
      if (lower.includes('system') || lower.includes('process') || lower.includes('build')) {
        messageWeights.structure = 1
      }
      if (Object.keys(messageWeights).length > 0) {
        const updated = applyWeights(traitVector, messageWeights, 0.3)
        onTraitUpdate?.(updated)
      }

      try {
        const response = await provider.generateResponse({
          archetype: activeArchetype,
          userInput: text,
          traitVector,
          persuasionProfile: updatedPersuasion,
          driftSignal,
          conversationHistory: [...messages, userMsg],
        })

        const aiMsg: Message = {
          id: crypto.randomUUID(),
          role: 'archetype',
          content: response,
          archetypeId: activeArchetype,
          timestamp: Date.now(),
        }
        setMessages(prev => [...prev, aiMsg])
      } finally {
        setIsLoading(false)
      }
    },
    [activeArchetype, traitVector, persuasionProfile, driftSignal, messages, onTraitUpdate, onPersuasionUpdate],
  )

  const switchArchetype = useCallback((id: ArchetypeId) => {
    setActiveArchetype(id)
  }, [])

  const injectScenario = useCallback(
    (text: string) => {
      sendMessage(text)
    },
    [sendMessage],
  )

  return { messages, activeArchetype, isLoading, sendMessage, switchArchetype, injectScenario }
}
