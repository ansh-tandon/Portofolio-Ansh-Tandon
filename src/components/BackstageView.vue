<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { backstage } from '../data/backstage.js'
import { usePlayer } from '../composables/usePlayer.js'
import Icon from './Icon.vue'

// `id` opens that photo in the full-screen viewer (#/backstage/ibm-think), so a single photo can be linked to
const props = defineProps({ id: { type: String, default: '' } })
const { playTrack, trackById, isCurrent, state: player } = usePlayer()

const SCENE_MS = 6500
const n = backstage.length

/* ---------- the stage: one scene at a time, playing like a reel ---------- */
const start = backstage.findIndex(p => p.id === props.id)
const scene = ref(start >= 0 ? start : 0)
const shot = computed(() => backstage[scene.value])
const run = ref(0) // restarts the progress fill when a scene is chosen again

const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const userPaused = ref(reduce)
const hovering = ref(false)
const focused = ref(false)
const inView = ref(true)
const tabHidden = ref(false)

const openIndex = computed(() => backstage.findIndex(p => p.id === props.id))
const open = computed(() => backstage[openIndex.value])
const paused = computed(() => userPaused.value || hovering.value || focused.value || !inView.value || tabHidden.value || !!open.value)

const cue = i => { scene.value = (i + n) % n; run.value++ }
const onFilled = () => cue(scene.value + 1)

// chapters for the reel: consecutive photos that share a chapter
const chapters = computed(() => {
  const out = []
  backstage.forEach((p, i) => {
    const last = out[out.length - 1]
    if (last && last.name === p.chapter) last.items.push({ p, i })
    else out.push({ name: p.chapter, items: [{ p, i }] })
  })
  return out
})

/* ---------- full-screen viewer ---------- */
const closeBtn = ref(null)
const go = id => { location.hash = id ? `#/backstage/${id}` : '#/backstage' }
const step = d => go(backstage[(openIndex.value + d + n) % n].id)

function onKey (e) {
  if (!open.value) return
  if (e.key === 'Escape') { e.stopPropagation(); go('') }
  else if (e.key === 'ArrowRight') step(1)
  else if (e.key === 'ArrowLeft') step(-1)
}
// closing the viewer leaves the stage on the photo that was open
watch(openIndex, i => { if (i >= 0) { scene.value = i; nextTick(() => closeBtn.value?.focus()) } })

const stageEl = ref(null)
let io
const onVis = () => { tabHidden.value = document.hidden }
onMounted(() => {
  addEventListener('keydown', onKey, true)
  document.addEventListener('visibilitychange', onVis)
  if (open.value) nextTick(() => closeBtn.value?.focus())
  if ('IntersectionObserver' in window && stageEl.value) {
    io = new IntersectionObserver(([e]) => { inView.value = e.isIntersecting }, { threshold: 0.35 })
    io.observe(stageEl.value)
  }
})
onBeforeUnmount(() => {
  removeEventListener('keydown', onKey, true)
  document.removeEventListener('visibilitychange', onVis)
  io?.disconnect()
})

function onStageKey (e) {
  if (e.target.closest('button, a')) return
  if (e.key === 'ArrowRight') { e.preventDefault(); cue(scene.value + 1) }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); cue(scene.value - 1) }
}
</script>

