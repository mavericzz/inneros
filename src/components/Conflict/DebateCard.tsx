import { ARCHETYPES } from '../../engines/archetypes'
import type { ArchetypeId } from '../../engines/types'
import styles from './Conflict.module.css'

interface Props {
  archetypeId: ArchetypeId
  response: string
  critique?: string
}

export function DebateCard({ archetypeId, response, critique }: Props) {
  const archetype = ARCHETYPES[archetypeId]

  return (
    <div
      className={styles.debateCard}
      style={{
        borderLeftColor: archetype.color,
        background: `${archetype.color}0A`, // 4% opacity hex
      }}
    >
      <div className={styles.archetypeName} style={{ color: archetype.color }}>
        {archetype.emoji} {archetype.name}
      </div>
      <div className={styles.response}>{response}</div>
      {critique && (
        <div className={styles.critique}>{critique}</div>
      )}
    </div>
  )
}
