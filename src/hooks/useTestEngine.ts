import { useState, useCallback } from 'react'
import {
  createTestState,
  selectNextQuestion,
  answerQuestion,
  resolveArchetype,
  isComplete,
} from '../engines/AdaptiveTestEngine'
import type { TestState, Question } from '../engines/types'

export function useTestEngine() {
  const [state, setState] = useState<TestState>(createTestState)
  const [currentQuestion, setCurrentQuestion] = useState<Question>(() =>
    selectNextQuestion(createTestState()),
  )

  const selectAnswer = useCallback(
    (answerIndex: number) => {
      setState(prev => {
        const next = answerQuestion(prev, currentQuestion.id, answerIndex)
        if (!isComplete(next)) {
          setCurrentQuestion(selectNextQuestion(next))
        }
        return next
      })
    },
    [currentQuestion],
  )

  const result = isComplete(state) ? resolveArchetype(state) : null

  return {
    currentQuestion,
    questionIndex: state.questionIndex,
    totalQuestions: 10,
    selectAnswer,
    isComplete: isComplete(state),
    result,
  }
}
