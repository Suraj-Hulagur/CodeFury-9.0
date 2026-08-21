/*
 * profile → settings.
 *
 * Deliberately one pure function rather than conditionals scattered across
 * components. It is testable in isolation, it is a single screenshot in the
 * submission documentation, and it is the proof that the onboarding answer
 * actually drives the interface rather than being collected and forgotten.
 *
 * The output is a starting point, not a verdict — the Accessibility Bar can
 * override every field, because a real accessibility tool never assumes it
 * guessed the defaults correctly.
 */

export const DEFAULT_SETTINGS = {
  fontScale: 1,
  contrastHigh: false,
  paletteSafe: false,
  dyslexiaFont: false,
  largeTouch: false,
  reduceMotion: false,
  captions: false,
  ttsAuto: false,
  simpleMode: false,
  startAtGully: false,
}

export function deriveSettings(profile) {
  const settings = { ...DEFAULT_SETTINGS }
  if (!profile) return settings

  if (profile.lowVision) {
    settings.fontScale = 1.5
    settings.contrastHigh = true
    settings.ttsAuto = true
  }

  // Distinct from lowVision: colour vision needs a hue-safe palette, not a
  // larger or higher-contrast one. Signals also stop relying on colour alone.
  if (profile.colourBlind) {
    settings.paletteSafe = true
  }

  if (profile.motor) {
    settings.largeTouch = true
    settings.reduceMotion = true
  }

  if (profile.cognitive) {
    settings.dyslexiaFont = true
    settings.simpleMode = true
  }

  if (profile.hearing) {
    settings.captions = true
  }

  // A first-time user is served better by practising in Digital Gully than by
  // being dropped straight into a real form.
  if (profile.newUser) {
    settings.startAtGully = true
  }

  return settings
}

// Which <html> class each setting maps to. The context applies these; keeping
// the mapping as data means tokens.css and the context can never drift apart.
export const SETTING_CLASSES = {
  contrastHigh: 'contrast-high',
  paletteSafe: 'palette-safe',
  dyslexiaFont: 'font-dyslexic',
  largeTouch: 'touch-large',
  reduceMotion: 'reduce-motion',
}
