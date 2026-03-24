import { ARCHETYPES } from '../../engines/archetypes'
import type { ArchetypeId } from '../../engines/types'
import styles from './Chat.module.css'

interface ArchetypeSwitcherProps {
  readonly activeId: ArchetypeId
  readonly onSwitch: (id: ArchetypeId) => void
}

export function ArchetypeSwitcher({ activeId, onSwitch }: ArchetypeSwitcherProps) {
  return (
    <div className={styles.switcher}>
      {(Object.values(ARCHETYPES) as typeof ARCHETYPES[ArchetypeId][]).map(archetype => {
        const isActive = archetype.id === activeId
        const pillStyle = isActive
          ? { backgroundColor: archetype.color, color: '#fff' }
          : undefined

        return (
          <button
            key={archetype.id}
            className={`${styles.pill} ${isActive ? '' : styles.pillInactive}`}
            style={pillStyle}
            onClick={() => onSwitch(archetype.id)}
            aria-pressed={isActive}
          >
            {archetype.emoji} {archetype.name}
          </button>
        )
      })}
    </div>
  )
}
