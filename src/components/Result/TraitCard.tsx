import styles from './Result.module.css'

interface Props {
  label: string
  value: string
  type: 'strength' | 'blindSpot'
}

export function TraitCard({ label, value, type }: Props) {
  return (
    <div className={styles.traitCard}>
      <div className={`${styles.traitLabel} ${styles[type]}`}>{label}</div>
      <div className={styles.traitValue}>{value}</div>
    </div>
  )
}