<template>
  <div class="backstage">
    <section
      ref="stageEl"
      class="stage"
      :class="{ paused }"
      aria-roledescription="carousel"
      aria-label="Backstage photos"
      @mouseenter="hovering = true" @mouseleave="hovering = false"
      @focusin="focused = true" @focusout="focused = false"
      @keydown="onStageKey"
    >
      <!-- the photo itself, blurred and scaled, lights the room -->
      <div class="ambient" aria-hidden="true">
        <Transition name="xfade">
          <img :key="shot.id" :src="shot.src" alt="" />
        </Transition>
      </div>
      <div class="grain" aria-hidden="true" />

      <header class="bar top">
        <h1>Backstage</h1>
        <span class="reel-meta">The road so far · 2023 – 2026</span>
      </header>

      <div class="screen">
        <div class="card" aria-live="polite">
          <Transition name="title" mode="out-in">
            <div :key="shot.id" class="card-in">
              <p class="chapter">{{ shot.chapter }}</p>
              <h2>{{ shot.title }}</h2>
              <p class="where">{{ shot.when }} · {{ shot.where }}</p>
              <p class="caption">{{ shot.caption }}</p>
              <div class="card-actions">
                <button v-if="shot.track" type="button" class="btn btn-accent cplay" @click="playTrack(shot.track)">
                  <Icon :name="isCurrent(shot.track) && player.playing ? 'pause' : 'play'" :size="16" />
                  {{ isCurrent(shot.track) && player.playing ? 'Pause' : 'Play' }} {{ trackById(shot.track).title }}
                </button>
                <button type="button" class="ghost" @click="go(shot.id)">
                  <Icon name="external" :size="15" /> Full photo
                </button>
              </div>
            </div>
          </Transition>
        </div>

        <button type="button" class="photo" :aria-label="`Open photo: ${shot.title}`" @click="go(shot.id)">
          <Transition name="cut">
            <img :key="shot.id + run" :src="shot.src" :width="shot.w" :height="shot.h" :alt="shot.title + '. ' + shot.caption" />
          </Transition>
        </button>
      </div>

      <footer class="bar bottom">
        <div class="transport">
          <button type="button" class="tbtn" aria-label="Previous photo" @click="cue(scene - 1)"><Icon name="prev" :size="18" /></button>
          <button type="button" class="tbtn main" :aria-label="userPaused ? 'Play the reel' : 'Pause the reel'" @click="userPaused = !userPaused">
            <Icon :name="userPaused ? 'play' : 'pause'" :size="18" />
          </button>
          <button type="button" class="tbtn" aria-label="Next photo" @click="cue(scene + 1)"><Icon name="next" :size="18" /></button>
        </div>
        <ol class="segments" aria-hidden="true">
          <li v-for="(p, i) in backstage" :key="p.id" :class="{ done: i < scene }">
            <i v-if="i === scene" :key="run" class="fill" :style="{ animationDuration: SCENE_MS + 'ms' }" @animationend="onFilled" />
          </li>
        </ol>
        <span class="count">{{ scene + 1 }} of {{ n }}</span>
      </footer>
    </section>

    <section class="reel" aria-label="All photos, by year">
      <div v-for="c in chapters" :key="c.name" class="chap">
        <p class="chap-name">{{ c.name }}</p>
        <div class="film">
          <button
            v-for="{ p, i } in c.items" :key="p.id" type="button" class="frame"
            :class="{ on: i === scene }" :aria-current="i === scene ? 'true' : undefined"
            :aria-label="`Show ${p.title}`" @click="cue(i)"
          >
            <img :src="p.src" :alt="''" loading="lazy" decoding="async" />
            <i v-if="p.track" class="has-track" aria-hidden="true"><Icon name="play" :size="10" /></i>
          </button>
        </div>
      </div>
    </section>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="open" class="viewer" role="dialog" aria-modal="true" :aria-label="open.title" @click.self="go('')">
          <button ref="closeBtn" type="button" class="vbtn close" aria-label="Close" @click="go('')"><Icon name="close" :size="22" /></button>
          <button type="button" class="vbtn prev" aria-label="Previous photo" @click="step(-1)"><Icon name="prev" :size="22" /></button>
          <Transition name="swap" mode="out-in">
            <figure :key="open.id" class="vfig">
              <img :src="open.src" :width="open.w" :height="open.h" :alt="open.title + '. ' + open.caption" />
              <figcaption>
                <strong>{{ open.title }}</strong>
                <span class="when">{{ open.when }} · {{ open.where }}</span>
                <p>{{ open.caption }}</p>
                <button v-if="open.track" type="button" class="btn btn-accent vplay" @click="playTrack(open.track)">
                  <Icon :name="isCurrent(open.track) && player.playing ? 'pause' : 'play'" :size="16" />
                  {{ isCurrent(open.track) && player.playing ? 'Pause' : 'Play' }} {{ trackById(open.track).title }}
                </button>
                <span class="vcount mono">{{ openIndex + 1 }} / {{ n }}</span>
              </figcaption>
            </figure>
          </Transition>
          <button type="button" class="vbtn next" aria-label="Next photo" @click="step(1)"><Icon name="next" :size="22" /></button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.backstage { padding: clamp(12px, 1.6vw, 20px) clamp(12px, 1.6vw, 20px) 48px; container-type: inline-size; }

