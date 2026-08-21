/*
 * Light/dark is an aesthetic preference, not an accessibility need — it stays
 * separate from lib/a11y-context.jsx and profile.contrastHigh on purpose.
 * A person can be in dark mode and high-contrast mode at once; contrast-high
 * always wins because it is applied via an html class that comes later in
 * tokens.css than the theme's own variables.
 */

const KEY = 'sulabha-theme'

export function getStoredTheme() {
  try {
    return window.localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function applyTheme(theme) {
  const root = document.documentElement
  if (theme === 'light' || theme === 'dark') {
    root.setAttribute('data-theme', theme)
  } else {
    root.removeAttribute('data-theme')
  }
}

export function setTheme(theme) {
  applyTheme(theme)
  try {
    if (theme) window.localStorage.setItem(KEY, theme)
    else window.localStorage.removeItem(KEY)
  } catch {
    // In-memory only for this session.
  }
}

export function resolvedTheme() {
  const stored = getStoredTheme()
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
