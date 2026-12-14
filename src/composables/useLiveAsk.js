// Client for POST /api/ask (server/ask-handler.js). Streams Claude's answer as it is written.
// If the endpoint is missing (a static host) or has no key, it says so once and the page uses the local engine.
import { trackById } from './usePlayer.js'

let unavailable = false
export const liveAvailable = () => !unavailable

export class LiveError extends Error {
  constructor (code, partial = '') { super(code); this.code = code; this.partial = partial }
}

// The model ends with a line like [[voice-agent, hybrid-rag]]: strip it from what is shown and spoken.
export function splitTag (full) {
  const m = full.match(/\[\[([^\]]*)\]\]/)
  const ids = m ? m[1].split(',').map(s => s.trim()).filter(id => id && trackById(id)).slice(0, 3) : null
  const body = full.replace(/\[\[[\s\S]*$/, '').replace(/\[$/, '').trimEnd()
  return { body, ids }
}

export async function askLive ({ question, history, signal, onFirst, onText, onReset }) {
  if (unavailable) throw new LiveError('unavailable')
  let res
  try {
    res = await fetch(new URL('api/ask', document.baseURI), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history }),
      signal
    })
  } catch (e) {
    throw new LiveError(e?.name === 'AbortError' ? 'aborted' : 'network')
  }
  const type = res.headers.get('content-type') || ''
  if (!res.ok || !type.includes('ndjson') || !res.body) {
    if ([404, 405, 501, 503].includes(res.status) || (res.ok && !type.includes('ndjson'))) unavailable = true
    throw new LiveError(res.status === 429 ? 'busy' : 'unavailable')
  }

  const reader = res.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  let text = ''
  let model = ''
  let stop = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      buf += dec.decode(value, { stream: true })
      let nl
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim()
        buf = buf.slice(nl + 1)
        if (!line) continue
        const ev = JSON.parse(line)
        if (ev.t === 'meta') { model = ev.model; onFirst?.(ev) }
        else if (ev.t === 'text') { text += ev.v; onText?.(text) }
        else if (ev.t === 'reset') { text = ''; onReset?.() }
        else if (ev.t === 'done') { model = ev.model || model; stop = ev.stop }
        else if (ev.t === 'error') {
          if (ev.code === 'not-configured') unavailable = true
          throw new LiveError(ev.code, text)
        }
      }
    }
  } catch (e) {
    if (e instanceof LiveError) throw e
    throw new LiveError(e?.name === 'AbortError' ? 'aborted' : 'network', text)
  }
  if (stop === 'refusal' && !splitTag(text).body) throw new LiveError('refusal')
  return { text, model, stop }
}
