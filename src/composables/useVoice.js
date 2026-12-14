// Browser speech: recognition (Chrome, Edge, Safari) and synthesis (all modern browsers).
const SR = window.SpeechRecognition || window.webkitSpeechRecognition
export const canListen = !!SR
export const canSpeak = 'speechSynthesis' in window

let rec = null
export function listen ({ onInterim, onFinal, onError, onEnd }) {
  if (!SR) return onError?.('unsupported')
  stopListening()
  rec = new SR()
  rec.lang = navigator.language?.startsWith('en') ? navigator.language : 'en-IN'
  rec.interimResults = true
  rec.continuous = false
  rec.maxAlternatives = 1
  let final = ''
  rec.onresult = e => {
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i]
      if (r.isFinal) final += r[0].transcript
      else interim += r[0].transcript
    }
    onInterim?.((final + interim).trim())
  }
  rec.onerror = e => onError?.(e.error)
  rec.onend = () => { rec = null; if (final.trim()) onFinal?.(final.trim()); onEnd?.() }
  try { rec.start() } catch { onError?.('busy') }
}
export function stopListening () { try { rec?.stop() } catch {} }

let voice = null
function pickVoice () {
  const voices = speechSynthesis.getVoices()
  if (!voices.length) return null
  const en = voices.filter(v => /^en/i.test(v.lang))
  return (
    en.find(v => /en-IN/i.test(v.lang) && /natural|online|google/i.test(v.name)) ||
    en.find(v => /natural|online/i.test(v.name) && /male|guy|ravi|prabhat|ryan|andrew|brian/i.test(v.name)) ||
    en.find(v => /en-IN/i.test(v.lang)) ||
    en.find(v => /natural|online|google/i.test(v.name)) ||
    en[0] || voices[0]
  )
}
if (canSpeak) {
  voice = pickVoice()
  speechSynthesis.addEventListener?.('voiceschanged', () => { voice = pickVoice() })
}

function utter (text, { onBoundary, onEnd } = {}) {
  const u = new SpeechSynthesisUtterance(text)
  if (voice) u.voice = voice
  u.rate = 1.04
  u.pitch = 1
  u.onboundary = e => onBoundary?.(e.charIndex + (e.charLength || 0))
  u.onend = () => onEnd?.()
  u.onerror = () => onEnd?.()
  speechSynthesis.speak(u)
}

export function speak (text, opts = {}) {
  if (!canSpeak) { opts.onEnd?.(); return }
  speechSynthesis.cancel()
  utter(text, opts)
}

// Speaks a streamed answer sentence by sentence, starting before the answer is finished.
export function createSpeaker ({ onBoundary, onStart, onDone }) {
  let spoken = 0, pending = 0, ended = false, started = false, gen = 0
  const settle = () => { if (ended && pending === 0) onDone?.() }
  function say (text) {
    const t = text.trim()
    if (!t || !canSpeak) return
    if (!started) { started = true; onStart?.() }
    const g = gen
    pending++
    utter(t, { onBoundary, onEnd: () => { if (g !== gen) return; pending--; settle() } })
  }
  return {
    // body: the whole answer so far; speak every complete sentence not yet spoken
    feed (body) {
      let m
      while ((m = body.slice(spoken).match(/^[\s\S]*?[.!?…](?=\s)/))) {
        spoken += m[0].length
        say(m[0])
      }
    },
    end (body) {
      const rest = body.slice(spoken)
      spoken = body.length
      ended = true
      say(rest)
      settle()
    },
    reset () { gen++; pending = 0; spoken = 0; ended = false; stopSpeaking() },
    stop () { gen++; pending = 0; ended = true; stopSpeaking() }
  }
}
export function stopSpeaking () { if (canSpeak) speechSynthesis.cancel() }
