import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useTranslation } from 'react-i18next'
import LanguageSwitch from './LanguageSwitch'
import ThemeToggle from './ThemeToggle'
import A11yBar from '../a11y/A11yBar'

const NAV = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/gully', key: 'nav.gully' },
  { to: '/smartdoc', key: 'nav.smartdoc' },
  { to: '/voice', key: 'nav.voice' },
  { to: '/map', key: 'nav.map' },
  { to: '/simulators', key: 'nav.simulators' },
  { to: '/community', key: 'nav.community' },
  { to: '/sign', key: 'nav.sign' },
]

/*
 * The frame every page renders inside: skip link, sticky header, the main
 * landmark, and the always-present Accessibility Bar.
 *
 * The skip link is first in the DOM on purpose — with eight navigation links,
 * a keyboard or switch user would otherwise tab through all of them on every
 * page before reaching the content.
 *
 * The header gains a solid, blurred backing once the page scrolls past it —
 * transparent at the very top so a hero can sit under it, opaque as soon as
 * content is behind it so nav text never loses contrast against a busy page.
 */
export default function AppShell() {
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        {t('shell.skipToContent')}
      </a>

      <header
        className={`sticky top-0 z-40 border-b transition-colors ${
          scrolled
            ? 'border-line bg-surface/85 backdrop-blur-md'
            : 'border-transparent bg-transparent'
        }`}
        style={{ transitionDuration: 'var(--motion)' }}
      >
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-5" style={{ height: '66px' }}>
          <NavLink to="/" className="flex items-center gap-2.5 no-underline">
            <span
              aria-hidden="true"
              className="flex items-center justify-center rounded-[var(--radius-sm)] bg-accent font-display text-lg text-accent-fg"
              style={{ width: 32, height: 32 }}
            >
              S
            </span>
            <span className="font-display text-xl leading-none text-fg">{t('app.name')}</span>
          </NavLink>

          <nav aria-label={t('nav.label')} className="hidden flex-1 justify-center lg:flex">
            <ul className="flex list-none items-center gap-0.5 p-0">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `inline-flex items-center rounded-full px-3.5 py-2 font-mono text-[0.78rem] tracking-wide no-underline ${
                        isActive
                          ? 'bg-accent-soft font-medium text-accent-strong'
                          : 'text-fg-muted hover:text-fg'
                      }`
                    }
                  >
                    {t(item.key)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden md:block">
              <LanguageSwitch />
            </div>
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-label={t('shell.menu')}
              className="inline-flex items-center justify-center rounded-full border border-line bg-surface text-fg lg:hidden"
              style={{ width: 'var(--tap-min)', height: 'var(--tap-min)' }}
            >
              <span aria-hidden="true" className="text-lg leading-none">
                {menuOpen ? '✕' : '☰'}
              </span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-line bg-surface px-5 py-4 lg:hidden">
            <nav aria-label={t('nav.label')}>
              <ul className="grid list-none grid-cols-2 gap-1 p-0">
                {NAV.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center rounded-[var(--radius)] px-3 py-2.5 font-mono text-[0.8rem] no-underline ${
                          isActive
                            ? 'bg-accent-soft font-medium text-accent-strong'
                            : 'text-fg-muted hover:bg-surface-2 hover:text-fg'
                        }`
                      }
                    >
                      {t(item.key)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-4 md:hidden">
              <LanguageSwitch />
            </div>
          </div>
        )}
      </header>

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-6 font-mono text-xs text-fg-subtle">
          {t('footer.built')}
        </div>
      </footer>

      <A11yBar />
    </div>
  )
}