/* ---------- stage ---------- */
.stage {
  position: relative; isolation: isolate; overflow: hidden; border-radius: 14px; background: #000;
  display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
  height: clamp(460px, calc(100dvh - var(--player-h, 88px) - 70px), 720px);
  outline: none;
}
.ambient { position: absolute; inset: 0; z-index: -2; overflow: hidden; }
.ambient img {
  position: absolute; inset: -12%; width: 124%; height: 124%; object-fit: cover;
  filter: blur(48px) saturate(1.35) brightness(.5);
}
/* vignette: the edges fall to black, as in a cinema */
.stage::before {
  content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: radial-gradient(120% 90% at 62% 50%, transparent 30%, rgba(0, 0, 0, .78) 100%);
}
.grain {
  position: absolute; inset: -50%; z-index: 3; pointer-events: none; opacity: .09; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: grain 1.2s steps(5) infinite;
}
@keyframes grain {
  0% { transform: translate(0, 0); } 20% { transform: translate(-4%, 3%); } 40% { transform: translate(3%, -5%); }
  60% { transform: translate(-6%, -2%); } 80% { transform: translate(5%, 4%); } 100% { transform: translate(0, 0); }
}

/* letterbox bars */
.bar { position: relative; z-index: 2; background: #000; display: flex; align-items: center; gap: 16px; padding: 0 clamp(16px, 2.4vw, 28px); }
.bar.top { height: 52px; justify-content: space-between; }
.bar.top h1 { font-size: 15px; font-weight: 800; letter-spacing: -0.01em; }
.reel-meta { color: var(--muted); font-size: 13px; }
.bar.bottom { height: 60px; }

.screen {
  display: grid; grid-template-columns: minmax(240px, 0.85fr) minmax(0, 1.15fr); gap: clamp(16px, 3vw, 40px);
  padding: clamp(18px, 3vw, 40px) clamp(18px, 3vw, 40px); min-height: 0; align-items: center;
}

/* title card */
.card { min-width: 0; align-self: end; padding-bottom: 6px; }
.chapter { color: var(--accent); font-size: 13px; font-weight: 700; }
.card h2 { font-size: clamp(28px, 3.6vw, 46px); font-weight: 800; letter-spacing: -0.04em; line-height: 1.02; margin-top: 10px; text-wrap: balance; }
.where { color: rgba(255, 255, 255, .7); font-size: 14px; margin-top: 12px; }
.caption { color: #e4e4e7; font-size: 15.5px; line-height: 1.55; margin-top: 14px; max-width: 42ch; }
.card-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 22px; }
.cplay { height: 42px; font-size: 14px; }
.ghost {
  display: inline-flex; align-items: center; gap: 8px; height: 42px; padding: 0 16px; border-radius: 999px;
  color: var(--text); font-size: 14px; font-weight: 600; background: rgba(255, 255, 255, .1); transition: background-color .2s;
}
.ghost:hover { background: rgba(255, 255, 255, .18); }

/* the photo: kept whole (no crop), drifting slowly while it is on screen */
.photo { position: relative; height: 100%; min-height: 0; width: 100%; cursor: zoom-in; display: block; }
.photo img {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain;
  filter: drop-shadow(0 24px 48px rgba(0, 0, 0, .55));
  animation: drift calc(6500ms + 1500ms) linear both;
}
.stage.paused .photo img { animation-play-state: paused; }
@keyframes drift { from { transform: scale(1.0) translate3d(0, 0, 0); } to { transform: scale(1.07) translate3d(-1.2%, -1%, 0); } }

/* transport + segmented progress */
.transport { display: flex; align-items: center; gap: 4px; }
.tbtn { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; color: var(--text); transition: background-color .2s, transform .15s; }
.tbtn:hover { background: rgba(255, 255, 255, .12); }
.tbtn:active { transform: scale(.92); }
.tbtn.main { background: var(--text); color: #000; }
.tbtn.main:hover { background: #fff; }
.segments { flex: 1; display: flex; gap: 4px; list-style: none; margin: 0; padding: 0; }
.segments li { flex: 1; height: 3px; border-radius: 2px; background: rgba(255, 255, 255, .2); overflow: hidden; }
.segments li.done { background: rgba(255, 255, 255, .85); }
.fill { display: block; height: 100%; background: #fff; transform-origin: left; animation: fill linear both; }
.stage.paused .fill { animation-play-state: paused; }
@keyframes fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.count { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; }

/* scene changes */
.xfade-enter-active, .xfade-leave-active { transition: opacity 1.2s ease; }
.xfade-enter-from, .xfade-leave-to { opacity: 0; }
.cut-enter-active { transition: opacity .9s ease; }
.cut-leave-active { transition: opacity .6s ease; }
.cut-enter-from, .cut-leave-to { opacity: 0; }
.title-enter-active { transition: opacity .5s var(--ease), transform .5s var(--ease); }
.title-leave-active { transition: opacity .2s ease; }
.title-enter-from { opacity: 0; transform: translateY(14px); }
.title-leave-to { opacity: 0; }

/* ---------- the reel ---------- */
.reel { display: flex; gap: 18px; overflow-x: auto; padding: 22px 2px 6px; scrollbar-width: thin; scroll-snap-type: x proximity; }
.chap { flex: none; scroll-snap-align: start; }
.chap-name { font-size: 13px; font-weight: 600; color: var(--muted); padding: 0 0 8px 2px; white-space: nowrap; }
/* a strip of film: sprocket holes above and below the frames */
.film {
  --holes: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='8'%3E%3Crect x='4' y='1.5' width='8' height='5' rx='1.4' fill='%23ffffff' fill-opacity='.22'/%3E%3C/svg%3E");
  display: flex; gap: 6px; padding: 14px 8px; border-radius: 6px; background-color: #050505;
  background-image: var(--holes), var(--holes);
  background-repeat: repeat-x; background-position: 0 3px, 0 calc(100% - 3px);
}
.frame { position: relative; width: 112px; aspect-ratio: 4 / 3; border-radius: 3px; overflow: hidden; background: var(--panel-2); }
.frame img { width: 100%; height: 100%; object-fit: cover; filter: brightness(.5) saturate(.6); transition: filter .35s, transform .5s var(--ease); }
.frame:hover img, .frame:focus-visible img { filter: brightness(.85) saturate(.9); transform: scale(1.05); }
.frame.on img { filter: none; }
.frame.on { box-shadow: 0 0 0 2px var(--text); }
.has-track {
  position: absolute; right: 5px; bottom: 5px; width: 18px; height: 18px; border-radius: 50%;
  display: grid; place-items: center; background: rgba(0, 0, 0, .65); color: #fff;
}

/* ---------- narrow: photo on top, card underneath ---------- */
@container (max-width: 680px) {
  .stage { height: auto; }
  .screen { grid-template-columns: 1fr; grid-template-rows: auto auto; padding: 18px; gap: 18px; }
  .photo { order: -1; height: min(42vh, 360px); }
  .card { align-self: start; }
  .reel-meta { display: none; }
  .bar.bottom { gap: 10px; padding: 0 12px; }
  .count { display: none; }
  .frame { width: 92px; }
}

@media (prefers-reduced-motion: reduce) {
  .grain, .photo img { animation: none; }
  .xfade-enter-active, .xfade-leave-active, .cut-enter-active, .cut-leave-active { transition-duration: .01s; }
}

/* ---------- full-screen viewer ---------- */
.viewer {
  position: fixed; inset: 0; z-index: 80; display: grid; grid-template-columns: 64px minmax(0, 1fr) 64px; align-items: center;
  background: rgba(6, 6, 8, .94); padding: 24px 12px;
}
.vfig { margin: 0; display: grid; grid-template-columns: minmax(0, auto) minmax(220px, 320px); gap: 28px; align-items: end; justify-content: center; max-height: calc(100dvh - 48px); }
.vfig img { max-width: 100%; max-height: calc(100dvh - 48px); width: auto; height: auto; border-radius: 12px; object-fit: contain; }
.vfig figcaption { display: flex; flex-direction: column; align-items: flex-start; padding: 0 0 6px; gap: 6px; }
.vfig strong { font-size: 22px; letter-spacing: -0.02em; line-height: 1.2; }
.vfig .when { color: var(--muted); font-size: 13px; }
.vfig p { color: #d4d4d8; font-size: 15px; margin-top: 6px; }
.vplay { margin-top: 14px; height: 40px; font-size: 13.5px; }
.vcount { color: var(--faint); font-size: 12px; margin-top: 14px; }
.vbtn { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; color: var(--text); background: rgba(255, 255, 255, .08); transition: background-color .2s, transform .15s; justify-self: center; }
.vbtn:hover { background: rgba(255, 255, 255, .16); }
.vbtn:active { transform: scale(.92); }
.close { position: absolute; top: 16px; right: 16px; }

.fade-enter-active, .fade-leave-active { transition: opacity .25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.swap-enter-active { transition: opacity .3s var(--ease), transform .3s var(--ease); }
.swap-leave-active { transition: opacity .12s; }
.swap-enter-from { opacity: 0; transform: scale(.98); }
.swap-leave-to { opacity: 0; }

@media (max-width: 900px) {
  .viewer { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) auto; padding: 64px 16px 16px; }
  .vfig { grid-template-columns: 1fr; gap: 14px; align-content: center; }
  .vfig img { max-height: 62dvh; margin: 0 auto; }
  .vbtn.prev, .vbtn.next { position: absolute; bottom: 16px; }
  .vbtn.prev { left: 16px; }
  .vbtn.next { right: 16px; }
  .vfig figcaption { padding-bottom: 56px; }
}
</style>
