import { useNavigate } from 'react-router-dom'
import { useUserProfile } from '../../hooks/useUserProfile'
import { ARCHETYPES } from '../../engines/archetypes'
import type { ArchetypeId } from '../../engines/types'
import { TraitCard } from './TraitCard'
import { PaywallTease } from './PaywallTease'
import styles from './Result.module.css'

const INSIGHTS: Record<ArchetypeId, string> = {
  'silent-strategist':
    "You delay action until variables feel controlled. That's not patience — it's fear of acting without certainty.",
  'chaos-architect':
    "You break things to see what survives. That's not creativity — it's a compulsion dressed as strategy.",
  'emotional-operator':
    "You read every room you enter. That's not empathy — it's surveillance disguised as connection.",
  'precision-builder':
    "You optimize everything until it's perfect. That's not excellence — it's fear of being seen as flawed.",
  'risk-engine':
    "You move before others finish thinking. That's not courage — it's impatience wearing a confidence mask.",
  'control-architect':
    "You build systems to eliminate surprise. That's not stability — it's a fortress against the unknown.",
}

export function ArchetypeResult() {
  const navigate = useNavigate()
  const { profile } = useUserProfile()

  if (!profile) {
    navigate('/', { replace: true })
    return null
  }

  const archetype = ARCHETYPES[profile.primaryArchetype]
  const secondary = profile.secondaryInfluence ? ARCHETYPES[profile.secondaryInfluence] : null

  return (
    <div className={styles.container}>
      <div className={styles.resultCard}>
        <div className={styles.header} style={{ background: archetype.color }}>
          <div className={styles.emojiCircle}>{archetype.emoji}</div>
          <h1 className={styles.name}>{archetype.name}</h1>
          {secondary && (
            <div className={styles.secondary}>with {secondary.name} tendencies</div>
          )}
          <p className={styles.insight}>{INSIGHTS[profile.primaryArchetype]}</p>
        </div>

        <div className={styles.body}>
          <div className={styles.traitGrid}>
            <TraitCard label="Strength" value={archetype.strength} type="strength" />
            <TraitCard label="Blind Spot" value={archetype.blindSpot} type="blindSpot" />
          </div>

          <PaywallTease accentColor={archetype.color} />

          <div className={styles.ctas}>
            <button
              className={styles.primaryCta}
              style={{ background: archetype.color }}
              onClick={() => navigate('/chat')}
            >
              Talk to your archetype
            </button>
            <button
              className={styles.secondaryCta}
              onClick={() => navigate('/chat')}
            >
              Challenge this
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
