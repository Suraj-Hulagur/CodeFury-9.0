import { useTranslation } from 'react-i18next'
import { canSpeak, speak, stopSpeaking } from '../../lib/speech'
import { useState } from 'react'

/*
 * Attached to every block of readable content in the app.
 *
 * Consistency is the point: a person should never have to work out whether
 * *this* particular piece of text can be read aloud. If it is readable, it has
 * one of these next to it.
 */
export default function SpeakButton({ text, className = '' }) {
  const { t, i18n } = useTranslation()
  const [speaking, setSpeaking] = useState(false)

  // Hidden rather than disabled — an inert control that never works is worse
  // than no control at all.
  if (!canSpeak()) return null

  function toggle() {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    speak(text, i18n.language)
    setSpeaking(true)
  }

  const label = speaking ? t('shell.stopReading') : t('shell.readAloud')

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius)] border border-line bg-surface px-3 text-fg hover:bg-surface-2 ${className}`}
      style={{ minWidth: 'var(--tap-min)' }}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        {speaking ? '■' : '►'}
      </span>
    </button>
  )
}
