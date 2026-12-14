<script setup>
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ask } from '../composables/useAsk.js'
import { canListen, canSpeak, listen, stopListening, speak, stopSpeaking, createSpeaker } from '../composables/useVoice.js'
import { askLive, splitTag, LiveError } from '../composables/useLiveAsk.js'
import { isEggPhrase } from '../composables/useEgg.js'
import { openEgg } from '../composables/openEgg.js'
import { starters } from '../data/ask.js'
import { usePlayer } from '../composables/usePlayer.js'
import { synth } from '../composables/useSynth.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'
import OrgLogo from './OrgLogo.vue'
import { orgFor } from '../data/portfolio.js'

const { playTrack, trackById, isCurrent, state: player } = usePlayer()

const s = reactive({
  phase: 'idle',          // idle · listening · thinking · speaking
  interim: '',
  note: '',
  voiceOn: canSpeak,
  messages: []
})
const draft = ref('')
const orb = ref(null)
let pulse = 0
let streamTimer = 0
let controller = null
let speaker = null

const statusText = () => ({
  idle: canListen ? 'Tap the mic and ask me anything about my work' : 'Type a question below',
  listening: 'Listening…',
  thinking: 'Searching my portfolio…',
  speaking: 'Answering'
})[s.phase]

function scrollDown () {
  nextTick(() => {
    const main = document.querySelector('[data-scroll-main]')
    main?.scrollTo({ top: main.scrollHeight, behavior: 'smooth' })
  })
}

function finish () {
  s.phase = 'idle'
  synth.duck(false)
}

// the conversation so far, for the live model (offline answers are included as plain text)
function history () {
  return s.messages.slice(-8).map(m => ({ role: m.role === 'you' ? 'user' : 'assistant', text: m.text }))
}

async function submit (text) {
  const question = (text ?? draft.value).trim()
  if (!question || s.phase === 'thinking') return
  draft.value = ''
  if (isEggPhrase(question)) { openEgg(); return }
  s.interim = ''
  s.note = ''
  halt()
  const past = history()
  s.messages.push({ role: 'you', text: question })
  s.phase = 'thinking'
  scrollDown()

  const local = ask(question)
  const t0 = performance.now()
  const msg = reactive({ role: 'ai', text: '', shown: 0, streaming: true, live: true, model: '', tracks: [], follow: [], action: null, ms: 0, source: 'live' })
  let shown = false
  const show = () => {
    if (shown) return
    shown = true
    msg.ms = Math.round(performance.now() - t0)
    s.messages.push(msg)
    s.phase = 'speaking'
  }
  speaker = s.voiceOn ? createSpeaker({
    onBoundary: () => { pulse = 1 },
    onStart: () => { if (player.playing) synth.duck(true) },
    onDone: () => { if (s.phase === 'speaking' && !msg.streaming) finish() }
  }) : null
  controller = new AbortController()

  try {
    const out = await askLive({
      question, history: past, signal: controller.signal,
      onFirst: ev => { show(); msg.model = ev.model },
      onText: full => {
        show()
        msg.text = splitTag(full).body
        msg.shown = msg.text.length
        speaker?.feed(msg.text)
        pulse = Math.max(pulse, 0.5)
        scrollDown()
      },
      onReset: () => { msg.text = ''; msg.shown = 0; speaker?.reset() }
    })
    show()
    const { body, ids } = splitTag(out.text)
    Object.assign(msg, {
      text: body, shown: body.length, streaming: false, model: out.model || msg.model,
      tracks: ids ?? (local && local.source !== 'unknown' ? local.tracks : []),
      follow: local?.follow || [],
      action: local?.action || null
    })
    scrollDown()
    if (speaker) speaker.end(body)
    else finish()
  } catch (e) {
    if (e instanceof LiveError && e.code === 'aborted') return
    const partial = e instanceof LiveError ? splitTag(e.partial).body : ''
    if (shown && partial) {
      // the stream broke mid-answer: keep what arrived
      Object.assign(msg, { text: partial + ' …', shown: partial.length + 2, streaming: false, follow: local?.follow || [] })
      speaker?.stop()
      finish()
      return
    }
    if (shown) s.messages.splice(s.messages.indexOf(msg), 1)
    speaker?.stop()
    if (e?.code === 'busy') s.note = 'Lots of questions right now, so this answer comes from my offline notes.'
    answerLocally(local, t0)
  }
}

// offline: the local engine, typed out like a stream
function answerLocally (res, t0) {
  if (!res) { finish(); return }
  const msg = reactive({ role: 'ai', ...res, shown: 0, streaming: false, live: false, ms: Math.round(performance.now() - t0) })
  s.messages.push(msg)
  s.phase = 'speaking'
  scrollDown()
  streamTimer = setInterval(() => {
    msg.shown = Math.min(msg.text.length, msg.shown + 3)
    if (msg.shown >= msg.text.length) {
      clearInterval(streamTimer)
      scrollDown()
      if (!s.voiceOn) finish()
    }
  }, 22)
  if (s.voiceOn) {
    if (player.playing) synth.duck(true)
    speak(msg.text, {
      onBoundary: () => { pulse = 1 },
      onEnd: () => { if (s.phase === 'speaking') finish() }
    })
  }
}

