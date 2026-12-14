<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { albums } from '../data/portfolio.js'
import { usePlayer } from '../composables/usePlayer.js'
import { synth } from '../composables/useSynth.js'
import { canSpeak, speak } from '../composables/useVoice.js'

// "Feel the latency": the same caller question answered by a typical voice bot and by Ansh's agent.
// The silence after the caller stops talking is the thing being shown, so it is timed for real.
const props = defineProps({
  question: { type: String, default: 'Hi, what are your hours?' },
  reply: { type: String, default: 'We’re open nine to six, Monday to Saturday.' },
  typicalMs: { type: Number, default: 2500 }
})
const emit = defineEmits(['run', 'done'])

const { state: player } = usePlayer()

// the measured numbers come from the voice-agent track
const track = albums.flatMap(a => a.tracks).find(t => t.id === 'voice-agent')
const agentMs = parseInt(track?.metric, 10) || 580
const twilioMs = parseInt(track?.metricLabel?.match(/(\d+)\s*ms over Twilio/i)?.[1], 10) || 620

// Stage splits are illustrative; only the totals above are measured.
const split = (total, parts) => {
  const sum = parts.reduce((s, p) => s + p.w, 0)
  let at = 0
  return parts.map(p => { const ms = Math.round((p.w / sum) * total); const s = { label: p.label, from: at, ms }; at += ms; return s })
}
const lanes = reactive([
  {
    id: 'typical', name: 'Typical voice bot', note: `~${(props.typicalMs / 1000).toFixed(1)} s`, total: props.typicalMs,
    stages: split(props.typicalMs, [
      { label: 'Wait for silence, then transcribe', w: 36 },
      { label: 'Full LLM reply', w: 44 },
      { label: 'Synthesise all audio', w: 20 }
    ]),
    elapsed: 0, status: 'idle'
  },
  {
    id: 'agent', name: 'Ansh’s agent', note: `${agentMs} ms p95`, total: agentMs,
    stages: split(agentMs, [
      { label: 'Deepgram streaming STT', w: 30 },
      { label: 'LLM first token', w: 44 },
      { label: 'TTS first audio', w: 26 }
    ]),
    elapsed: 0, status: 'idle'
  }
])
const scale = Math.max(props.typicalMs, agentMs)

const phase = ref('idle') // idle | running | done
const step = ref('') // what the caller / lane is doing right now, for the live region
let run = 0
let raf = 0
let timeout = 0

