<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { albums, profile, orgFor } from '../data/portfolio.js'
import { tour, SCENE_MS } from '../data/tour.js'
import { usePlayer } from '../composables/usePlayer.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'
import OrgLogo from './OrgLogo.vue'
import ShareButton from './ShareButton.vue'

// Three projects, ten seconds each, then a closing card. Every picture is drawn from one clock
// (`p`, 0 to 1 within a scene), so pausing, skipping and replaying always land on the right frame.
const { state: player, pause, playPlaylist, trackById } = usePlayer()
const ids = tour.map(s => s.track)
const scenes = tour.map(s => ({ ...s, t: trackById(s.track) }))
const total = albums.reduce((n, a) => n + a.tracks.length, 0)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

const s = reactive({ i: 0, ms: 0, paused: false, sound: false })
const ended = computed(() => s.i >= scenes.length)
const scene = computed(() => scenes[s.i])
const p = computed(() => reduce ? 1 : Math.min(1, s.ms / SCENE_MS))
const line = computed(() => Math.min(2, Math.floor(p.value * 3)))
const hue = computed(() => scene.value?.hue ?? 18)

// sound: one track per scene. Browsers only allow it after a click, so a visitor who lands
// straight on a shared /tour link gets the silent version with a "Sound on" button.
function cue () { if (s.sound && !ended.value) playPlaylist(ids, '30-second tour', ids[s.i]) }
function toggleSound () {
  s.sound = !s.sound
  if (s.sound && !s.paused) cue(); else pause()
}
function setPaused (v) {
  s.paused = v
  if (v) pause(); else cue()
}
function go (i) {
  s.i = Math.max(0, Math.min(scenes.length, i))
  s.ms = 0
  s.paused = false
  if (ended.value) pause(); else cue()
}
const close = () => { location.hash = '#/' }

let raf = 0, last = 0
function tick (now) {
  const dt = Math.min(now - last, 250)
  last = now
  if (!s.paused && !ended.value && !reduce && !document.hidden) {
    s.ms += dt
    if (s.ms >= SCENE_MS) go(s.i + 1)
  }
  raf = requestAnimationFrame(tick)
}

// ---- drawing helpers ----
const span = (a, b) => Math.max(0, Math.min(1, (p.value - a) / (b - a)))
const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
// 1 while between a and b, with soft edges
const on = (a, b) => Math.min(1, Math.max(0, (p.value - a) * 40), Math.max(0, (b - p.value) * 40))

// scene 1: a call. The caller talks, the agent answers, the caller cuts in, the agent carries on.
const BARS = 36
const talk = computed(() => reduce ? { caller: .6, agent: 1 } : {
  caller: Math.max(on(0, .17), on(.47, .6)),
  agent: Math.max(on(.31, .48), on(.67, 1.2))
})
const bar = (k, level, seed) => {
  const t = s.ms / 1000
  const a = Math.abs(Math.sin(k * 1.7 + seed + t * 7) * Math.sin(k * .53 + seed * 2 + t * 4.1))
  const edge = Math.sin((k + .5) / BARS * Math.PI)
  return 6 + level * (12 + 82 * a) * (.35 + .65 * edge)
}
// scene 2: 80 reviews; the lit ones are where the coach agrees with a person
const CELLS = 80
const agree = computed(() => 33 + 54.5 * ease(span(.3, .58)))
const order = Array.from({ length: CELLS }, (_, i) => (i * 37) % CELLS) // a fixed scatter
// scene 3: rows leaving one database for the other
const moved = computed(() => ease(span(.06, .62)))
const stage = computed(() => Math.min(2, Math.floor(span(.7, .92) * 3)))

const value = computed(() => {
  if (s.i === 0) return `${Math.round(580 * span(.17, .31))} ms`
  if (s.i === 1) return `${agree.value < 87.4 ? Math.round(agree.value) : 87.5}%`
  return `${(5.03 * moved.value).toFixed(2)}M`
})

