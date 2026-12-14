// POST /api/ask: streams an answer from Claude as newline-delimited JSON.
//   → { question: string, history?: [{ role: 'user' | 'assistant', text: string }] }
//   ← {"t":"meta","ms":412,"model":"…"}  {"t":"text","v":"…"}  {"t":"reset"}  {"t":"done",…}  {"t":"error","code":"…"}
// Plain Node (req, res), so the same handler runs on Vercel (api/ask.js) and in the Vite dev server.
import { systemPrompt } from './knowledge.js'
import { MODEL, fallbackParams, defaultClient, limited, clientIp, readBody, json, errorCode } from './common.js'

const MAX_QUESTION = 600
const MAX_TURNS = 8

// Rebuild a clean, strictly alternating conversation that starts with the visitor and ends with the new question.
function toMessages (body) {
  const question = String(body?.question ?? '').trim().slice(0, MAX_QUESTION)
  if (!question) return null
  const turns = (Array.isArray(body.history) ? body.history : [])
    .filter(m => (m?.role === 'user' || m?.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
    .slice(-MAX_TURNS)
    .map(m => ({ role: m.role, content: m.text.trim().slice(0, 2000) }))
  const messages = []
  for (const m of turns) {
    if (!messages.length && m.role !== 'user') continue
    if (messages.length && messages[messages.length - 1].role === m.role) messages[messages.length - 1] = m
    else messages.push(m)
  }
  if (messages.length && messages[messages.length - 1].role === 'user') messages.pop()
  messages.push({ role: 'user', content: question })
  return messages
}

export function createAskHandler ({ getClient = defaultClient } = {}) {
  return async function askHandler (req, res) {
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return json(res, 405, { error: 'method' }) }

    if (limited('ask:' + clientIp(req), 20)) return json(res, 429, { error: 'busy' })

    let messages
    try { messages = toMessages(await readBody(req)) } catch { return json(res, 400, { error: 'bad-request' }) }
    if (!messages) return json(res, 400, { error: 'empty' })

    let client
    try { client = getClient() } catch { return json(res, 503, { error: 'not-configured' }) }

    res.writeHead(200, {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no'
    })
    const write = obj => { if (!res.writableEnded) res.write(JSON.stringify(obj) + '\n') }
    const t0 = Date.now()
    let first = true
    let stream

    try {
      stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: 4096, // replies are a few sentences; this caps spend per question
        output_config: { effort: 'low' }, // chat answers from a fixed record: fast first word matters more than depth
        ...fallbackParams(),
        system: [{ type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } }],
        messages
      })
      res.on('close', () => { if (!res.writableFinished) stream.abort() })

      for await (const ev of stream) {
        if (ev.type === 'content_block_start' && ev.content_block.type === 'fallback') {
          write({ t: 'reset' }) // a declined partial answer is discarded; the fallback model's answer follows
        } else if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') {
          if (first) { first = false; write({ t: 'meta', ms: Date.now() - t0, model: MODEL }) }
          write({ t: 'text', v: ev.delta.text })
        }
      }
      const final = await stream.finalMessage()
      write({ t: 'done', model: final.model, stop: final.stop_reason, ms: Date.now() - t0 })
    } catch (err) {
      if (stream?.aborted || res.destroyed) return
      const code = errorCode(err)
      if (code !== 'not-configured') console.error('[ask]', err?.status ?? '', err?.message ?? err)
      write({ t: 'error', code })
    } finally {
      if (!res.writableEnded) res.end()
    }
  }
}
