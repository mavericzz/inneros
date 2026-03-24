import { useEffect, useRef } from 'react'
import { ARCHETYPES } from '../../engines/archetypes'
import type { Message } from '../../engines/types'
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
      {messages.map(message => (
        <MessageItem key={message.id} message={message} />
      ))}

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
}

function MessageItem({ message }: MessageItemProps) {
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
    <div className={styles.aiMessage}>
      {archetype && (
        <div className={styles.aiLabel} style={{ color: labelColor }}>
          {archetype.emoji} {archetype.name}
        </div>
      )}
      {message.content}
    </div>
  )
}
