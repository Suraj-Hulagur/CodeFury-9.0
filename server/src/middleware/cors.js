import cors from 'cors'

/*
 * In development the Vite proxy makes the API same-origin, so CORS is a no-op.
 * In production the client and server are deployed to different hosts, and the
 * session cookie only survives that if:
 *   - the server allows the exact client origin (never '*', which is illegal
 *     together with credentials),
 *   - credentials are enabled here,
 *   - the client sends credentials: 'include' (it does — see lib/api.js),
 *   - the cookie is set SameSite=None; Secure (see routes/auth.js).
 *
 * All four have to be right at once, which is why this is worth proving with a
 * throwaway deploy early rather than discovering it the night before.
 */
export function corsMiddleware() {
  const origin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173'
  return cors({ origin, credentials: true })
}
