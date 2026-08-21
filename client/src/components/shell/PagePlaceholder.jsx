import { useTranslation } from 'react-i18next'
import SpeakButton from '../a11y/SpeakButton'

/*
 * Every feature route renders one of these until its feature lands.
 *
 * It exists so the structure commit produces a genuinely navigable app rather
 * than eight blank screens, and so each feature owner replaces a real page
 * instead of building one from nothing. It already demonstrates the patterns
 * every page must follow: a translated heading, a translated body, and a
 * SpeakButton on the readable block.
 */
export default function PagePlaceholder({ titleKey, blurbKey }) {
  const { t } = useTranslation()
  const title = t(titleKey)
  const blurb = t(blurbKey)

  return (
    <article className="max-w-2xl">
      <div className="flex items-start gap-3">
        <h1 className="flex-1 text-3xl font-bold">{title}</h1>
        <SpeakButton text={`${title}. ${blurb}`} />
      </div>

      <p className="mt-4 text-lg text-fg-muted">{blurb}</p>

      <p className="mt-8 inline-block rounded-[var(--radius)] border border-line bg-surface px-4 py-2 text-sm text-fg-muted">
        <strong className="font-semibold text-fg">{t('status.planned')}</strong>
        {' — '}
        {t('status.note')}
      </p>
    </article>
  )
}
