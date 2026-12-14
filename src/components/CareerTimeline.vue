<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { career, orgs, orgFor } from '../data/portfolio.js'
import { usePlayer } from '../composables/usePlayer.js'
import OrgLogo from './OrgLogo.vue'

// An arrangement view: one lane per place, one clip per role, a playhead at today.
const { state, queue, current, playTrack } = usePlayer()

const START = 2021.5
const END = 2028.35
const now = new Date()
const TODAY = now.getFullYear() + now.getMonth() / 12 + now.getDate() / 365
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const toYear = s => { const [y, m] = s.split('-').map(Number); return y + (m - 1) / 12 }
const pct = y => ((Math.min(Math.max(y, START), END) - START) / (END - START)) * 100
const fmt = s => { const [y, m] = s.split('-').map(Number); return `${MONTHS[m - 1]} ${y}` }
const years = []
for (let y = Math.ceil(START); y <= Math.floor(END); y++) years.push({ y, left: pct(y), near: Math.abs(pct(y) - pct(TODAY)) < 7 })

// every track of an org, in play order, so a lane plays as a little album
const tracksOf = org => queue.filter(t => !t.album.hidden && orgFor(t.artist) === org).map(t => t.id)

const lanes = career.map(l => {
  const org = orgs[l.org]
  const ids = tracksOf(org)
  const clips = l.clips.map(c => {
    const from = toYear(c.from)
    const to = c.to ? toYear(c.to) : TODAY
    const left = pct(from)
    const width = Math.max(pct(to) - left, 0.9)
    const dates = c.label || `${fmt(c.from)} – ${c.to ? fmt(c.to) : 'now'}`
    // the part of a clip still to come (the M.Tech runs to 2028)
    const future = to > TODAY ? { left: pct(Math.max(from, TODAY)) - left, width: pct(to) - pct(Math.max(from, TODAY)) } : null
    return { ...c, left, width, dates, current: from <= TODAY && to >= TODAY, future }
  })
  const latest = l.clips[l.clips.length - 1]
  const first = l.clips[0]
  const span = l.clips.length > 1 || !first.label
    ? `${fmt(first.from)} – ${latest.to ? fmt(latest.to) : 'now'}`
    : first.label
  return { ...l, org, ids, clips, role: l.clips.map(c => c.role).join(' → '), span, start: l.track && ids.includes(l.track) ? l.track : ids[0] }
})

const playingOrg = computed(() => (state.playing ? orgFor(current.value.artist) : null))
function play (lane) {
  if (!lane.start) return
  if (orgFor(current.value.artist) === lane.org && lane.ids.includes(current.value.id)) { playTrack(current.value.id); return }
  playTrack(lane.start, lane.ids, lane.org.short || lane.org.name)
}

// the playhead sweeps from the left to today the first time the section is seen
const root = ref(null)
const seen = ref(false)
let io
onMounted(() => {
  if (!('IntersectionObserver' in window)) { seen.value = true; return }
  io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.value = true; io.disconnect() } }, { threshold: 0.3 })
  io.observe(root.value)
})
onBeforeUnmount(() => io?.disconnect())
const todayLeft = pct(TODAY)
const todayPct = todayLeft + '%'
</script>

<template>
  <section ref="root" class="block timeline" :class="{ seen }" aria-labelledby="timeline-h">
    <div class="section-head">
      <h2 id="timeline-h">Career timeline</h2>
      <span class="hint">Click a lane to play the work from it</span>
    </div>

    <div class="arrangement">
      <div class="ruler" aria-hidden="true">
        <span v-for="t in years" :key="t.y" class="tick" :class="{ odd: t.y % 2, near: t.near }" :style="{ left: t.left + '%' }">{{ t.y }}</span>
        <span class="today" :style="{ left: todayPct }">Today</span>
      </div>

      <ol class="lanes">
        <li v-for="(l, i) in lanes" :key="l.org.name" class="lane" :class="{ study: l.kind === 'study', playing: playingOrg === l.org }" :style="{ '--i': i }">
          <button class="lane-btn" type="button" :aria-label="`${l.org.name}: ${l.role}, ${l.where}, ${l.span}. Play the work from here`" @click="play(l)">
            <span class="tile-wrap"><OrgLogo :org="l.org" tile fluid /></span>
            <span class="lane-body">
              <span class="lane-info">
                <strong><span v-if="playingOrg === l.org" class="eq" aria-hidden="true"><i /><i /><i /></span>{{ l.role }}</strong>
                <span class="meta">{{ l.where }} · {{ l.span }}</span>
                <em v-if="l.award">{{ l.award }}</em>
              </span>
              <span class="lane-track" aria-hidden="true">
                <span v-for="t in years" :key="t.y" class="grid-line" :style="{ left: t.left + '%' }" />
                <span class="now-line" :style="{ left: todayPct }" />
                <span v-for="c in l.clips" :key="c.role" class="clip" :class="{ current: c.current }"
                  :style="{ left: c.left + '%', width: c.width + '%' }" :title="`${c.role} · ${c.dates}`">
                  <span v-if="c.future" class="future" :style="{ left: (c.future.left / c.width) * 100 + '%', width: (c.future.width / c.width) * 100 + '%' }" />
                </span>
              </span>
            </span>
          </button>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.timeline { container-type: inline-size; }
