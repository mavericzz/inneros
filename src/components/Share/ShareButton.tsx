import { useState, useCallback } from 'react'
import styles from './Share.module.css'

interface Props {
  readonly archetypeName: string
  readonly userInput: string
  readonly aiResponse: string
}

export function ShareButton({ archetypeName, userInput, aiResponse }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    const text = `"This is what my ${archetypeName} told me when I said '${userInput}':\n\n${aiResponse}"\n\n— InnerOS`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard write failed silently — unsupported or permission denied
    }
  }, [archetypeName, userInput, aiResponse])

  const btnClass = copied
    ? `${styles.shareBtn} ${styles.shareBtnCopied}`
    : styles.shareBtn

  return (
    <button className={btnClass} onClick={handleCopy}>
      {copied ? 'Copied!' : 'Share'}
    </button>
  )
}
