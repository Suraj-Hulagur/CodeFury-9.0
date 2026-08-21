import { Router } from 'express'

const router = Router()

/*
 * Proves the client's proxy, the server, and its configuration all line up.
 * `configured` reports which secrets are present without ever echoing their
 * values — useful for diagnosing a deploy where an env var silently didn't
 * get set.
 */
router.get('/', (req, res) => {
  res.json({
    ok: true,
    service: 'sulabha-api',
    configured: {
      google: Boolean(process.env.GOOGLE_CLIENT_ID),
      session: Boolean(process.env.JWT_SECRET),
      gemini: Boolean(process.env.GEMINI_API_KEY),
    },
  })
})

export default router
