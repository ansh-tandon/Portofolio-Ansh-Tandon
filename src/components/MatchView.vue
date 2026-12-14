<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { profile, orgFor } from '../data/portfolio.js'
import { usePlayer } from '../composables/usePlayer.js'
import { matchLive, matchOffline, MatchError, MIN_JD } from '../composables/useMatch.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'
import OrgLogo from './OrgLogo.vue'

const { state: player, playTrack, playPlaylist, trackById, isCurrent, toggle } = usePlayer()

const SAMPLE = `AI Engineer, LLM Applications

We're hiring an engineer to build and ship LLM-powered features for our customer-facing products.

What you'll do
- Design agentic workflows and tool-calling pipelines that run reliably in production
- Build retrieval (RAG) over large internal document sets and measure answer quality
- Own latency and cost for model calls: caching, routing between providers, fallbacks
- Add real-time voice to our support experience
- Write Python services (FastAPI or Django) and deploy them on AWS

What we're looking for
- 3+ years of software engineering experience
- Hands-on experience with LangChain or LangGraph, vector databases and evaluation (RAGAS or similar)
- Strong Python; comfortable with Docker, CI/CD and observability
- Experience fine-tuning open models is a plus
- Kubernetes experience is a plus`

const KEY = 'match:last'
const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null')
const jd = ref(saved?.jd || '')
const s = reactive({ phase: saved?.result ? 'done' : 'idle', result: saved?.result || null, error: '', elapsed: 0, step: 0 })
let controller = null
let timer = 0

const steps = ['Reading the posting…', 'Pulling out the requirements…', 'Checking each one against my record…', 'Being honest about the gaps…', 'Building your setlist…']
const ready = computed(() => jd.value.trim().length >= MIN_JD)