// ---- dialog behaviour ----
const root = ref(null)
let back = null, order0 = null, name0 = ''
function onKey (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const onButton = e.target.closest?.('button, a')
  const map = { ArrowRight: () => go(s.i + 1), ArrowLeft: () => go(s.i - 1), Escape: close }
  if (!onButton) map[' '] = () => { if (!ended.value) setPaused(!s.paused) }
  e.stopPropagation()
  if (!map[e.key]) return
  e.preventDefault()
  map[e.key]()
}
onMounted(() => {
  back = document.activeElement
  document.getElementById('app').inert = true
  root.value.focus()
  order0 = player.order; name0 = player.orderName
  s.sound = !!navigator.userActivation?.hasBeenActive && !player.muted
  if (!s.sound) pause()
  cue()
  last = performance.now()
  raf = requestAnimationFrame(tick)
  addEventListener('keydown', onKey, true)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  removeEventListener('keydown', onKey, true)
  document.getElementById('app').inert = false
  pause()
  player.order = order0; player.orderName = name0
  back?.focus?.()
})
</script>

<template>
  <Teleport to="body">
    <div ref="root" class="tour" role="dialog" aria-modal="true" aria-label="30-second tour" tabindex="-1" :style="{ '--h': hue }">
      <header class="top">
        <ol class="segs">
          <li v-for="(x, k) in scenes" :key="x.track">
            <button type="button" :aria-label="`${k + 1} of ${scenes.length}: ${x.t.title}`" :aria-current="k === s.i ? 'step' : undefined" @click="go(k)">
              <span><i :style="{ transform: `scaleX(${k < s.i ? 1 : k === s.i ? p : 0})` }" /></span>
            </button>
          </li>
        </ol>
        <div class="bar">
          <span class="brand"><strong>{{ profile.name }}</strong><span class="brand-rest"> in 30 seconds</span></span>
          <template v-if="!ended">
            <button type="button" class="ctl wide" :aria-pressed="s.sound" @click="toggleSound"><Icon :name="s.sound ? 'volume' : 'mute'" :size="18" /> {{ s.sound ? 'Sound on' : 'Sound off' }}</button>
            <button v-if="!reduce" type="button" class="ctl" :aria-label="s.paused ? 'Resume' : 'Pause'" @click="setPaused(!s.paused)"><Icon :name="s.paused ? 'play' : 'pause'" :size="18" /></button>
            <button type="button" class="ctl" :aria-label="s.i === scenes.length - 1 ? 'Finish' : 'Next project'" @click="go(s.i + 1)"><Icon name="next" :size="18" /></button>
          </template>
          <button type="button" class="ctl" aria-label="Close the tour" @click="close"><Icon name="close" :size="20" /></button>
        </div>
      </header>

      <Transition name="cut" mode="out-in">
        <section v-if="!ended" :key="s.i" class="scene">
          <div class="words">
            <p class="who"><OrgLogo v-if="orgFor(scene.t.artist)" :org="orgFor(scene.t.artist)" :height="20" /></p>
            <h2>{{ scene.t.title }}</h2>
            <p class="value mono" aria-hidden="true">{{ value }}</p>
            <p class="label"><span class="visually-hidden">{{ scene.t.metric }} </span>{{ scene.t.metricLabel }}</p>
          </div>

          <div class="pic" aria-hidden="true">
            <div v-if="s.i === 0" class="call">
              <div class="voice"><span>Caller</span><div class="wave"><i v-for="k in BARS" :key="k" :style="{ height: bar(k, talk.caller, 1) + '%' }" /></div></div>
              <div class="voice agent"><span>Agent</span><div class="wave"><i v-for="k in BARS" :key="k" :style="{ height: bar(k, talk.agent, 5) + '%' }" /></div></div>
            </div>

            <div v-else-if="s.i === 1" class="grid">
              <i v-for="(o, k) in order" :key="k" :class="{ lit: o < Math.round(CELLS * agree / 100) }" />
            </div>

            <div v-else class="move">
              <div class="db">
                <div class="rows"><i v-for="k in 48" :key="k" :class="{ full: 48 - k >= Math.round(48 * moved) }" /></div><span>Salesforce</span>
              </div>
              <Icon name="chevron" :size="34" />
              <div class="db to">
                <div class="rows"><i v-for="k in 48" :key="k" :class="{ full: 48 - k < Math.round(48 * moved) }" /></div><span>PostgreSQL</span>
              </div>
              <div class="switch" :style="{ opacity: span(.64, .7) }">
                <span v-for="(n, k) in ['Legacy', 'Shadow', 'Live']" :key="n" :class="{ on: k === stage }">{{ n }}</span>
              </div>
            </div>
          </div>

          <ul v-if="reduce" class="lines all"><li v-for="l in scene.lines" :key="l">{{ l }}</li></ul>
          <div v-else class="lines" aria-live="polite">
            <Transition name="line" mode="out-in"><p :key="line">{{ scene.lines[line] }}</p></Transition>
          </div>
        </section>

        <section v-else key="end" class="end">
          <img :src="profile.portrait" :alt="profile.name" width="720" height="720" />
          <h2>{{ profile.name }}</h2>
          <p class="end-role">{{ profile.role }} · {{ profile.location }}</p>
          <p class="end-more">That was {{ scenes.length }} of {{ total }} tracks. Hiring? Paste your job description and see how I fit.</p>
          <div class="end-actions">
            <a class="btn btn-accent" href="#/match"><Icon name="target" :size="17" /> Match a job</a>
            <a class="btn btn-outline" href="#/contact"><Icon name="mail" :size="17" /> Book Ansh</a>
            <a class="btn btn-outline" :href="profile.links.resume" download><Icon name="download" :size="17" /> Résumé</a>
          </div>
          <div class="end-set">
            <a v-for="x in scenes" :key="x.track" :href="`#/track/${x.track}`"><CoverArt class="mini" :seed="x.track" :hue="x.hue" /><span>{{ x.t.title }}</span></a>
          </div>
          <div class="end-actions small">
            <button type="button" class="btn btn-ghost" @click="go(0)"><Icon name="prev" :size="16" /> Replay</button>
            <ShareButton path="tour" :title="`The 30-second tour · ${profile.name}`" label="Share the tour" />
          </div>
        </section>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.tour {
  --ink: hsl(var(--h) 95% 68%);
  position: fixed; inset: 0; z-index: 70; display: flex; flex-direction: column; overflow-y: auto; outline: none;
  background: radial-gradient(90% 70% at 50% 100%, hsl(var(--h) 70% 20%), transparent 75%), var(--bg);
}
.top { flex: none; width: min(1120px, 100%); margin: 0 auto; padding: 14px 20px 0; }
.segs { display: flex; gap: 6px; }
.segs li { flex: 1; }
.segs button { display: block; width: 100%; padding: 8px 0; }
.segs button span { display: block; height: 4px; border-radius: 4px; background: rgba(255, 255, 255, .2); overflow: hidden; }
.segs button:hover span { background: rgba(255, 255, 255, .34); }
.segs i { display: block; height: 100%; background: var(--text); transform-origin: left; }
.bar { display: flex; align-items: center; gap: 2px; margin-top: 4px; }
.brand { flex: 1; white-space: nowrap; font-size: 14.5px; color: #d4d4d8; }
.brand strong { color: var(--text); }
.ctl { min-width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; border-radius: 20px; font-size: 13px; font-weight: 600; transition: background-color .2s; }
.ctl.wide { padding: 0 12px; }
.ctl:hover { background: rgba(255, 255, 255, .1); }

.scene {
  flex: 1 0 auto; width: min(1120px, 100%); margin: 0 auto; padding: 12px 20px clamp(20px, 5vh, 56px);
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); grid-template-rows: 1fr auto; grid-template-areas: 'words pic' 'lines lines';
  gap: clamp(12px, 3vh, 40px) clamp(24px, 5vw, 72px); align-items: center;
}
.words { grid-area: words; min-width: 0; }
.who { min-height: 22px; }
.words h2 { font-size: clamp(24px, 3.2vw, 38px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; margin: 10px 0 clamp(10px, 3vh, 28px); text-wrap: balance; }
.value { font-size: clamp(68px, 9.6vw, 132px); font-weight: 500; letter-spacing: -0.07em; line-height: .95; color: var(--ink); white-space: nowrap; }
.label { margin-top: 12px; color: #d4d4d8; font-size: clamp(15px, 1.5vw, 18px); }
.pic { grid-area: pic; min-width: 0; }
.lines { grid-area: lines; min-height: 2.3em; font-size: clamp(25px, 3.7vw, 46px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.14; text-wrap: balance; }
.lines.all { display: grid; gap: 8px; font-size: clamp(18px, 2vw, 24px); }

.call { display: grid; gap: clamp(12px, 3vh, 28px); }
.voice span { display: block; font-size: 14px; font-weight: 600; color: #d4d4d8; margin-bottom: 6px; }
.wave { display: flex; align-items: center; gap: 1.1%; height: clamp(64px, 17vh, 150px); }
.wave i { flex: 1; min-width: 2px; border-radius: 4px; background: rgba(255, 255, 255, .78); }
.agent .wave i { background: var(--ink); }

.grid { display: grid; grid-template-columns: repeat(10, 1fr); gap: clamp(4px, .7vw, 9px); width: min(100%, 54vh); margin-inline: auto; }
.grid i { aspect-ratio: 1; border-radius: 22%; background: rgba(255, 255, 255, .11); transition: background-color .35s, transform .35s var(--ease); transform: scale(.82); }
.grid i.lit { background: var(--ink); transform: none; }

.move { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: clamp(10px, 2vw, 24px); width: min(100%, 72vh); margin-inline: auto; }
.move > svg { color: var(--ink); margin-bottom: 26px; }
.rows { display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(3px, .5vw, 6px); }
.rows i { height: clamp(7px, 1.9vh, 16px); border-radius: 3px; background: rgba(255, 255, 255, .1); transition: background-color .25s; }
.rows i.full { background: rgba(255, 255, 255, .78); }
.to .rows i.full { background: var(--ink); }
.db span { display: block; margin-top: 12px; font-size: 14.5px; font-weight: 600; text-align: center; }
.switch { grid-column: 1 / -1; justify-self: center; display: flex; gap: 4px; padding: 4px; border-radius: 999px; background: rgba(255, 255, 255, .09); }
.switch span { padding: 7px 18px; border-radius: 999px; font-size: 13.5px; font-weight: 600; color: #d4d4d8; transition: background-color .25s, color .25s; }
.switch .on { background: var(--ink); color: #0b0710; }

.end { flex: 1 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px 20px 36px; text-align: center; }
.end img { width: clamp(88px, 17vh, 148px); height: auto; border-radius: 50%; }
.end h2 { font-size: clamp(36px, 6vw, 68px); font-weight: 800; letter-spacing: -0.045em; line-height: 1; margin: 18px 0 8px; }
.end-role { font-weight: 600; }
.end-more { max-width: 42ch; margin: 14px 0 22px; color: #d4d4d8; font-size: 17px; text-wrap: balance; }
.end-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.end-set { display: flex; gap: 8px; margin: clamp(18px, 4vh, 36px) 0 clamp(10px, 2vh, 20px); }
.end-set a { flex: 0 1 136px; min-width: 0; padding: 8px; border-radius: 12px; font-size: 13px; font-weight: 600; line-height: 1.25; transition: background-color .2s; }
.end-set a:hover { background: rgba(255, 255, 255, .07); }
.mini { width: min(84px, 100%); margin: 0 auto 8px; border-radius: 10px; }

.cut-enter-active { transition: opacity .3s, transform .5s var(--ease); }
.cut-leave-active { transition: opacity .12s; }
.cut-enter-from { opacity: 0; transform: translateY(18px); }
.cut-leave-to { opacity: 0; }
.line-enter-active { transition: opacity .25s, transform .4s var(--ease); }
.line-leave-active { transition: opacity .1s; }
.line-enter-from { opacity: 0; transform: translateY(12px); }
.line-leave-to { opacity: 0; }

/* tall and narrow: words, picture, caption, top to bottom */
@media (max-width: 760px), (max-aspect-ratio: 1) {
  .scene { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr auto; grid-template-areas: 'words' 'pic' 'lines'; max-width: 640px; }
  .value { font-size: clamp(56px, min(21vw, 15vh), 124px); }
  .words h2 { margin-bottom: clamp(8px, 2vh, 24px); }
  .rows i { height: clamp(5px, 1.25vh, 14px); }
  .db span { margin-top: 8px; }
  .wave { height: clamp(52px, 11vh, 110px); }
  .grid { width: min(100%, 42vh); }
  .lines { font-size: clamp(23px, min(6.6vw, 5vh), 40px); min-height: 2.3em; }
  .lines.all { min-height: 0; font-size: 17px; }
}
@media (max-width: 480px) { .brand-rest { display: none; } }
@media (prefers-reduced-motion: reduce) {
  .grid i, .rows i, .switch span, .cut-enter-active, .line-enter-active { transition: none; }
}
</style>
