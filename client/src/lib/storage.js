/*
 * The persistence seam.
 *
 * This is the ONLY module in the client that knows where data physically
 * lives. No component may touch localStorage directly.
 *
 * Today every function below reads and writes localStorage, which is why the
 * database decision can stay open without blocking anything. When a database
 * is chosen, the bodies here start calling `api.js` instead and not a single
 * component changes.
 *
 * The three concerns stay separate on purpose:
 *   profile  — what the person told us about themselves (facts)
 *   settings — what the app decided to do about it (derived, but editable)
 *   progress — what they have done in the app (state)
 * Keeping them apart means a user can override a setting without their
 * profile becoming a lie.
 */

const KEYS = {
  profile: 'sulabha.profile',
  settings: 'sulabha.settings',
  progress: 'sulabha.progress',
  language: 'sulabha.language',
}

// localStorage throws in private-browsing and sandboxed contexts, so every
// access is guarded. A storage failure must degrade the app, never break it.
function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore — the in-memory state stays correct for this session.
  }
}

export const DEFAULT_PROFILE = {
  lowVision: false,
  colourBlind: false,
  hearing: false,
  motor: false,
  cognitive: false,
  newUser: false,
}

export const DEFAULT_PROGRESS = {
  gullyBadges: [],
  formsCompleted: [],
}

export const storage = {
  getProfile: () => read(KEYS.profile, null),
  setProfile: (profile) => write(KEYS.profile, profile),

  getSettings: () => read(KEYS.settings, null),
  setSettings: (settings) => write(KEYS.settings, settings),

  getLanguage: () => read(KEYS.language, null),
  setLanguage: (language) => write(KEYS.language, language),

  getProgress: () => read(KEYS.progress, DEFAULT_PROGRESS),
  addBadge(badgeId) {
    const progress = this.getProgress()
    if (progress.gullyBadges.includes(badgeId)) return progress
    const next = { ...progress, gullyBadges: [...progress.gullyBadges, badgeId] }
    write(KEYS.progress, next)
    return next
  },

  // Used when a guest signs in: their locally-configured profile is what gets
  // attached to the new account, so signing in never resets the app.
  clear() {
    Object.values(KEYS).forEach((key) => {
      try {
        window.localStorage.removeItem(key)
      } catch {
        // Nothing useful to do here.
      }
    })
  },
}
