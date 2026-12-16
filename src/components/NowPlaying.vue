<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { usePlayer } from '../composables/usePlayer.js'
import { profile, orgFor } from '../data/portfolio.js'
import { photosForTrack } from '../data/backstage.js'
import CoverArt from './CoverArt.vue'
import Visualizer from './Visualizer.vue'
import Icon from './Icon.vue'
import ShareButton from './ShareButton.vue'
import OrgLogo from './OrgLogo.vue'
import SystemDiagram from './SystemDiagram.vue'
import { diagrams } from '../data/diagrams.js'

const props = defineProps({ inSheet: { type: Boolean, default: false } })
defineEmits(['close'])
const { state, current, upNext, activeLine, seekLine, toggle, next, prev, progress } = usePlayer()

const org = computed(() => orgFor(current.value.artist))
const diagram = computed(() => diagrams[current.value.id])
const isGitHub = computed(() => /github\.com/.test(current.value.link || ''))

// keep the active lyric in view inside its own box
const box = ref(null)
watch([activeLine, () => current.value.id], async () => {
  await nextTick()
  const el = box.value?.querySelector('.line.active')
  if (!el || !box.value) return
  const top = el.offsetTop - box.value.clientHeight / 2 + el.clientHeight / 2
  box.value.scrollTo({ top, behavior: 'smooth' })
})
</script>

<template>
  <div class="np" :class="{ sheet: inSheet }">
    <header class="np-head">
      <button v-if="inSheet" class="icon-btn" type="button" aria-label="Close" @click="$emit('close')"><Icon name="down" :size="22" /></button>
      <div class="np-where">
        <span>{{ state.orderName ? 'Playing from playlist' : 'Now playing' }}</span>
        <a :href="state.orderName ? '#/playlist' : `#/album/${current.album.id}`" @click="$emit('close')">{{ state.orderName || current.album.title }}</a>
      </div>
      <ShareButton v-if="!current.album.hidden" class="np-share" icon :path="`track/${current.id}`" :title="current.title" />
    </header>

    <Transition name="swap" mode="out-in">
      <div :key="current.id" class="np-body">
        <div class="np-cover">
          <CoverArt :seed="current.id" :hue="current.album.hue" animated :playing="state.playing" />
          <div class="np-viz"><Visualizer :bars="40" :gap="3" /></div>
        </div>

        <div class="np-title">
          <h2><a v-if="!current.album.hidden" :href="`#/track/${current.id}`" @click="$emit('close')">{{ current.title }}</a><template v-else>{{ current.title }}</template></h2>
          <p class="np-artist">
            <OrgLogo v-if="org" :org="org" :height="17" />
            <span v-if="!org || org.name !== current.artist">{{ current.artist }}</span>
          </p>
        </div>

        <div v-if="inSheet" class="sheet-controls">
          <div class="sheet-progress"><span :style="{ transform: `scaleX(${progress})` }" /></div>
          <div class="sheet-buttons">
            <button class="icon-btn" type="button" aria-label="Previous" @click="prev"><Icon name="prev" :size="26" /></button>
            <button class="play-fab" type="button" :aria-label="state.playing ? 'Pause' : 'Play'" @click="toggle"><Icon :name="state.playing ? 'pause' : 'play'" :size="26" /></button>
            <button class="icon-btn" type="button" aria-label="Next" @click="next()"><Icon name="next" :size="26" /></button>
          </div>
        </div>

        <div class="np-metric">
          <strong class="mono">{{ current.metric }}</strong>
          <span>{{ current.metricLabel }}</span>
        </div>

        <p class="np-summary">{{ current.summary }}</p>

        <section v-if="diagram" class="card how">
          <h3>How it works</h3>
          <SystemDiagram :diagram="diagram" />
        </section>

        <section class="card lyrics">
          <h3>Lyrics</h3>
          <div ref="box" class="lines">
            <button v-for="(l, i) in current.lyrics" :key="i" type="button" class="line"
              :class="{ active: i === activeLine, past: i < activeLine }" @click="seekLine(i)">{{ l }}</button>
          </div>
        </section>

        <section class="card">
          <h3>Credits</h3>
          <p class="produced">Produced with</p>
          <div class="chips"><span v-for="c in current.credits" :key="c" class="chip">{{ c }}</span></div>
          <a v-if="current.link" class="btn btn-outline src" :href="current.link" target="_blank" rel="noopener">
            <Icon :name="isGitHub ? 'github' : 'external'" :size="17" /> {{ isGitHub ? 'Source on GitHub' : 'Read the paper' }}
          </a>
        </section>

        <section v-if="photosForTrack(current.id).length" class="card shots">
          <h3>From backstage</h3>
          <div class="shot-row" :class="{ one: photosForTrack(current.id).length === 1 }">
            <a v-for="p in photosForTrack(current.id).slice(0, 4)" :key="p.id" :href="`#/backstage/${p.id}`" class="shot" :title="p.title" @click="$emit('close')">
              <img :src="p.src" :alt="p.title" loading="lazy" />
            </a>
          </div>
          <p class="shot-cap">{{ photosForTrack(current.id)[0].caption }}</p>
        </section>

        <a class="card artist" href="#/notes" @click="$emit('close')">
          <div class="artist-photo"><img :src="profile.portrait" alt="" loading="lazy" width="720" height="720" /></div>
          <div class="artist-body">
            <h3>About the artist</h3>
            <strong>{{ profile.name }}</strong>
            <p>{{ profile.role }} · {{ profile.location }}. {{ profile.tagline }}</p>
            <span class="artist-more">Read the liner notes <Icon name="chevron" :size="15" /></span>
          </div>
        </a>

        <section class="card next">
          <h3>Next up</h3>
          <div class="next-row">
            <CoverArt class="next-cover" :seed="upNext.id" :hue="upNext.album.hue" />
            <div>
              <strong>{{ upNext.title }}</strong>
              <span>{{ upNext.artist }}</span>
            </div>
          </div>
        </section>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.np { padding: 16px; }