async function run () {
  if (!ready.value || s.phase === 'working') return
  s.phase = 'working'
  s.error = ''
  s.elapsed = 0
  s.step = 0
  const t0 = performance.now()
  timer = setInterval(() => {
    s.elapsed = (performance.now() - t0) / 1000
    s.step = Math.min(steps.length - 1, Math.floor(s.elapsed / 3.2))
  }, 200)
  controller = new AbortController()
  try {
    s.result = await matchLive(jd.value.trim(), controller.signal)
  } catch (e) {
    if (e instanceof MatchError && e.code === 'aborted') return
    if (e?.code === 'busy') s.error = 'The live matcher is busy, so this is the quick offline check.'
    else if (e?.code === 'too-short') s.error = 'That posting looks too short to read. Paste the full description.'
    s.result = matchOffline(jd.value.trim())
  } finally {
    clearInterval(timer)
  }
  s.phase = 'done'
  sessionStorage.setItem(KEY, JSON.stringify({ jd: jd.value, result: s.result }))
  document.querySelector('[data-scroll-main]')?.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancel () {
  controller?.abort()
  clearInterval(timer)
  s.phase = 'idle'
}

function reset () {
  s.phase = 'idle'
  s.result = null
  s.error = ''
  sessionStorage.removeItem(KEY)
}

function sample () { jd.value = SAMPLE }

const r = computed(() => s.result)
const counts = computed(() => {
  const c = { strong: 0, partial: 0, not_on_record: 0 }
  r.value?.requirements.forEach(q => { c[q.status]++ })
  return c
})
const total = computed(() => r.value?.requirements.length || 0)
const title = computed(() => [r.value?.role, r.value?.company].filter(Boolean).join(' · ') || 'This role')
const ids = computed(() => r.value?.setlist.map(x => x.track) || [])
const setName = computed(() => `Setlist · ${r.value?.role || 'your role'}`)
const playingSet = computed(() => player.playing && player.orderName === setName.value)

function playSet () {
  if (player.orderName === setName.value) toggle()
  else playPlaylist(ids.value, setName.value)
}

const copied = ref(false)
async function copyPitch () {
  try { await navigator.clipboard.writeText(r.value.pitch); copied.value = true; setTimeout(() => (copied.value = false), 1800) } catch {}
}
const mailto = computed(() => {
  const subject = `About the ${r.value?.role || ''} role${r.value?.company ? ' at ' + r.value.company : ''}`.replace(/\s+/g, ' ')
  const body = `Hi Ansh,\n\nI ran our ${r.value?.role || ''} posting through your job matcher and would like to talk.\n\n`
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
})

const statusLabel = { strong: 'On record', partial: 'Partly', not_on_record: 'Not on record' }

watch(jd, () => { if (s.error && s.phase !== 'done') s.error = '' })
onBeforeUnmount(() => { controller?.abort(); clearInterval(timer) })
</script>

<template>
  <div class="match">
    <!-- input -->
    <template v-if="s.phase !== 'done'">
      <section class="head">
        <h1 class="rise">Match a job</h1>
        <p class="lede rise" style="--d:60ms">
          Paste a job description. I’ll check every requirement against my record, say plainly what isn’t on it,
          and build you a setlist of my most relevant work.
        </p>
      </section>

      <form class="input rise" style="--d:120ms" @submit.prevent="run">
        <label class="visually-hidden" for="jd">Job description</label>
        <textarea id="jd" v-model="jd" :disabled="s.phase === 'working'" rows="12" spellcheck="false"
          placeholder="Paste the full job description here: title, responsibilities, requirements…" />
        <div class="input-bar">
          <span class="count mono" :class="{ low: jd.trim() && !ready }">
            {{ jd.trim().length.toLocaleString() }} characters{{ jd.trim() && !ready ? ` · ${MIN_JD} needed` : '' }}
          </span>
          <div class="input-actions">
            <button v-if="!jd" type="button" class="btn btn-ghost" @click="sample">Try a sample posting</button>
            <button v-else-if="s.phase !== 'working'" type="button" class="btn btn-ghost" @click="jd = ''">Clear</button>
            <button v-if="s.phase === 'working'" type="button" class="btn btn-outline" @click="cancel"><Icon name="stop" :size="16" /> Cancel</button>
            <button v-else type="submit" class="btn btn-accent" :disabled="!ready"><Icon name="spark" :size="16" /> Build my setlist</button>
          </div>
        </div>
        <p v-if="s.error" class="err" role="status">{{ s.error }}</p>
      </form>

      <section v-if="s.phase === 'working'" class="working" aria-live="polite">
        <div class="eq" aria-hidden="true"><i v-for="n in 5" :key="n" :style="{ '--n': n }" /></div>
        <p class="step">{{ steps[s.step] }}</p>
        <p class="elapsed mono">{{ s.elapsed.toFixed(1) }} s</p>
      </section>

      <ul v-else class="how rise" style="--d:180ms">
        <li><strong>Every requirement, checked</strong><span>Each one is marked on record, partly, or not on record, with the evidence.</span></li>
        <li><strong>No inflated fit</strong><span>If something isn’t on my record, it says so instead of stretching.</span></li>
        <li><strong>A setlist to play</strong><span>My most relevant work for this role, in order, plus a note you can forward.</span></li>
      </ul>
    </template>

    <!-- result -->
    <template v-else-if="r">
      <section class="res-head">
        <div class="res-cover rise"><CoverArt :seed="'match-' + title" :hue="18" :title="r.role || 'Setlist'" subtitle="matched to my record" /></div>
        <div class="res-text">
          <p class="kind rise" style="--d:40ms">Setlist for</p>
          <h1 class="res-title rise" style="--d:80ms">{{ title }}</h1>
          <p class="summary rise" style="--d:120ms">{{ r.summary }}</p>

          <div v-if="total" class="meter rise" style="--d:160ms" :aria-label="`${counts.strong} on record, ${counts.partial} partly, ${counts.not_on_record} not on record, of ${total} requirements`">
            <div class="bar">
              <span class="seg strong" :style="{ flexGrow: counts.strong }" />
              <span class="seg partial" :style="{ flexGrow: counts.partial }" />
              <span class="seg gap" :style="{ flexGrow: counts.not_on_record }" />
            </div>
            <p class="legend">
              <span><i class="k strong" />{{ counts.strong }} on record</span>
              <span><i class="k partial" />{{ counts.partial }} partly</span>
              <span v-if="r.live || counts.not_on_record"><i class="k gap" />{{ counts.not_on_record }} not on record</span>
              <span class="of">of {{ total }} {{ r.live ? 'requirements' : 'named skills' }}</span>
            </p>
          </div>

          <div class="res-actions rise" style="--d:200ms">
            <button v-if="ids.length" class="play-fab" type="button" :aria-label="playingSet ? 'Pause setlist' : 'Play setlist'" @click="playSet">
              <Icon :name="playingSet ? 'pause' : 'play'" :size="24" />
            </button>
            <a class="btn btn-accent" :href="mailto"><Icon name="mail" :size="16" /> Talk about this role</a>
            <button class="btn btn-outline" type="button" @click="reset"><Icon name="spark" :size="16" /> Match another</button>
          </div>
          <p v-if="s.error" class="err">{{ s.error }}</p>
        </div>
      </section>

      <div class="res-body">
        <section v-if="r.setlist.length" class="block">
          <h2>The setlist</h2>
          <ol class="setlist">
            <li v-for="(x, i) in r.setlist" :key="x.track">
              <button type="button" class="srow" :class="{ on: isCurrent(x.track) && player.playing }" @click="playTrack(x.track, ids, setName)">
                <span class="n mono">{{ i + 1 }}</span>
                <CoverArt class="scover" :seed="x.track" :hue="trackById(x.track).album.hue" />
                <span class="smeta">
                  <span class="stitle">
                    <strong>{{ trackById(x.track).title }}</strong>
                    <OrgLogo v-if="orgFor(trackById(x.track).artist)" :org="orgFor(trackById(x.track).artist)" :height="13" class="slogo" />
                  </span>
                  <span class="why">{{ x.why }}</span>
                </span>
                <span class="metric mono">{{ trackById(x.track).metric }}</span>
              </button>
            </li>
          </ol>
        </section>

        <section v-if="r.requirements.length" class="block">
          <h2>{{ r.live ? 'Requirement by requirement' : 'Skills this posting names' }}</h2>
          <ul class="reqs">
            <li v-for="(q, i) in r.requirements" :key="i" class="req" :class="q.status">
              <span class="pill">{{ statusLabel[q.status] }}</span>
              <div class="req-text">
                <strong>{{ q.requirement }}</strong>
                <p>{{ q.evidence }}</p>
                <div v-if="q.tracks.length" class="req-tracks">
                  <button v-for="id in q.tracks" :key="id" type="button" class="chip tchip" @click="playTrack(id, ids.length ? ids : null, setName)">
                    <Icon name="play" :size="12" /> {{ trackById(id).title }}
                  </button>
                </div>
              </div>
            </li>
          </ul>
        </section>

        <section class="block pitch">
          <div class="pitch-head">
            <h2>A note you can forward</h2>
            <button class="btn btn-outline small" type="button" @click="copyPitch">
              <Icon :name="copied ? 'check' : 'copy'" :size="15" /> {{ copied ? 'Copied' : 'Copy' }}
            </button>
          </div>
          <blockquote>{{ r.pitch }}</blockquote>
        </section>

        <p class="meta mono">
          <span v-if="r.live" class="live-dot" />
          {{ r.live ? `live · ${r.model} · read in ${(r.ms / 1000).toFixed(1)} s` : 'offline check · named skills only' }}
          · answers only from my record
        </p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.match { padding-bottom: 48px; }
.head { padding: clamp(28px, 3.6vw, 48px) clamp(20px, 3vw, 40px) 18px; }
h1 { font-size: clamp(36px, 4.8vw, 64px); font-weight: 800; letter-spacing: -0.045em; line-height: 1; }
.lede { color: var(--muted); font-size: 16px; max-width: 60ch; margin-top: 12px; }

.input { margin: 0 clamp(20px, 3vw, 40px); background: var(--panel-2); border: 1px solid var(--line-2); border-radius: 16px; overflow: hidden; transition: border-color .2s; }
.input:focus-within { border-color: rgba(255, 106, 61, .5); }
textarea {
  display: block; width: 100%; resize: vertical; min-height: 220px; max-height: 60vh; padding: 18px 20px;
  background: none; border: 0; outline: none; font-size: 15px; line-height: 1.6;
}
textarea::placeholder { color: var(--faint); }
.input-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 10px 12px 10px 20px; background: var(--panel-3); }
.count { color: var(--faint); font-size: 12px; }
.count.low { color: var(--accent-hi); }
.input-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.input-actions .btn { height: 40px; font-size: 13.5px; }
.btn:disabled { opacity: .4; cursor: default; transform: none; }
.err { color: var(--accent-hi); font-size: 13.5px; padding: 10px 20px 14px; }

