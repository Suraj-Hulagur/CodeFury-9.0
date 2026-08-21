import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { applyTheme, resolvedTheme, setTheme } from '../../lib/theme'

/*
 * Light/dark, independent of the accessibility profile — see lib/theme.js.
 * Applied before first paint by the inline script in index.html; this
 * component only needs to reflect and change that state afterwards.
 */
export default function ThemeToggle() {
  const { t } = useTranslation()
  const [theme, setThemeState] = useState(() => resolvedTheme())

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  function toggle() {
    setThemeState((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      setTheme(next)
      return next
    })
  }

  const label = theme === 'dark' ? t('shell.themeLight') : t('shell.themeDark')

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex items-center justify-center rounded-full border border-line bg-surface text-fg hover:border-accent"
      style={{ width: 'var(--tap-min)', height: 'var(--tap-min)' }}
    >
      <span aria-hidden="true" className="text-base leading-none">
        {theme === 'dark' ? '☀' : '☾'}
      </span>
    </button>
  )
}
