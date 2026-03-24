import styles from './Chat.module.css'

const SCENARIOS = [
  'I missed an opportunity',
  'I want to take a risk',
  'I feel stuck',
  "I don't trust someone",
] as const

interface ScenarioSelectorProps {
  readonly onSelect: (text: string) => void
}

export function ScenarioSelector({ onSelect }: ScenarioSelectorProps) {
  return (
    <div className={styles.scenarios}>
      {SCENARIOS.map(scenario => (
        <button
          key={scenario}
          className={styles.scenarioButton}
          onClick={() => onSelect(scenario)}
        >
          {scenario}
        </button>
      ))}
    </div>
  )
}
