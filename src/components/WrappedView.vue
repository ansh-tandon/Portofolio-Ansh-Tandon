<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { profile, orgFor } from '../data/portfolio.js'
import { backstage } from '../data/backstage.js'
import { formatDate } from '../data/writing.js'
import { wrapped as w, drawWrappedCard } from '../composables/useWrapped.js'
import { usePlayer } from '../composables/usePlayer.js'
import CountUp from './CountUp.vue'
import Icon from './Icon.vue'
import OrgLogo from './OrgLogo.vue'

const { state: player, play, playTrack, trackById } = usePlayer()

const slides = ['intro', 'shipped', 'biggest', 'fastest', 'artists', 'genres', 'repeat', 'deep', 'writing', 'next', 'card']
// a colour field per slide, like the real thing
const fields = {
  intro: ['#ff6a3d', '#160803'], shipped: ['#1e1b4b', '#c7d2fe'], biggest: ['#064e3b', '#a7f3d0'], fastest: ['#ff6a3d', '#160803'],
  artists: ['#0c4a6e', '#bae6fd'], genres: ['#4a044e', '#f5d0fe'], repeat: ['#713f12', '#fde68a'], deep: ['#18181b', '#f4f4f5'],
  writing: ['#422006', '#fef3c7'], next: ['#134e4a', '#ccfbf1'], card: ['#09090b', '#f4f4f5']
}
const DURATION = 6500
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

const s = reactive({ i: 0, t: 0, paused: false })
const slide = computed(() => slides[s.i])
const colors = computed(() => fields[slide.value])
const star = backstage.find(p => p.id === 'star')

let raf = 0, last = 0
function tick (now) {
  const dt = now - last
  last = now
  if (!s.paused && !reduce && slide.value !== 'card' && !document.hidden) {
    s.t += dt
    if (s.t >= DURATION) go(1)
  }
  raf = requestAnimationFrame(tick)
}
function go (d) {
  const n = Math.min(slides.length - 1, Math.max(0, s.i + d))
  if (n === s.i && d > 0) return
  s.i = n
  s.t = 0
}
const close = () => { location.hash = '#/' }

// tap left third to go back, anywhere else to go on; press and hold to pause
let downAt = 0
function down (e) {
  if (e.target.closest('[data-no-tap]')) return
  downAt = performance.now()
  s.paused = true
}
function up (e) {
  if (!downAt) return
  const held = performance.now() - downAt
  downAt = 0
  s.paused = false
  if (held > 300) return
  const r = e.currentTarget.getBoundingClientRect()
  go(e.clientX - r.left < r.width / 3 ? -1 : 1)
}

function onKey (e) {
  const map = { ArrowRight: () => go(1), ArrowLeft: () => go(-1), Escape: close, ' ': () => { s.paused = !s.paused } }
  if (!map[e.key]) return
  e.preventDefault(); e.stopPropagation()
  map[e.key]()
}

function withSound () { if (!player.playing) play() }

// the share card
const card = reactive({ url: '', blob: null, busy: false, copied: false })
async function makeCard () {
  if (card.url || card.busy) return
  card.busy = true
  card.blob = await drawWrappedCard(location.host)
  card.url = card.blob ? URL.createObjectURL(card.blob) : ''
  card.busy = false
}
watch(slide, v => { if (v === 'card' || v === 'next') makeCard() })
const file = () => new File([card.blob], 'ansh-tandon-career-wrapped.png', { type: 'image/png' })
const canShareFile = computed(() => !!card.blob && !!navigator.canShare?.({ files: [file()] }))
async function share () {
  try { await navigator.share({ files: [file()], title: `${profile.name} · Career Wrapped`, text: `${profile.name}'s Career Wrapped`, url: location.href }) } catch {}
}
async function copyLink () {
  try { await navigator.clipboard.writeText(location.href); card.copied = true; setTimeout(() => (card.copied = false), 1800) } catch {}
}

onMounted(() => { last = performance.now(); raf = requestAnimationFrame(tick); addEventListener('keydown', onKey, true) })
onBeforeUnmount(() => { cancelAnimationFrame(raf); removeEventListener('keydown', onKey, true); if (card.url) URL.revokeObjectURL(card.url) })

const progressOf = k => k < s.i ? 1 : k > s.i ? 0 : (slide.value === 'card' ? 1 : s.t / DURATION)
</script>

