import { useNavigate } from 'react-router-dom'
import { ARCHETYPES } from '../../engines/archetypes'
import type { ArchetypeId } from '../../engines/types'
import styles from './DriftInterstitial.module.css'

interface Props {
  emergingArchetype: ArchetypeId
}

export function DriftInterstitial({ emergingArchetype }: Props) {
  const navigate = useNavigate()
  const archetype = ARCHETYPES[emergingArchetype]

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.emoji}>{archetype.emoji}</div>
        <h2 className={styles.headline}>Your pattern has evolved</h2>
        <p className={styles.subtext}>
          Your decisions are aligning with a different operating logic.
          You're shifting toward <strong>{archetype.name}</strong> patterns.
        </p>
        <button
          className={styles.cta}
          style={{ background: archetype.color }}
          onClick={() => navigate('/chat')}
        >
          Continue
        </button>
      </div>
    </div>
  )
}
