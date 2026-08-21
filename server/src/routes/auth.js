import { Router } from 'express'

const router = Router()

/*
 * Google sign-in — route shapes only; the implementation lands in Phase 2.
 *
 * The flow these three routes will implement, deliberately the ID-token flow
 * rather than a Passport redirect (a redirect across :5173 and :4000 needs a
 * session store and callback-URL juggling for no benefit here):
 *
 *   1. The client renders the Google Identity Services button and receives an
 *      ID token (a JWT credential).
 *   2. POST /api/auth/google with that credential.
 *   3. The server verifies it with google-auth-library:
 *        new OAuth2Client(GOOGLE_CLIENT_ID)
 *          .verifyIdToken({ idToken: credential, audience: GOOGLE_CLIENT_ID })
 *      Verifying the audience is what stops a token minted for a different
 *      app being replayed against this one.
 *   4. The server issues its OWN session — a signed JWT in an httpOnly cookie
 *      (SameSite=Lax in dev; SameSite=None + Secure in production).
 *
 * The accessibility profile arrives in step 2 alongside the credential,
 * because the person configured the app as a guest before signing in. Sign-in
 * attaches that existing profile to the new account — it must never reset it.
 */

router.post('/google', (req, res) => {
  res.status(501).json({ error: 'not-implemented' })
})

router.get('/me', (req, res) => {
  res.status(501).json({ error: 'not-implemented' })
})

router.post('/logout', (req, res) => {
  res.status(501).json({ error: 'not-implemented' })
})

export default router