// cut everything in flight, keeping whatever text already arrived
function halt () {
  controller?.abort()
  controller = null
  speaker?.stop()
  speaker = null
  stopSpeaking()
  clearInterval(streamTimer)
  s.messages.forEach(m => {
    if (m.role !== 'ai') return
    m.shown = m.text.length
    if (m.streaming) { m.streaming = false; m.follow = m.follow || [] }
  })
}

function stop () {
  halt()
  finish()
}

function mic () {
  if (!canListen) { s.note = 'Voice input works in Chrome, Edge and Safari. You can type instead.'; return }
  if (s.phase === 'listening') { stopListening(); return }
  stop()
  s.note = ''
  s.phase = 'listening'
  listen({
    onInterim: t => { s.interim = t },
    onFinal: t => submit(t),
    onError: e => {
      s.note = e === 'not-allowed' || e === 'service-not-allowed'
        ? 'Microphone access is blocked. Allow it in the address bar, or type instead.'
        : e === 'no-speech' ? 'I didn’t catch that. Try again, or type it.' : 'Voice input stopped. You can type instead.'
    },
    onEnd: () => { if (s.phase === 'listening') { s.phase = 'idle'; s.interim = '' } }
  })
}

function toggleVoice () {
  s.voiceOn = !s.voiceOn
  if (s.voiceOn) return
  speaker?.stop()
  speaker = null
  stopSpeaking()
  synth.duck(false)
  // nothing left to wait for once the text is complete
  if (s.phase === 'speaking' && !s.messages.some(m => m.streaming || (m.role === 'ai' && m.shown < m.text.length))) finish()
}

/* ---------- the orb ---------- */
let raf = 0
function drawOrb (t) {
  const c = orb.value
  if (!c) return
  const dpr = Math.min(2, devicePixelRatio || 1)
  const size = c.clientWidth
  if (c.width !== size * dpr) { c.width = size * dpr; c.height = size * dpr }
  const g = c.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, size, size)
  const cx = size / 2, cy = size / 2
  const energy = { idle: 0.035, listening: 0.11, thinking: 0.06, speaking: 0.07 + pulse * 0.1 }[s.phase]
  pulse *= 0.9
  const speed = s.phase === 'thinking' ? 2.4 : 1

  // halo rings while listening
  if (s.phase === 'listening') {
    for (let k = 0; k < 3; k++) {
      const p = ((t / 1400) + k / 3) % 1
      g.beginPath()
      g.arc(cx, cy, size * (0.3 + p * 0.2), 0, Math.PI * 2)
      g.strokeStyle = `rgba(255, 106, 61, ${0.35 * (1 - p)})`
      g.lineWidth = 2
      g.stroke()
    }
  }
  const R = size * 0.3
  g.beginPath()
  const N = 96
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2
    const n = Math.sin(a * 3 + t / 600 * speed) * 0.5 + Math.sin(a * 5 - t / 450 * speed) * 0.3 + Math.sin(a * 7 + t / 900) * 0.2
    const r = R * (1 + n * energy)
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r
    i ? g.lineTo(x, y) : g.moveTo(x, y)
  }
  const grad = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.25)
  grad.addColorStop(0, '#ffd2bf')
  grad.addColorStop(0.35, '#ff8a63')
  grad.addColorStop(0.75, '#ff6a3d')
  grad.addColorStop(1, '#9c2c10')
  g.fillStyle = grad
  g.shadowColor = 'rgba(255, 106, 61, .55)'
  g.shadowBlur = 50
  g.fill()
  g.shadowBlur = 0
  raf = requestAnimationFrame(drawOrb)
}
onMounted(() => { raf = requestAnimationFrame(drawOrb) })
onBeforeUnmount(() => { cancelAnimationFrame(raf); stop(); stopListening() })
</script>

