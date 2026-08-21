/*
 * The only place the client talks to the Express API.
 *
 * In dev, BASE is empty and Vite proxies /api to localhost:4000, which keeps
 * everything same-origin so session cookies just work. In production the two
 * are deployed to different hosts, so VITE_API_URL is set and the server needs
 * CORS with credentials enabled — see server/src/middleware/cors.js.
 *
 * `credentials: 'include'` is set on every request for that production case;
 * it is harmless same-origin.
 */

const BASE = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch(`${BASE}/api${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(payload?.error ?? response.statusText, response.status)
  }
  return payload
}

/*
 * Every AI call gets a hard timeout. A live demo must never hang on a network
 * call — callers are expected to have a non-AI fallback ready when this
 * rejects, not to show a spinner forever.
 */
export async function requestWithTimeout(path, options = {}, ms = 5000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    return await request(path, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

export const api = {
  health: () => request('/health'),

  auth: {
    me: () => request('/auth/me'),
    google: (credential) => request('/auth/google', { method: 'POST', body: { credential } }),
    logout: () => request('/auth/logout', { method: 'POST' }),
  },

  ai: {
    simplify: (text, language) =>
      requestWithTimeout('/ai/simplify', { method: 'POST', body: { text, language } }),
    extractField: (transcript, field) =>
      requestWithTimeout('/ai/extract-field', { method: 'POST', body: { transcript, field } }),
  },
}
