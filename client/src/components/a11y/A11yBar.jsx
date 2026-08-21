import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useA11y } from '../../lib/a11y-context'
import LanguageSwitch from '../shell/LanguageSwitch'

// Discrete steps, not a slider. Four fixed choices are far easier to operate
// with a tremor or limited fine motor control, and easier to reason about.
const TEXT_SIZES = [
  { scale: 1, key: 'a11y.textSizeNormal' },
  { scale: 1.25, key: 'a11y.textSizeLarge' },
  { scale: 1.5, key: 'a11y.textSizeLarger' },
  { scale: 1.75, key: 'a11y.textSizeLargest' },
]

const TOGGLES = [
  { key: 'contrastHigh', label: 'a11y.contrastHigh' },
  { key: 'paletteSafe', label: 'a11y.paletteSafe' },
  { key: 'dyslexiaFont', label: 'a11y.dyslexiaFont' },
  { key: 'largeTouch', label: 'a11y.largeTouch' },
  { key: 'reduceMotion', label: 'a11y.reduceMotion' },
  { key: 'captions', label: 'a11y.captions' },
  { key: 'ttsAuto', label: 'a11y.ttsAuto' },
  { key: 'simpleMode', label: 'a11y.simpleMode' },
]

/*
 * The floating control that makes onboarding's promise ongoing rather than a
 * one-time guess. It is a thin wrapper over the a11y context — no state of
 * its own beyond whether the panel is open.
 *
 * It would be a particular embarrassment for *this* control to be hard to
 * reach, so: large tap target, Escape closes, focus returns to the trigger.
 */
export default function A11yBar() {
  const { t } = useTranslation()
  const { settings, updateSetting } = useA11y()
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    if (open) panelRef.current?.focus()
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={t('a11y.open')}
        className="fixed bottom-5 right-5 z-50 flex items-center justify-center rounded-full bg-accent text-accent-fg shadow-lg"
        style={{ minWidth: 'var(--tap-min)', minHeight: 'var(--tap-min)' }}
      >
        <span aria-hidden="true" className="text-2xl leading-none">
          ☰
        </span>
      </button>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={t('a11y.title')}
          tabIndex={-1}
          className="fixed bottom-24 right-5 z-50 max-h-[70vh] w-[min(22rem,calc(100vw-2.5rem))] overflow-y-auto rounded-[var(--radius)] border border-line bg-surface p-5 shadow-xl"
        >
          <h2 className="text-lg font-semibold">{t('a11y.title')}</h2>
          <p className="mt-1 text-sm text-fg-muted">{t('a11y.subtitle')}</p>

          <div className="mt-4">
            <span className="text-sm font-medium">{t('shell.language')}</span>
            <div className="mt-2">
              <LanguageSwitch />
            </div>
          </div>

          <fieldset className="mt-5 border-0 p-0">
            <legend className="text-sm font-medium">{t('a11y.textSize')}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {TEXT_SIZES.map((size) => (
                <button
                  key={size.scale}
                  type="button"
                  onClick={() => updateSetting('fontScale', size.scale)}
                  aria-pressed={settings.fontScale === size.scale}
                  className={`flex-1 rounded-[var(--radius)] border px-3 text-sm ${
                    settings.fontScale === size.scale
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-line bg-bg text-fg'
                  }`}
                >
                  {t(size.key)}
                </button>
              ))}
            </div>
          </fieldset>

          <ul className="mt-5 flex list-none flex-col gap-1 p-0">
            {TOGGLES.map((toggle) => (
              <li key={toggle.key}>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius)] px-2 py-1 hover:bg-surface-2">
                  <span className="text-sm">{t(toggle.label)}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(settings[toggle.key])}
                    onChange={(event) => updateSetting(toggle.key, event.target.checked)}
                    className="h-5 w-5 shrink-0 accent-[var(--accent)]"
                    style={{ minHeight: 0 }}
                  />
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
