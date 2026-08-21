import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <article className="max-w-2xl">
      <h1 className="text-3xl font-bold">{t('routes.notFound.title')}</h1>
      <p className="mt-4 text-lg text-fg-muted">{t('routes.notFound.blurb')}</p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center rounded-[var(--radius)] bg-accent px-5 py-3 font-semibold text-accent-fg no-underline"
      >
        {t('routes.notFound.back')}
      </Link>
    </article>
  )
}