const voiced = () => canSpeak && !player.muted
const wait = (ms, id) => new Promise(res => { timeout = setTimeout(() => res(id === run), ms) })
const say = (text, id, fallbackMs) => new Promise(res => {
  if (!voiced()) { wait(fallbackMs, id).then(res); return }
  let settled = false
  const finish = () => { if (settled) return; settled = true; clearTimeout(cap); res(id === run) }
  const cap = setTimeout(finish, 6000) // some browsers never fire onend
  speak(text, { onEnd: finish })
})
const timeLane = (lane, id) => new Promise(res => {
  const t0 = performance.now()
  lane.status = 'waiting'
  const tick = now => {
    if (id !== run) return res(false)
    lane.elapsed = Math.min(lane.total, now - t0)
    if (lane.elapsed >= lane.total) { lane.status = 'answered'; res(true); return }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
})

function stop () {
  run++
  cancelAnimationFrame(raf)
  clearTimeout(timeout)
  if (canSpeak) speechSynthesis.cancel()
  synth.duck(false)
}

async function start () {
  stop()
  const id = run
  for (const l of lanes) { l.elapsed = 0; l.status = 'idle' }
  phase.value = 'running'
  emit('run')
  synth.duck(true)
  for (const lane of lanes) {
    lane.status = 'asking'
    step.value = `Caller: ${props.question}`
    if (!(await say(props.question, id, 900))) return
    step.value = `${lane.name} is thinking…`
    if (!(await timeLane(lane, id))) return
    step.value = `${lane.name} answered after ${Math.round(lane.total)} ms: ${props.reply}`
    if (!(await say(props.reply, id, 1100))) return
    if (!(await wait(350, id))) return
  }
  synth.duck(false)
  phase.value = 'done'
  step.value = `Same answer, ${((props.typicalMs - agentMs) / 1000).toFixed(1)} seconds sooner.`
  emit('done')
}

function halt () {
  stop()
  phase.value = 'idle'
  step.value = 'Stopped.'
}

onBeforeUnmount(stop)

const saved = computed(() => ((props.typicalMs - agentMs) / 1000).toFixed(1))
const pct = ms => (ms / scale) * 100
</script>

<template>
  <section class="lab" aria-labelledby="lab-h">
    <div class="lab-head">
      <div>
        <h2 id="lab-h">Feel the latency</h2>
        <p>The gap between a caller finishing and the agent answering. Press play and listen to both.</p>
      </div>
      <button class="btn btn-accent" type="button" @click="phase === 'running' ? halt() : start()">
        {{ phase === 'running' ? 'Stop' : phase === 'done' ? 'Run again' : `Ask: “${question}”` }}
      </button>
    </div>

    <ol class="lanes">
      <li v-for="l in lanes" :key="l.id" class="lane" :class="[l.id, l.status]">
        <div class="lane-top">
          <strong>{{ l.name }}</strong>
          <span class="note">{{ l.note }}</span>
          <span class="ms mono" aria-hidden="true">{{ Math.round(l.elapsed) }} ms</span>
        </div>
        <div class="bar" role="img" :aria-label="`${l.name}: ${l.total} ms before the first word`">
          <span v-for="s in l.stages" :key="s.label" class="stage"
            :class="{ reached: l.elapsed > s.from }"
            :style="{ left: pct(s.from) + '%', width: pct(s.ms) + '%' }">
            <span class="fill" :style="{ transform: `scaleX(${Math.min(1, Math.max(0, (l.elapsed - s.from) / s.ms))})` }" />
          </span>
        </div>
        <ul class="stage-labels">
          <li v-for="s in l.stages" :key="s.label" :class="{ reached: l.elapsed > s.from }">{{ s.label }} <span class="mono">{{ s.ms }} ms</span></li>
        </ul>
        <p class="said" :class="{ show: l.status === 'answered' }">“{{ reply }}”</p>
      </li>
    </ol>

    <p class="foot">
      <template v-if="phase === 'done'">Same answer, <strong>{{ saved }} s sooner</strong>. </template>
      Measured in production: {{ agentMs }} ms p95 over WebRTC, {{ twilioMs }} ms over Twilio. The stage splits and the typical-bot lane are illustrative.
      <template v-if="!canSpeak"> Your browser can’t speak, so the answers are shown as text.</template>
    </p>
    <p class="sr-only" aria-live="polite">{{ step }}</p>
  </section>
</template>

<style scoped>
.lab { background: var(--panel-2); border-radius: 16px; padding: 20px 22px; }
.lab-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.lab-head h2 { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
.lab-head p { color: var(--muted); font-size: 14px; margin-top: 4px; max-width: 52ch; }
.lab-head .btn { flex: none; }

.lanes { list-style: none; margin: 18px 0 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.lane { background: var(--panel-3); border-radius: 12px; padding: 14px; transition: box-shadow .25s; }
.lane.answered.agent { box-shadow: inset 0 0 0 1px rgba(255, 106, 61, .45); }
.lane-top { display: flex; align-items: baseline; flex-wrap: wrap; column-gap: 8px; }
.lane-top strong { font-size: 15px; white-space: nowrap; }
.note { color: var(--muted); font-size: 12.5px; white-space: nowrap; }
.ms { margin-left: auto; font-size: 20px; letter-spacing: -0.02em; color: var(--muted); white-space: nowrap; }
.waiting .ms, .answered .ms { color: var(--text); }
.agent.answered .ms { color: var(--accent-hi); }

.bar { position: relative; height: 12px; margin-top: 12px; border-radius: 6px; background: rgba(255, 255, 255, .06); overflow: hidden; }
.stage { position: absolute; top: 0; bottom: 0; padding-right: 2px; }
.fill { display: block; height: 100%; transform-origin: left center; background: hsl(240 6% 62%); }
.agent .fill { background: var(--accent); }
.stage:nth-child(2) .fill { filter: brightness(1.18); }
.stage:nth-child(3) .fill { filter: brightness(1.36); }

.stage-labels { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 2px; font-size: 12.5px; color: var(--muted); }
.stage-labels li { transition: color .2s; }
.stage-labels li.reached { color: var(--text); }
.stage-labels .mono { color: var(--muted); font-size: 11.5px; margin-left: 4px; }

.said { margin-top: 10px; font-size: 14px; min-height: 1.5em; opacity: 0; transform: translateY(4px); transition: opacity .3s, transform .3s var(--ease); }
.said.show { opacity: 1; transform: none; }

.foot { color: var(--muted); font-size: 12.5px; margin-top: 14px; }
.foot strong { color: var(--text); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

@media (max-width: 760px) { .lanes { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .said { transform: none; transition: opacity .2s; } }
</style>
