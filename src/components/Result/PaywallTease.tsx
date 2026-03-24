import styles from './Result.module.css'

interface Props {
  accentColor: string
}

export function PaywallTease({ accentColor }: Props) {
  return (
    <div className={styles.paywall}>
      <div className={styles.blurred}>
        <div className={styles.paywallLabel}>Shadow Traits</div>
        <div className={styles.paywallText}>
          Your need for control masks a deeper pattern of avoidance that emerges under pressure...
        </div>
      </div>
      <div className={styles.unlockOverlay}>
        <button className={styles.unlockBtn} style={{ color: accentColor }}>
          See full pattern →
        </button>
      </div>
    </div>
  )
}
