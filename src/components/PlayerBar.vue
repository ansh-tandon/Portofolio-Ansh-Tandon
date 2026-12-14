<script setup>
import { ref } from 'vue'
import { profile } from '../data/portfolio.js'
import { usePlayer, formatTime } from '../composables/usePlayer.js'
import CoverArt from './CoverArt.vue'
import Visualizer from './Visualizer.vue'
import Icon from './Icon.vue'

const { state, current, duration, progress, toggle, next, prev, seek, toggleMute } = usePlayer()
const bar = ref(null)
const scrubbing = ref(false)

function fromPointer (e) {
  const r = bar.value.getBoundingClientRect()
  seek((e.clientX - r.left) / r.width)
}
function down (e) { scrubbing.value = true; bar.value.setPointerCapture(e.pointerId); fromPointer(e) }
function move (e) { if (scrubbing.value) fromPointer(e) }
function up () { scrubbing.value = false }
function key (e) {
  const step = 5 / duration.value
  if (e.key === 'ArrowRight') { e.preventDefault(); seek(progress.value + step) }
  if (e.key === 'ArrowLeft') { e.preventDefault(); seek(progress.value - step) }
}
</script>

<template>
  <footer class="player" aria-label="Player">
    <div class="mobile-line" aria-hidden="true"><span :style="{ transform: `scaleX(${progress})` }" /></div>

    <button class="now" type="button" aria-label="Open now playing" @click="state.sheetOpen = true">
      <CoverArt class="now-cover" :seed="current.id" :hue="current.album.hue" />
      <span class="now-text">
        <span class="now-title">{{ current.title }}</span>
        <span class="now-artist">{{ current.artist }}</span>
      </span>
    </button>

    <div class="center">
      <div class="controls">
        <button class="ctl" type="button" aria-label="Previous" @click="prev"><Icon name="prev" :size="20" /></button>
        <button class="ctl main" type="button" :aria-label="state.playing ? 'Pause' : 'Play'" @click="toggle">
          <Icon :name="state.playing ? 'pause' : 'play'" :size="20" />
        </button>
        <button class="ctl" type="button" aria-label="Next" @click="next()"><Icon name="next" :size="20" /></button>
      </div>
      <div class="timeline">
        <span class="time mono">{{ formatTime(state.elapsed) }}</span>
        <div ref="bar" class="bar" :class="{ scrubbing }" role="slider" tabindex="0" aria-label="Seek"
          aria-valuemin="0" :aria-valuemax="Math.round(duration)" :aria-valuenow="Math.round(state.elapsed)"
          @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @keydown="key">
          <div class="track"><div class="fill" :style="{ transform: `scaleX(${progress})` }" /></div>
          <span class="knob" :style="{ left: progress * 100 + '%' }" />
        </div>
        <span class="time mono">{{ formatTime(duration) }}</span>
      </div>
    </div>

    <div class="right">
      <div class="viz"><Visualizer :bars="18" :gap="2" /></div>
      <button class="ctl lyr" type="button" aria-label="Lyrics and details" @click="state.sheetOpen = true"><Icon name="lyrics" :size="20" /></button>
      <button class="ctl" type="button" :aria-label="state.muted ? 'Unmute' : 'Mute'" :aria-pressed="state.muted" @click="toggleMute">
        <Icon :name="state.muted ? 'mute' : 'volume'" :size="20" />
      </button>
      <a class="btn btn-outline res" :href="profile.links.resume" download><Icon name="download" :size="16" /> Résumé</a>
    </div>

    <button class="ctl main mobile-play" type="button" :aria-label="state.playing ? 'Pause' : 'Play'" @click="toggle">
      <Icon :name="state.playing ? 'pause' : 'play'" :size="20" />
    </button>
  </footer>
</template>

<style scoped>
.player {
  position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr); align-items: center; gap: 16px;
  padding: 0 12px;
}
.now { display: flex; align-items: center; gap: 12px; min-width: 0; text-align: left; border-radius: 10px; padding: 4px; }
.now-cover { width: 56px; border-radius: 8px; flex: none; }
.now-text { display: flex; flex-direction: column; min-width: 0; }
.now-title { font-weight: 600; font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.now-artist { color: var(--muted); font-size: 12.5px; }

.center { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.controls { display: flex; align-items: center; gap: 18px; }
.ctl {
  width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; color: var(--muted);
  transition: color .2s, transform .15s, background-color .2s;
}
.ctl:hover { color: var(--text); }
.ctl:active { transform: scale(.9); }
.ctl[aria-pressed="true"] { color: var(--accent); }
.ctl.main { width: 38px; height: 38px; background: var(--text); color: var(--bg); }
.ctl.main:hover { transform: scale(1.06); }
.timeline { display: flex; align-items: center; gap: 10px; width: 100%; max-width: 620px; }
.time { font-size: 11.5px; color: var(--muted); width: 36px; text-align: center; }
.bar { position: relative; flex: 1; height: 16px; display: flex; align-items: center; cursor: pointer; touch-action: none; }
.track { width: 100%; height: 4px; border-radius: 4px; background: rgba(255,255,255,.16); overflow: hidden; }
.fill { height: 100%; background: var(--text); transform-origin: left; }
.bar:hover .fill, .bar.scrubbing .fill { background: var(--accent); }
.knob {
  position: absolute; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: #fff;
  opacity: 0; transition: opacity .15s;
}
.bar:hover .knob, .bar:focus-visible .knob, .bar.scrubbing .knob { opacity: 1; }

.right { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.viz { width: 90px; height: 26px; margin-right: 6px; }
.lyr { display: none; }
.res { height: 36px; padding: 0 14px; font-size: 13px; margin-left: 6px; }
.mobile-line, .mobile-play { display: none; }

@media (max-width: 1240px) { .lyr { display: grid; } }
@media (max-width: 980px) { .viz, .res { display: none; } }
@media (max-width: 820px) {
  .player { grid-template-columns: minmax(0, 1fr) auto; background: #141418; border-top: 1px solid var(--line); padding: 0 12px; gap: 8px; }
  .center, .right { display: none; }
  .now-cover { width: 46px; }
  .mobile-play { display: grid; }
  .mobile-line { display: block; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: rgba(255,255,255,.1); }
  .mobile-line span { display: block; height: 100%; background: var(--accent); transform-origin: left; }
}
</style>