.np.sheet { max-width: 560px; margin: 0 auto; padding: 12px 20px 40px; }
.np-head { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.np-where { display: flex; flex-direction: column; font-size: 12.5px; }
.np-where span { color: var(--muted); }
.np-where a { font-weight: 700; font-size: 15px; }
.np-where a:hover { text-decoration: underline; }
.sheet .np-head { justify-content: center; text-align: center; position: relative; }
.sheet .np-head .icon-btn { position: absolute; left: 0; }
.np-share { margin-left: auto; }
.sheet .np-share { position: absolute; right: 0; }
.icon-btn {
  width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; color: var(--muted);
  transition: color .2s, background-color .2s, transform .15s;
}
.icon-btn:hover { color: var(--text); background: rgba(255,255,255,.06); }
.icon-btn:active { transform: scale(.92); }

.np-cover { position: relative; border-radius: 12px; overflow: hidden; }
.np-viz { position: absolute; left: 14px; right: 14px; bottom: 12px; height: 56px; opacity: .95; }
.np-title { margin: 16px 0 6px; }
.np-title h2 { font-size: 24px; font-weight: 700; letter-spacing: -0.025em; line-height: 1.15; }
.np-title h2 a:hover { text-decoration: underline; text-underline-offset: 3px; }
.np-title p { color: var(--muted); }
.np-artist { display: flex; align-items: center; gap: 8px; min-height: 22px; margin-top: 4px; }
.np-artist .org-logo { color: #d4d4d8; }
.np-metric { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin: 14px 0 8px; }
.np-metric strong { font-size: 34px; font-weight: 500; color: var(--accent); letter-spacing: -0.03em; line-height: 1; }
.np-metric span { color: var(--muted); font-size: 13.5px; }
.np-summary { color: #d4d4d8; font-size: 14.5px; margin-bottom: 16px; }

.card { background: var(--panel-2); border: 1px solid var(--line); border-radius: 12px; padding: 16px; }
.card + .card { margin-top: 10px; }
.card h3 { font-size: 15px; font-weight: 700; margin-bottom: 10px; }
.lyrics { background: linear-gradient(160deg, hsl(var(--hue) 90% 55% / .22), hsl(var(--hue) 90% 55% / .06)); border-color: hsl(var(--hue) 90% 60% / .24); }
.lines { max-height: 260px; overflow-y: auto; scroll-behavior: smooth; padding-right: 4px; }
.line {
  display: block; width: 100%; text-align: left; padding: 6px 0; font-size: 17px; font-weight: 700; line-height: 1.3;
  letter-spacing: -0.01em; color: rgba(255, 255, 255, .32); transition: color .4s, transform .4s var(--ease);
  transform-origin: left center;
}
.line.past { color: rgba(255, 255, 255, .55); }
.line.active { color: #fff; transform: scale(1.015); }
.line:hover { color: rgba(255, 255, 255, .85); }
.produced { color: var(--muted); font-size: 12.5px; margin-bottom: 8px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.src { margin-top: 14px; height: 38px; font-size: 13px; }
.next-row { display: flex; align-items: center; gap: 12px; }
.next-cover { width: 48px; border-radius: 6px; flex: none; }
.next-row strong { display: block; font-size: 14.5px; }
.next-row span { color: var(--muted); font-size: 13px; }

.sheet-controls { margin: 18px 0 6px; }
.sheet-progress { height: 4px; border-radius: 4px; background: rgba(255,255,255,.14); overflow: hidden; }
.sheet-progress span { display: block; height: 100%; background: var(--text); transform-origin: left; }
.sheet-buttons { display: flex; align-items: center; justify-content: center; gap: 28px; margin-top: 16px; }
.sheet-buttons .icon-btn { width: 52px; height: 52px; color: var(--text); }
.sheet-buttons .play-fab { width: 68px; height: 68px; }

.shot-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
.shot-row.one { grid-template-columns: 1fr; }
.shot { display: block; aspect-ratio: 1; border-radius: 8px; overflow: hidden; }
.shot-row.one .shot { aspect-ratio: 4 / 3; }
.shot img { width: 100%; height: 100%; object-fit: cover; transition: transform .5s var(--ease); }
.shot:hover img { transform: scale(1.05); }
.shot-cap { color: var(--muted); font-size: 13px; margin-top: 10px; }
.artist { display: block; padding: 0; overflow: hidden; margin-top: 10px; transition: background-color .25s, transform .25s var(--ease); }
.artist:hover { background: var(--panel-3); transform: translateY(-2px); }
.artist-photo { position: relative; height: 170px; overflow: hidden; }
.artist-photo img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; transition: transform .6s var(--ease); }
.artist-photo::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 45%, rgba(0, 0, 0, .55)); }
.artist:hover .artist-photo img { transform: scale(1.04); }
.artist-body { padding: 14px 16px 16px; }
.artist-body h3 { margin-bottom: 4px; }
.artist-body strong { display: block; font-size: 17px; }
.artist-body p { color: var(--muted); font-size: 13.5px; margin-top: 4px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.artist-more { display: inline-flex; align-items: center; gap: 4px; margin-top: 10px; font-size: 13px; font-weight: 600; }

.swap-enter-active { transition: opacity .35s var(--ease), transform .35s var(--ease); }
.swap-leave-active { transition: opacity .12s; }
.swap-enter-from { opacity: 0; transform: translateY(8px); }
.swap-leave-to { opacity: 0; }
</style>
