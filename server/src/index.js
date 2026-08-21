import express from 'express'
import cookieParser from 'cookie-parser'
import { corsMiddleware } from './middleware/cors.js'
import { errorHandler, notFound } from './middleware/error.js'
import healthRouter from './routes/health.js'
import authRouter from './routes/auth.js'
import aiRouter from './routes/ai.js'

/*
 * The Express API.
 *
 * It exists for exactly two reasons, and should not grow a third without a
 * good argument:
 *   1. Gemini keys must never reach the browser, so every AI call is proxied.
 *   2. Google ID tokens must be verified somewhere trusted, and sessions
 *      issued from there.
 *
 * In dev the Vite proxy points /api here, so the browser treats it as
 * same-origin and session cookies work with no special handling.
 */

const app = express()
const PORT = process.env.PORT ?? 4000

app.use(corsMiddleware())
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.use('/api/health', healthRouter)
app.use('/api/auth', authRouter)
app.use('/api/ai', aiRouter)

app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Sulabha API listening on http://localhost:${PORT}`)
})
