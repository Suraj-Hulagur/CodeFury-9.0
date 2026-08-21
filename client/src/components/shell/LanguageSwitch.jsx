import { useTranslation } from 'react-i18next'
import { LANGUAGES, setLanguage } from '../../lib/i18n'

/*
 * Always visible in the header, and repeated inside the Accessibility Bar.
 *
 * Switching re-renders in the new language with no reload and no loss of
 * state — someone half way through a form keeps their answers, only the
 * labels change.
 *
 * Each language is written in its own script, never transliterated: a person
 * looking for Kannada is looking for ಕನ್ನಡ, not for the word "Kannada".
 */
export default function LanguageSwitch() {
  const { t, i18n } = useTranslation()

  return (
    <div
      role="group"
      aria-label={t('shell.chooseLanguage')}
      className="flex items-center gap-1 rounded-[var(--radius)] border border-line bg-surface p-1"
    >
      {LANGUAGES.map((language) => {
        const active = i18n.language === language.code
        return (
          <button
            key={language.code}
            type="button"
            lang={language.code}
            onClick={() => setLanguage(language.code)}
            aria-current={active ? 'true' : undefined}
            className={`rounded-[calc(var(--radius)-4px)] px-3 text-sm font-medium ${
              active ? 'bg-accent text-accent-fg' : 'text-fg-muted hover:text-fg'
            }`}
          >
            {language.native}
          </button>
        )
      })}
    </div>
  )
}