.hint { color: var(--muted); font-size: 13px; }

/* the tile column is fixed; the ruler and every lane track share the column to its right */
.arrangement { --tile: 104px; --gap: 16px; background: var(--panel-2); border-radius: 16px; padding: 12px 12px 10px; }
.ruler { position: relative; height: 24px; margin: 0 8px 0 calc(8px + var(--tile) + var(--gap)); }
.tick { position: absolute; top: 2px; transform: translateX(-50%); font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
.tick.near { display: none; }
.today {
  position: absolute; top: 0; transform: translateX(-50%); padding: 2px 8px; border-radius: 999px;
  background: #fff; color: #111; font-size: 11px; font-weight: 700; line-height: 16px; z-index: 1;
}

.lanes { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.lane {
  opacity: 0; transform: translateY(12px); transition: opacity .5s var(--ease), transform .5s var(--ease);
  transition-delay: calc(var(--i) * 70ms);
}
.seen .lane { opacity: 1; transform: none; }

.lane-btn {
  display: grid; grid-template-columns: var(--tile) minmax(0, 1fr); gap: var(--gap); align-items: center;
  width: 100%; padding: 8px; border: 0; border-radius: 12px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer;
  transition: background-color .2s;
}
.lane-btn:hover, .lane.playing .lane-btn { background: var(--panel-3); }
.tile-wrap { position: relative; display: block; }
/* the lane that is playing gets a small equaliser before its role */
.eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; margin-right: 8px; vertical-align: -1px; }
.eq i { width: 3px; height: 100%; border-radius: 1px; background: var(--accent-hi); transform-origin: bottom; animation: eq .9s ease-in-out infinite; }
.eq i:nth-child(2) { animation-delay: -.3s; }
.eq i:nth-child(3) { animation-delay: -.6s; }
@keyframes eq { 0%, 100% { transform: scaleY(.3); } 50% { transform: scaleY(1); } }

.lane-body { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.lane-info { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 10px; row-gap: 0; line-height: 1.35; }
.lane-info strong { font-size: 14.5px; font-weight: 600; }
.lane-info .meta { color: var(--muted); font-size: 13px; }
.lane-info em { font-style: normal; font-size: 12.5px; font-weight: 600; color: var(--accent-hi); }

.lane-track { position: relative; display: block; height: 14px; }
.grid-line { position: absolute; top: 2px; bottom: 2px; width: 1px; background: rgba(255, 255, 255, .05); }
.now-line { position: absolute; top: 0; bottom: 0; width: 1px; background: rgba(255, 255, 255, .5); z-index: 1; }

/* one colour: past roles dim, current roles bright, the years still to come faint.
   Orange only on the lane being hovered or played. */
.clip {
  --ink: 255 255 255;
  position: absolute; top: 4px; height: 6px; min-width: 8px; border-radius: 3px; overflow: hidden;
  background: rgb(var(--ink) / .3);
  transform-origin: left center; transform: scaleX(0); transition: transform .8s var(--ease), background-color .25s;
  transition-delay: calc(var(--i) * 70ms + 250ms), 0s;
}
.clip.current { background: rgb(var(--ink) / .92); }
.seen .clip { transform: none; }
.lane-btn:hover .clip, .lane.playing .clip { --ink: 255 122 77; }
.future { position: absolute; top: 0; bottom: 0; background: var(--panel-2); opacity: .75; transition: background-color .2s; }
.lane-btn:hover .future, .lane.playing .future { background: var(--panel-3); }

@media (prefers-reduced-motion: reduce) {
  .lane, .clip { transition: none; }
  .eq i { animation: none; }
}
@container (max-width: 560px) {
  .arrangement { --tile: 78px; --gap: 12px; padding: 8px 6px; }
  .tick.odd { display: none; }
  .hint { display: none; }
  .lane-info strong { font-size: 13.5px; }
}
</style>
