import { useEffect, useRef } from 'react'
import { ARCHETYPES } from '../../engines/archetypes'
import type { Message } from '../../engines/types'
import { ShareButton } from '../Share/ShareButton'
import shareStyles from '../Share/Share.module.css'
import styles from './Chat.module.css'

interface MessageListProps {
  readonly messages: Message[]
  readonly isLoading: boolean
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  return (
    <div className={styles.messages}>
      {messages.map((message, index) => {
        // Find the most recent user message before this AI message
        const precedingUserMessage = message.role === 'archetype'
          ? [...messages].slice(0, index).reverse().find(m => m.role === 'user')
          : null

        return (
          <MessageItem
            key={message.id}
            message={message}
            precedingUserContent={precedingUserMessage?.content ?? ''}
          />
        )
      })}

      {isLoading && (
        <div className={styles.loadingDots}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}

interface MessageItemProps {
  readonly message: Message
  readonly precedingUserContent: string
}

function MessageItem({ message, precedingUserContent }: MessageItemProps) {
  if (message.role === 'user') {
    return (
      <div className={styles.userMessage}>
        {message.content}
      </div>
    )
  }

  const archetype = message.archetypeId ? ARCHETYPES[message.archetypeId] : null
  const labelColor = archetype?.color ?? 'rgba(26,26,46,0.4)'

  return (
    <div className={shareStyles.aiMessageWrapper}>
      <div className={styles.aiMessage}>
        {archetype && (
          <div className={styles.aiLabel} style={{ color: labelColor }}>
            {archetype.emoji} {archetype.name}
          </div>
        )}
        {message.content}
      </div>
      {archetype && (
        <ShareButton
          archetypeName={archetype.name}
          userInput={precedingUserContent}
          aiResponse={message.content}
        />
      )}
    </div>
  )
}
