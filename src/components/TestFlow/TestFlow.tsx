import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTestEngine } from '../../hooks/useTestEngine'
import { useUserProfile } from '../../hooks/useUserProfile'
import { QuestionCard } from './QuestionCard'
import styles from './TestFlow.module.css'

export function TestFlow() {
  const navigate = useNavigate()
  const { currentQuestion, questionIndex, totalQuestions, selectAnswer, isComplete, result } =
    useTestEngine()
  const { createProfile } = useUserProfile()

  useEffect(() => {
    if (isComplete && result) {
      createProfile(result)
      navigate('/result', { replace: true })
    }
  }, [isComplete, result, createProfile, navigate])

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${(questionIndex / totalQuestions) * 100}%` }}
          />
        </div>
        <div className={styles.counter}>
          {questionIndex + 1} of {totalQuestions}
        </div>
        <QuestionCard question={currentQuestion} onSelect={selectAnswer} />
      </div>
    </div>
  )
}