<template>
  <Teleport to="body">
    <div class="wrapped" role="dialog" aria-modal="true" aria-label="Career Wrapped" :style="{ '--bg': colors[0], '--fg': colors[1] }">
      <div class="phone" @pointerdown="down" @pointerup="up" @pointerleave="s.paused = false; downAt = 0">
        <div class="bars" aria-hidden="true">
          <span v-for="(x, k) in slides" :key="x"><i :style="{ transform: `scaleX(${progressOf(k)})` }" /></span>
        </div>
        <div class="top" data-no-tap>
          <span class="brand">Career Wrapped</span>
          <button v-if="s.paused" class="icon" type="button" aria-label="Resume" @click="s.paused = false"><Icon name="play" :size="18" /></button>
          <button class="icon" type="button" aria-label="Close" @click="close"><Icon name="close" :size="20" /></button>
        </div>

        <Transition name="slide" mode="out-in">
          <section :key="slide" class="slide" :class="slide" aria-live="polite">
            <template v-if="slide === 'intro'">
              <p class="small r" style="--d:80ms">{{ w.years }}</p>
              <h2 class="huge r" style="--d:160ms">{{ profile.name }}’s<br>Career Wrapped</h2>
              <p class="lead r" style="--d:320ms">Five years, {{ w.allTracks }} tracks. Let’s play them back.</p>
              <button class="pill r" style="--d:480ms" type="button" data-no-tap @click="withSound">
                <Icon :name="player.playing ? 'volume' : 'play'" :size="16" /> {{ player.playing ? 'Sound on' : 'Play with sound' }}
              </button>
            </template>

            <template v-else-if="slide === 'shipped'">
              <p class="lead r" style="--d:60ms">You shipped</p>
              <p class="num r" style="--d:140ms"><CountUp :value="String(w.production.length)" /></p>
              <p class="lead r" style="--d:220ms">tracks to production</p>
              <ol class="stack">
                <li v-for="(t, k) in w.production" :key="t.id" class="r" :style="{ '--d': 360 + k * 90 + 'ms' }">{{ t.title }} <span>{{ t.artist }}</span></li>
              </ol>
            </template>

            <template v-else-if="slide === 'biggest'">
              <p class="lead r" style="--d:60ms">Your biggest number</p>
              <p class="num r" style="--d:160ms"><CountUp :value="w.biggest.value" /></p>
              <p class="lead r" style="--d:300ms">{{ w.biggest.label }}</p>
              <p class="note r" style="--d:520ms">A CRM migration, done as a cutover you could reverse.</p>
            </template>

            <template v-else-if="slide === 'fastest'">
              <p class="lead r" style="--d:60ms">Your fastest reply</p>
              <p class="num r" style="--d:160ms"><CountUp :value="w.fastest.value" /></p>
              <p class="lead r" style="--d:300ms">{{ w.fastest.label }}</p>
              <div class="wave r" style="--d:420ms" aria-hidden="true"><i v-for="k in 28" :key="k" :style="{ '--k': k }" /></div>
              <p class="note r" style="--d:560ms">A voice agent that picks up the phone and answers in about half a second.</p>
            </template>

            <template v-else-if="slide === 'artists'">
              <p class="lead r" style="--d:60ms">Your top artists</p>
              <ol class="rank artists">
                <li v-for="(a, k) in w.topArtists" :key="a.name" class="r" :style="{ '--d': 160 + k * 120 + 'ms' }">
                  <b>{{ k + 1 }}</b>
                  <OrgLogo v-if="orgFor(a.name)" :org="orgFor(a.name)" tile :height="44" />
                  <span>{{ a.name }}<small>{{ a.n }} {{ a.n === 1 ? 'track' : 'tracks' }}</small></span>
                </li>
              </ol>
            </template>

            <template v-else-if="slide === 'genres'">
              <p class="lead r" style="--d:60ms">Your top genres</p>
              <ol class="rank">
                <li v-for="(gn, k) in w.topGenres" :key="gn.name" class="r" :style="{ '--d': 160 + k * 140 + 'ms' }">
                  <b>{{ k + 1 }}</b><span>{{ gn.name }}<small>{{ gn.items.join(' · ') }}</small></span>
                </li>
              </ol>
            </template>

            <template v-else-if="slide === 'repeat'">
              <p class="lead r" style="--d:60ms">On repeat</p>
              <p class="num r" style="--d:160ms">{{ w.award.metric }}</p>
              <p class="lead r" style="--d:280ms">{{ w.award.title }} · {{ w.award.artist }}</p>
              <img v-if="star" class="photo r" style="--d:420ms" :src="star.src" :alt="star.title" />
            </template>

            <template v-else-if="slide === 'deep'">
              <p class="lead r" style="--d:60ms">Deep cuts</p>
              <div class="pair">
                <div class="r" style="--d:160ms"><p class="num sm">{{ w.papers.length }}</p><p class="lead">published papers</p><p class="note">{{ w.papers.map(p => p.artist).join(' · ') }}</p></div>
                <div class="r" style="--d:320ms"><p class="num sm">{{ w.sih.metric }}</p><p class="lead">{{ w.sih.metricLabel }}</p><p class="note">{{ w.sih.title }} · {{ w.sih.artist }}</p></div>
              </div>
            </template>

            <template v-else-if="slide === 'writing'">
              <p class="lead r" style="--d:60ms">You wrote</p>
              <p class="num r" style="--d:140ms"><CountUp :value="String(w.writing.length)" /></p>
              <p class="lead r" style="--d:220ms">stories on Medium</p>
              <a class="latest r" style="--d:380ms" :href="w.writing[0].url" target="_blank" rel="noopener" data-no-tap>
                <small>Latest · {{ formatDate(w.writing[0].date) }}</small>
                {{ w.writing[0].short }} <Icon name="external" :size="14" />
              </a>
            </template>

            <template v-else-if="slide === 'next'">
              <p class="lead r" style="--d:60ms">Up next</p>
              <h2 class="huge r" style="--d:160ms">{{ w.education.detail.split(',')[0] }}, {{ w.education.school }}</h2>
              <p class="lead r" style="--d:320ms">{{ w.education.years }}</p>
              <p class="note r" style="--d:480ms">The thesis: {{ w.thesis.summary || w.thesis.title }}</p>
              <button class="pill r" style="--d:600ms" type="button" data-no-tap @click="playTrack(w.thesis.id)"><Icon name="play" :size="14" /> Play {{ w.thesis.title }}</button>
            </template>

            <template v-else>
              <p class="lead r" style="--d:40ms">That’s a wrap.</p>
              <div class="card-img r" style="--d:120ms">
                <img v-if="card.url" :src="card.url" alt="Ansh Tandon’s Career Wrapped: top artists, top genres and four headline numbers." />
                <div v-else class="card-wait">Drawing your card…</div>
              </div>
              <div class="card-actions r" style="--d:220ms" data-no-tap>
                <button v-if="canShareFile" class="pill solid" type="button" @click="share"><Icon name="link" :size="15" /> Share</button>
                <a v-if="card.url" class="pill solid" :href="card.url" download="ansh-tandon-career-wrapped.png"><Icon name="download" :size="15" /> Download image</a>
                <button class="pill" type="button" @click="copyLink"><Icon :name="card.copied ? 'check' : 'copy'" :size="15" /> {{ card.copied ? 'Copied' : 'Copy link' }}</button>
              </div>
              <div class="card-actions r" style="--d:300ms" data-no-tap>
                <a class="pill" href="#/ask"><Icon name="mic" :size="15" /> Ask the Artist</a>
                <a class="pill" href="#/contact"><Icon name="mail" :size="15" /> Book Ansh</a>
                <button class="pill" type="button" @click="s.i = 0; s.t = 0"><Icon name="prev" :size="15" /> Replay</button>
              </div>
            </template>
          </section>
        </Transition>
        <p class="hint" aria-hidden="true">Tap to continue · hold to pause</p>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.wrapped {
  position: fixed; inset: 0; z-index: 70; display: grid; place-items: center;
  background: color-mix(in srgb, var(--bg) 35%, #050506); transition: background-color .6s var(--ease);
}
.phone {
  position: relative; width: min(460px, 100vw); height: min(860px, 100dvh); border-radius: 22px; overflow: hidden;
  background: var(--bg); color: var(--fg); transition: background-color .6s var(--ease), color .6s;
  display: flex; flex-direction: column; padding: 14px 22px 18px; user-select: none; touch-action: manipulation; cursor: pointer;
  box-shadow: 0 40px 120px -30px rgba(0, 0, 0, .8);
}
.bars { display: flex; gap: 4px; }
.bars span { flex: 1; height: 3px; border-radius: 3px; background: color-mix(in srgb, var(--fg) 28%, transparent); overflow: hidden; }
.bars i { display: block; height: 100%; background: var(--fg); transform-origin: left; }
.top { display: flex; align-items: center; gap: 6px; margin-top: 12px; cursor: default; }
.brand { flex: 1; font-weight: 700; font-size: 14px; }
.icon { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; color: inherit; }
.icon:hover { background: color-mix(in srgb, var(--fg) 14%, transparent); }

.slide { flex: 1; display: flex; flex-direction: column; justify-content: center; min-height: 0; }
.r { animation: rise .6s var(--ease) both; animation-delay: var(--d, 0ms); }
.small { font-size: 14px; font-weight: 600; opacity: .8; }
.huge { font-size: clamp(38px, 10vw, 50px); font-weight: 800; letter-spacing: -0.045em; line-height: 1; margin: 10px 0 14px; }
.lead { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; }
.num { font-size: clamp(84px, 26vw, 128px); font-weight: 800; letter-spacing: -0.06em; line-height: .95; margin: 6px 0 8px; font-variant-numeric: tabular-nums; }
.num.sm { font-size: 72px; }
.note { font-size: 15px; line-height: 1.45; opacity: .82; margin-top: 14px; max-width: 34ch; }
.pill {
  align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; border-radius: 999px; margin-top: 22px;
  font-size: 14px; font-weight: 700; color: inherit; background: color-mix(in srgb, var(--fg) 14%, transparent); cursor: pointer;
  transition: background-color .2s, transform .15s;
}
.pill:hover { background: color-mix(in srgb, var(--fg) 24%, transparent); }
.pill:active { transform: scale(.96); }
.pill.solid { background: var(--fg); color: var(--bg); }

.stack { margin-top: 18px; display: flex; flex-direction: column; gap: 6px; }
.stack li { font-size: 17px; font-weight: 700; }
.stack span { font-weight: 500; opacity: .7; font-size: 14px; }
.wave { display: flex; align-items: center; gap: 4px; height: 70px; margin-top: 18px; }
.wave i { flex: 1; border-radius: 3px; background: currentColor; height: 100%; transform: scaleY(.2); animation: wv 1.1s ease-in-out infinite; animation-delay: calc(var(--k) * -63ms); }
@keyframes wv { 50% { transform: scaleY(1); } }
.rank { margin-top: 18px; display: flex; flex-direction: column; gap: 14px; }
.rank li { display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; align-items: baseline; gap: 10px; }
.rank b { font-size: 26px; opacity: .7; }
.rank span { font-size: 30px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.1; display: flex; flex-direction: column; }
.rank small { font-size: 14px; font-weight: 500; opacity: .75; letter-spacing: 0; margin-top: 4px; }
.rank em { font-style: normal; font-size: 14px; opacity: .75; }
.rank.artists li { grid-template-columns: 34px auto minmax(0, 1fr); align-items: center; gap: 14px; }
@media (max-width: 480px) { .rank.artists li { gap: 12px; } .rank.artists span { font-size: 24px; } }
.rank.artists .org-tile { box-shadow: 0 6px 18px -8px rgba(0, 0, 0, .5); }
.photo { width: 100%; max-height: 42%; object-fit: cover; border-radius: 14px; margin-top: 18px; }
.pair { display: grid; gap: 26px; margin-top: 10px; }
.latest { display: flex; flex-direction: column; gap: 2px; margin-top: 22px; padding: 14px 16px; border-radius: 14px; background: color-mix(in srgb, var(--fg) 12%, transparent); font-weight: 700; font-size: 17px; line-height: 1.3; }
.latest small { font-weight: 500; font-size: 13px; opacity: .75; }
.card-img { margin-top: 14px; border-radius: 14px; overflow: hidden; background: #111114; aspect-ratio: 4 / 5; max-height: 56dvh; }
.card-img img { width: 100%; height: 100%; object-fit: contain; }
.card-wait { height: 100%; display: grid; place-items: center; color: var(--muted); font-size: 14px; }
.card-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.card-actions .pill { margin-top: 12px; }
.hint { text-align: center; font-size: 12px; opacity: .55; margin-top: 8px; }

.slide-enter-active { transition: opacity .35s var(--ease), transform .35s var(--ease); }
.slide-leave-active { transition: opacity .15s; }
.slide-enter-from { opacity: 0; transform: translateX(14px); }
.slide-leave-to { opacity: 0; }

@media (max-width: 520px) {
  .phone { width: 100vw; height: 100dvh; border-radius: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .r, .wave i { animation: none; }
  .hint::after { content: ''; }
}
</style>
