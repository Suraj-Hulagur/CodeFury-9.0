import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import SpeakButton from '../components/a11y/SpeakButton'
import { useA11y } from '../lib/a11y-context'

/*
 * The landing page. Once onboarding exists (Phase 2) this is where a returning
 * user lands already configured, and where a first-time visitor is offered the
 * setup flow — offered, not forced, because being made to answer questions
 * about yourself before you can look around is its own kind of barrier.
 */
export default function Home() {
  const { t } = useTranslation()
  const { hasOnboarded } = useA11y()

  const title = t('home.title')
  const intro = t('home.intro')

  return (
    <article className="max-w-2xl">
      <div className="flex items-start gap-3">
        <h1 className="flex-1 text-4xl font-bold">{title}</h1>
        <SpeakButton text={`${title}. ${intro}`} />
      </div>

      <p className="mt-5 text-lg text-fg-muted">{intro}</p>

      {!hasOnboarded && (
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/onboarding"
            className="inline-flex items-center rounded-[var(--radius)] bg-accent px-5 py-3 font-semibold text-accent-fg no-underline"
          >
            {t('home.start')}
          </Link>
          <Link
            to="/gully"
            className="inline-flex items-center rounded-[var(--radius)] border border-line bg-surface px-5 py-3 font-semibold text-fg no-underline"
          >
            {t('home.explore')}
          </Link>
        </div>
      )}
    </article>
  )
}