<template>
  <div class="ask">
    <header class="top">
      <div>
        <h1 class="rise">Ask the Artist</h1>
        <p class="disclose rise" style="--d:60ms">
          <Icon name="spark" :size="15" /> An AI version of Ansh. It answers only from this portfolio and says so when it doesn’t know.
        </p>
      </div>
      <button v-if="canSpeak" class="btn btn-outline voice-toggle" type="button" :aria-pressed="s.voiceOn" @click="toggleVoice">
        <Icon :name="s.voiceOn ? 'volume' : 'mute'" :size="17" /> {{ s.voiceOn ? 'Voice replies on' : 'Voice replies off' }}
      </button>
    </header>

    <section class="stage" :class="s.phase">
      <canvas ref="orb" class="orb" aria-hidden="true" />
      <p class="status" aria-live="polite">{{ statusText() }}</p>
      <p class="interim" :class="{ show: s.interim }">{{ s.interim || '…' }}</p>
      <div v-if="!s.messages.length" class="starters">
        <button v-for="q in starters" :key="q" class="chip starter" type="button" @click="submit(q)">{{ q }}</button>
      </div>
    </section>

    <section v-if="s.messages.length" class="transcript" aria-label="Conversation" aria-live="polite">
      <div v-for="(m, i) in s.messages" :key="i" class="msg" :class="m.role">
        <template v-if="m.role === 'you'">
          <p class="bubble">{{ m.text }}</p>
        </template>
        <template v-else>
          <span class="ai-dot" aria-hidden="true" />
          <div class="ai-body">
            <p class="ai-text">{{ m.text.slice(0, m.shown) }}<span v-if="m.streaming || m.shown < m.text.length" class="caret" /></p>
            <div v-if="!m.streaming && m.shown >= m.text.length" class="extras">
              <div v-if="m.tracks?.length" class="cards">
                <button v-for="id in m.tracks" :key="id" type="button" class="tcard" :class="{ on: isCurrent(id) && player.playing }" @click="playTrack(id)">
                  <CoverArt class="tcover" :seed="id" :hue="trackById(id).album.hue" />
                  <span class="tmeta">
                    <strong>{{ trackById(id).title }}</strong>
                    <span class="tby">
                      <OrgLogo v-if="orgFor(trackById(id).artist)" :org="orgFor(trackById(id).artist)" :height="12" />
                      <template v-if="orgFor(trackById(id).artist)?.name !== trackById(id).artist">{{ trackById(id).artist }}</template>
                      · <b class="mono">{{ trackById(id).metric }}</b>
                    </span>
                  </span>
                  <Icon :name="isCurrent(id) && player.playing ? 'pause' : 'play'" :size="16" class="tplay" />
                </button>
              </div>
              <a v-if="m.action" class="btn btn-accent act" :href="m.action.href"><Icon :name="m.action.icon || 'mail'" :size="16" /> {{ m.action.label }}</a>
              <p class="meta mono">
                <span v-if="m.live" class="live-dot" />first word in {{ m.ms }} ms ·
                {{ m.live ? `live · ${m.model || 'Claude'}` : m.source === 'unknown' ? 'not on record' : 'offline · from the portfolio' }}
              </p>
              <div v-if="i === s.messages.length - 1 && m.follow?.length" class="follow">
                <button v-for="q in m.follow" :key="q" class="chip" type="button" @click="submit(q)">{{ q }}</button>
              </div>
            </div>
          </div>
        </template>
      </div>
      <div v-if="s.phase === 'thinking'" class="msg ai"><span class="ai-dot" /><div class="dots"><i /><i /><i /></div></div>
    </section>

    <form class="composer" @submit.prevent="submit()">
      <p v-if="s.note" class="note" role="status">{{ s.note }}</p>
      <div class="bar">
        <label class="visually-hidden" for="ask-input">Ask a question</label>
        <input id="ask-input" v-model="draft" type="text" autocomplete="off" placeholder="Ask about my work, skills, projects…" />
        <button v-if="s.phase === 'speaking' || s.phase === 'thinking'" class="round ghost" type="button" aria-label="Stop answer" @click="stop"><Icon name="stop" :size="18" /></button>
        <button v-else class="round ghost" type="submit" aria-label="Send" :disabled="!draft.trim()"><Icon name="send" :size="18" /></button>
        <button class="round mic" :class="{ live: s.phase === 'listening' }" type="button"
          :aria-label="s.phase === 'listening' ? 'Stop listening' : 'Ask with your voice'" @click="mic">
          <Icon name="mic" :size="22" />
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.ask { min-height: 100%; display: flex; flex-direction: column; }
.top {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  padding: clamp(24px, 3vw, 40px) clamp(20px, 3vw, 40px) 0;
}
h1 { font-size: clamp(34px, 4.4vw, 60px); font-weight: 800; letter-spacing: -0.045em; line-height: 1; }
.disclose { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 14px; margin-top: 10px; }
.disclose :deep(svg) { color: var(--accent); flex: none; }
.voice-toggle { height: 38px; font-size: 13px; }
.voice-toggle[aria-pressed="false"] { color: var(--muted); }

.stage { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 8px 20px 12px; }
.orb { width: min(280px, 62vw); aspect-ratio: 1; }
.status { font-weight: 600; font-size: 15px; margin-top: -6px; }
.interim {
  min-height: 1.6em; max-width: 46ch; margin-top: 6px; font-size: 20px; font-weight: 600; letter-spacing: -0.01em;
  color: var(--text); opacity: 0; transition: opacity .2s;
}
.interim.show { opacity: 1; }
.starters { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; max-width: 620px; margin-top: 10px; }
.starter { height: 36px; padding: 0 14px; font-size: 13.5px; cursor: pointer; }

