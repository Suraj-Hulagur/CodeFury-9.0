import { Router } from 'express'

const router = Router()

/*
 * Every Gemini call in the product passes through here. The browser never sees
 * a key.
 *
 * Two rules apply to each route below when it is implemented, and neither is
 * optional:
 *
 *   - A hard 5-second timeout. A live demo must never hang on a network call.
 *   - A non-AI fallback. /simplify falls back to returning the original text
 *     untouched; /extract-field falls back to the raw transcript as the field
 *     value. Degrading to something honest beats a spinner that never stops.
 *
 * Every prompt added here must also be recorded verbatim in prompts.md in the
 * same commit — the submission rules require the implemented prompts to be
 * listed in the documentation.
 */

// Jargon Simplifier. Also the destination for OCR output from Smart Doc —
// one endpoint, two entry points into it.
router.post('/simplify', (req, res) => {
  res.status(501).json({ error: 'not-implemented' })
})

// Voice form filling: pulls one field's value out of a messy spoken sentence.
// Narrow and single-purpose on purpose — a general "help fill this form"
// prompt is far less reliable and makes the confidence score meaningless.
router.post('/extract-field', (req, res) => {
  res.status(501).json({ error: 'not-implemented' })
})

export default router
