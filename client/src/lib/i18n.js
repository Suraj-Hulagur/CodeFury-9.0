import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '../locales/en.json'
import hi from '../locales/hi.json'
import kn from '../locales/kn.json'
import { storage } from './storage'

/*
 * Trilingual from the first commit, not retrofitted.
 *
 * The hard rule this exists to enforce: no English string is ever written
 * directly into JSX. Every piece of user-facing text goes through t(), and a
 * key is not considered added until it exists in all three locale files.
 * i18n is the most commonly half-finished feature in hackathon projects
 * precisely because "I'll translate it later" always loses to the deadline.
 *
 * Kannada and Hindi copy is written by a fluent speaker on the team, not by a
 * translation API — natural microcopy is the part another team cannot
 * reproduce overnight.
 */

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
]

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    kn: { translation: kn },
  },
  lng: storage.getLanguage() ?? 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

// Language lives on the document too, so CSS and screen readers get the right
// hints — Kannada and Devanagari glyphs need different line-height headroom
// than Latin at the same font size.
export function setLanguage(code) {
  i18n.changeLanguage(code)
  storage.setLanguage(code)
  document.documentElement.lang = code
}

document.documentElement.lang = i18n.language

export default i18n
