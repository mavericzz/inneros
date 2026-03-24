import { useState } from 'react'
import type { Question } from '../../engines/types'
import styles from './TestFlow.module.css'

interface Props {
  question: Question
  onSelect: (index: number) => void
}

export function QuestionCard({ question, onSelect }: Props) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  const handleSelect = (index: number) => {
    if (selectedIndex !== null) return // prevent double-click
    setSelectedIndex(index)
    setTimeout(() => {
      onSelect(index)
      setSelectedIndex(null)
    }, 200) // 200ms delay before auto-advance
  }

  return (
    <div className={styles.questionEnter} key={question.id}>
      <div className={styles.questionText}>{question.scenario}</div>
      <div className={styles.options}>
        {question.answers.map((answer, i) => (
          <button
            key={i}
            className={`${styles.option}${selectedIndex === i ? ` ${styles.selected}` : ''}`}
            onClick={() => handleSelect(i)}
          >
            {answer.text}
          </button>
        ))}
      </div>
    </div>
  )
}
