import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUserProfile } from '../../hooks/useUserProfile'
import { calculateDrift } from '../../engines/DriftEngine'
import { DriftInterstitial } from '../DriftInterstitial/DriftInterstitial'
import { ARCHETYPES } from '../../engines/archetypes'
import styles from './LandingPage.module.css'

export function LandingPage() {
  const navigate = useNavigate()
  const { profile, isLoading, isReturningUser } = useUserProfile()
  const [showDrift, setShowDrift] = useState(false)

  useEffect(() => {
    if (isLoading || !isReturningUser || !profile) return

    // Check for drift
    const drift = calculateDrift(profile.originalTraitVector, profile.traitVector, profile.primaryArchetype)
    if (drift.status !== 'stable' && drift.emergingArchetype) {
      setShowDrift(true)
    } else {
      navigate('/chat', { replace: true })
    }
  }, [isLoading, isReturningUser, profile, navigate])

  if (isLoading) return null

  if (showDrift && profile?.emergingArchetype) {
    return <DriftInterstitial emergingArchetype={profile.emergingArchetype} />
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.logoPill}>
          <span className={styles.dot} />
          InnerOS
        </div>
        <h1 className={styles.headline}>
          Discover your<br />operating system
        </h1>
        <p className={styles.subtext}>
          Six cognitive archetypes. One is running your decisions. Find out which one — and talk to it.
        </p>
        <button className={styles.cta} onClick={() => navigate('/test')}>
          Begin the test
        </button>
        <div className={styles.characters}>
          {Object.values(ARCHETYPES).map(arch => (
            <div key={arch.id} className={styles.charBubble}>
              {arch.emoji}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
