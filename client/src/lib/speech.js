/*
 * All speech in the app. Nothing else may construct a SpeechSynthesisUtterance
 * or a SpeechRecognition — one owner means one place to fix rate, language
 * mapping, and cancellation behaviour when they turn out to be wrong at hour 20.
 *
 * Both APIs are browser-only and unevenly supported, so every export here is
 * safe to call in any environment and reports capability rather than throwing.
 */

const BCP47 = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
}

export function toBcp47(language) {
  return BCP47[language] ?? BCP47.en
}

export const canSpeak = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text, language = 'en') {
  if (!canSpeak() || !text) return false

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = toBcp47(language)
  // Slightly under natural pace — the audience for this app is often hearing
  // a screen read to them for the first time.
  utterance.rate = 0.9

  // Never let two readings overlap.
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
  return true
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel()
}

/*
 * Voice availability is the single most important pre-demo check in this
 * project: if the demo machine has no kn-IN voice installed, every Kannada
 * feature goes silent in front of judges. Call this early and surface the
 * result honestly rather than discovering it live.
 *
 * getVoices() is populated asynchronously in some browsers, hence the event.
 */
export function listVoices() {
  if (!canSpeak()) return Promise.resolve([])

  const voices = window.speechSynthesis.getVoices()
  if (voices.length) return Promise.resolve(voices)

  return new Promise((resolve) => {
    window.speechSynthesis.addEventListener(
      'voiceschanged',
      () => resolve(window.speechSynthesis.getVoices()),
      { once: true },
    )
  })
}

export async function hasVoiceFor(language) {
  const voices = await listVoices()
  const tag = toBcp47(language)
  return voices.some((voice) => voice.lang.replace('_', '-') === tag)
}

/* ---- Recognition -------------------------------------------------------- */

const Recognition =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : undefined

export const canListen = () => Boolean(Recognition)

/*
 * Returns a controller rather than a promise so callers can stop a session
 * early — a person who has finished speaking should not have to wait for a
 * silence timeout.
 *
 * `continuous` is what separates the two modes of the speech-to-text feature:
 * false for filling one form field, true for dictating a long passage.
 */
export function listen({ language = 'en', continuous = false, onResult, onError, onEnd }) {
  if (!Recognition) {
    onError?.(new Error('speech-recognition-unsupported'))
    return { stop() {} }
  }

  const recognition = new Recognition()
  recognition.lang = toBcp47(language)
  recognition.continuous = continuous
  recognition.interimResults = true

  recognition.onresult = (event) => {
    let final = ''
    let interim = ''
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i]
      if (result.isFinal) final += result[0].transcript
      else interim += result[0].transcript
    }
    onResult?.({ final, interim })
  }

  recognition.onerror = (event) => onError?.(event.error)
  recognition.onend = () => onEnd?.()

  recognition.start()

  return {
    stop: () => recognition.stop(),
    abort: () => recognition.abort(),
  }
}