.how { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 18px clamp(20px, 3vw, 40px) 0; }
.how li { background: var(--panel-2); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 4px; }
.how strong { font-size: 14.5px; }
.how span { color: var(--muted); font-size: 13.5px; }

.working { display: flex; flex-direction: column; align-items: center; padding: 40px 20px; text-align: center; }
.eq { display: flex; align-items: flex-end; gap: 6px; height: 56px; }
.eq i { width: 10px; border-radius: 3px; background: var(--accent); height: 100%; transform-origin: bottom; animation: eq 1s ease-in-out infinite; animation-delay: calc(var(--n) * -0.17s); }
@keyframes eq { 0%, 100% { transform: scaleY(.25); } 50% { transform: scaleY(1); } }
.step { font-size: 18px; font-weight: 700; margin-top: 18px; letter-spacing: -0.01em; }
.elapsed { color: var(--faint); font-size: 12px; margin-top: 4px; }

.res-head {
  display: grid; grid-template-columns: clamp(160px, 18vw, 220px) minmax(0, 1fr); gap: clamp(20px, 3vw, 36px); align-items: end;
  padding: clamp(28px, 3.6vw, 48px) clamp(20px, 3vw, 40px) 28px;
  background: linear-gradient(180deg, hsl(var(--hue) 85% 55% / .14), transparent);
}
.res-cover { border-radius: 10px; overflow: hidden; box-shadow: 0 20px 50px -20px rgba(0, 0, 0, .8); }
.kind { font-size: 13px; font-weight: 600; color: var(--muted); }
.res-title { font-size: clamp(30px, 3.8vw, 52px); margin: 6px 0 10px; line-height: 1.04; }
.summary { color: #d4d4d8; font-size: 15.5px; max-width: 64ch; }
.meter { margin-top: 18px; max-width: 560px; }
.bar { display: flex; gap: 3px; height: 10px; border-radius: 6px; overflow: hidden; background: var(--panel-3); }
.seg { flex-basis: 0; transition: flex-grow .8s var(--ease); }
.seg.strong, .k.strong { background: #3ddc84; }
.seg.partial, .k.partial { background: #f5b942; }
.seg.gap, .k.gap { background: #5b5b66; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 8px; font-size: 13px; }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.legend .of { color: var(--muted); }
.k { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
.res-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 20px; }
.res-actions .btn { height: 42px; font-size: 13.5px; }

.res-body { padding: 8px clamp(20px, 3vw, 40px) 0; }
.block + .block { margin-top: 36px; }
.block h2 { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 12px; }

.setlist { display: flex; flex-direction: column; gap: 2px; }
.srow {
  width: 100%; display: grid; grid-template-columns: 28px 48px minmax(0, 1fr) auto; align-items: center; gap: 14px;
  padding: 8px 12px; border-radius: 10px; text-align: left; transition: background-color .2s;
}
.srow:hover { background: var(--panel-2); }
.srow.on strong { color: var(--accent); }
.n { color: var(--muted); text-align: right; font-size: 14px; }
.scover { width: 48px; border-radius: 6px; }
.smeta { display: flex; flex-direction: column; min-width: 0; }
.smeta strong { font-size: 15px; }
.stitle { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.slogo { color: var(--muted); }
.why { color: var(--muted); font-size: 13.5px; }
.metric { color: var(--accent); font-size: 13.5px; white-space: nowrap; }

.reqs { display: flex; flex-direction: column; gap: 8px; }
.req { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 16px; align-items: start; background: var(--panel-2); border-radius: 12px; padding: 14px 16px; }
.pill { justify-self: start; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 999px; white-space: nowrap; }
.req.strong .pill { background: rgba(61, 220, 132, .14); color: #5ee69b; }
.req.partial .pill { background: rgba(245, 185, 66, .14); color: #f7c766; }
.req.not_on_record .pill { background: rgba(255, 255, 255, .07); color: var(--muted); }
.req-text strong { font-size: 15px; }
.req-text p { color: #c9c9cf; font-size: 14px; margin-top: 2px; }
.req-tracks { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.tchip { cursor: pointer; display: inline-flex; align-items: center; gap: 6px; height: 28px; font-size: 12.5px; }
.tchip:hover { background: var(--panel-3); color: var(--text); }

.pitch-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.pitch-head h2 { margin: 0; }
.small { height: 34px; font-size: 13px; }
blockquote {
  margin: 0; padding: 18px 20px; border-radius: 12px; font-size: 16px; line-height: 1.65;
  background: linear-gradient(160deg, hsl(var(--hue) 90% 55% / .16), hsl(var(--hue) 90% 55% / .04));
}
.meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; color: var(--faint); font-size: 11.5px; margin-top: 24px; }
.live-dot { width: 6px; height: 6px; border-radius: 50%; background: #3ddc84; box-shadow: 0 0 8px #3ddc84; }

@media (max-width: 760px) {
  .how { grid-template-columns: 1fr; }
  .res-head { grid-template-columns: 1fr; align-items: start; }
  .res-cover { width: min(180px, 50%); }
  .req { grid-template-columns: 1fr; gap: 8px; }
  .srow { grid-template-columns: 22px 44px minmax(0, 1fr); }
  .srow .metric { display: none; }
}
@media (prefers-reduced-motion: reduce) { .eq i { animation: none; transform: scaleY(.6); } }
</style>
