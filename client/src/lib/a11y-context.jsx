import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { storage } from './storage'
import { DEFAULT_SETTINGS, SETTING_CLASSES, deriveSettings } from './derive-settings'

/*
 * The single source of truth for accessibility settings.
 *
 * Everything visual flows from here to CSS custom properties on <html>.
 * Components read tokens; they never branch on a setting to pick a colour or
 * a size themselves.
 *
 * This provider works with no account and no network — the profile is stored
 * locally the moment onboarding finishes, so the app is fully configured for
 * a person before it ever asks who they are. Signing in later persists what
 * already exists rather than unlocking it.
 */

const A11yContext = createContext(null)

export function A11yProvider({ children }) {
  const [profile, setProfileState] = useState(() => storage.getProfile())
  const [settings, setSettingsState] = useState(
    () => storage.getSettings() ?? DEFAULT_SETTINGS,
  )

  // Apply settings to <html>: mode classes plus the font scale, which is the
  // one token that is a continuous value rather than an on/off class.
  useEffect(() => {
    const root = document.documentElement

    Object.entries(SETTING_CLASSES).forEach(([setting, className]) => {
      root.classList.toggle(className, Boolean(settings[setting]))
    })

    root.style.setProperty('--font-scale', String(settings.fontScale ?? 1))
  }, [settings])

  const value = useMemo(
    () => ({
      profile,
      settings,

      // Called when onboarding completes. Deriving and storing together keeps
      // the two from ever disagreeing.
      applyProfile(nextProfile) {
        const nextSettings = deriveSettings(nextProfile)
        setProfileState(nextProfile)
        setSettingsState(nextSettings)
        storage.setProfile(nextProfile)
        storage.setSettings(nextSettings)
      },

      // Called by the Accessibility Bar. Overrides a derived value without
      // rewriting the profile — the person's answer stays true.
      updateSetting(key, nextValue) {
        setSettingsState((current) => {
          const next = { ...current, [key]: nextValue }
          storage.setSettings(next)
          return next
        })
      },

      hasOnboarded: profile !== null,
    }),
    [profile, settings],
  )

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>
}

export function useA11y() {
  const context = useContext(A11yContext)
  if (!context) {
    throw new Error('useA11y must be used inside <A11yProvider>')
  }
  return context
}
