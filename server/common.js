// Shared by the API handlers: the Claude client, request parsing, a light rate limit and error mapping.
import Anthropic from '@anthropic-ai/sdk'

export const MODEL = process.env.ASK_MODEL || 'claude-opus-5-5'

// If a safety classifier declines, the API retries on its recommended model inside the same call.
// Haiku has no server-side fallback, so the parameter is left off there.
export const fallbackParams = () =>
  MODEL.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }

let shared
export const defaultClient = () => (shared ??= new Anthropic())

// Per-instance memory only: enough to stop one visitor hammering a warm function, not a real quota.
// For a hard cap, set a spend limit on the API key in the Claude Console.
const hits = new Map()
export function limited (key, max, windowMs = 10 * 60_000) {
  const now = Date.now()
  const recent = (hits.get(key) || []).filter(t => now - t < windowMs)
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > max
}

export const clientIp = req =>
  String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'local'

export async function readBody (req, limit = 64_000) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}')
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > limit) throw new Error('body too large')
  }
  return JSON.parse(raw || '{}')
}

export function json (res, status, obj) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(obj))
}

export function errorCode (err) {
  if (err instanceof Anthropic.CredentialsError || err instanceof Anthropic.AuthenticationError ||
    err instanceof Anthropic.PermissionDeniedError) return 'not-configured'
  if (err instanceof Anthropic.RateLimitError) return 'busy'
  if (err instanceof Anthropic.APIError) return 'api'
  return 'network'
}