.transcript { flex: 1; display: flex; flex-direction: column; gap: 18px; padding: 12px clamp(20px, 3vw, 40px) 24px; max-width: 860px; width: 100%; margin: 0 auto; }
.msg { display: flex; gap: 12px; animation: rise .4s var(--ease) both; }
.msg.you { justify-content: flex-end; }
.bubble {
  background: var(--panel-3); padding: 10px 16px; border-radius: 18px 18px 4px 18px; max-width: 75%;
  font-size: 15px; font-weight: 500;
}
.ai-dot {
  width: 28px; height: 28px; border-radius: 50%; flex: none; margin-top: 2px;
  background: radial-gradient(circle at 35% 30%, #ffd2bf, #ff6a3d 55%, #9c2c10);
  box-shadow: 0 0 18px rgba(255, 106, 61, .45);
}
.ai-body { min-width: 0; flex: 1; }
.ai-text { font-size: 16.5px; line-height: 1.6; color: #ececef; }
.caret { display: inline-block; width: 8px; height: 1.05em; margin-left: 2px; vertical-align: -2px; background: var(--accent); border-radius: 2px; animation: blink .9s steps(2) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.extras { animation: rise .4s var(--ease) both; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; margin-top: 14px; }
.tcard {
  display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: 12px; text-align: left;
  background: var(--panel-2); border: 1px solid var(--line); transition: border-color .2s, background-color .2s, transform .2s var(--ease);
}
.tcard:hover { border-color: rgba(255, 106, 61, .45); background: var(--panel-3); transform: translateY(-2px); }
.tcard.on { border-color: var(--accent); }
.tcover { width: 44px; border-radius: 6px; flex: none; }
.tmeta { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.tmeta strong { font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tmeta span { color: var(--muted); font-size: 12.5px; }
.tmeta b { color: var(--accent); font-weight: 500; }
.tby { display: flex; align-items: center; gap: 6px; white-space: nowrap; }
.tplay { color: var(--muted); flex: none; margin-right: 4px; }
.tcard:hover .tplay { color: var(--text); }
.act { margin-top: 14px; height: 40px; font-size: 13.5px; }
.meta { display: flex; align-items: center; gap: 6px; color: var(--faint); font-size: 11.5px; margin-top: 12px; }
.live-dot { width: 6px; height: 6px; border-radius: 50%; background: #3ddc84; box-shadow: 0 0 8px #3ddc84; }
.follow { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.follow .chip { cursor: pointer; height: 32px; }
.dots { display: flex; gap: 5px; align-items: center; height: 28px; }
.dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--muted); animation: dot 1s ease-in-out infinite; }
.dots i:nth-child(2) { animation-delay: .15s; }
.dots i:nth-child(3) { animation-delay: .3s; }
@keyframes dot { 0%, 100% { opacity: .3; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-4px); } }

.composer {
  position: sticky; bottom: 0; margin-top: auto; padding: 14px clamp(16px, 3vw, 40px) 18px;
  background: linear-gradient(180deg, rgba(17, 17, 20, 0), var(--panel) 30%);
}
.note { text-align: center; color: var(--accent-hi); font-size: 13px; margin-bottom: 8px; }
.bar {
  display: flex; align-items: center; gap: 8px; max-width: 760px; margin: 0 auto;
  background: var(--panel-2); border: 1px solid var(--line-2); border-radius: 999px; padding: 6px 6px 6px 20px;
  transition: border-color .2s;
}
.bar:focus-within { border-color: rgba(255, 106, 61, .55); }
.bar input { flex: 1; min-width: 0; background: none; border: 0; outline: none; font-size: 15.5px; height: 44px; }
.bar input::placeholder { color: var(--faint); }
.round { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; flex: none; transition: transform .15s, background-color .2s, color .2s; }
.round:active { transform: scale(.92); }
.ghost { color: var(--muted); }
.ghost:hover:not(:disabled) { color: var(--text); background: var(--panel-3); }
.ghost:disabled { opacity: .35; cursor: default; }
.mic { width: 52px; height: 52px; background: var(--accent); color: var(--accent-ink); box-shadow: 0 6px 24px -6px rgba(255, 106, 61, .7); }
.mic:hover { background: var(--accent-hi); }
.mic.live { animation: ring 1.2s ease-out infinite; }
@keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(255, 106, 61, .6); } 100% { box-shadow: 0 0 0 18px rgba(255, 106, 61, 0); } }

@media (max-width: 640px) {
  .bubble { max-width: 88%; }
  .interim { font-size: 17px; }
}
</style>
