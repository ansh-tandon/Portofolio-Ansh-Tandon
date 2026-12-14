<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { backstage } from '../data/backstage.js'
import { usePlayer } from '../composables/usePlayer.js'
import Icon from './Icon.vue'

// `id` opens that photo in the viewer (#/backstage/ibm-think), so a single photo can be linked to
const props = defineProps({ id: { type: String, default: '' } })
const { playTrack, trackById, isCurrent, state: player } = usePlayer()

const openIndex = computed(() => backstage.findIndex(p => p.id === props.id))
const open = computed(() => backstage[openIndex.value])
const closeBtn = ref(null)

const go = id => { location.hash = id ? `#/backstage/${id}` : '#/backstage' }
const step = d => go(backstage[(openIndex.value + d + backstage.length) % backstage.length].id)

function onKey (e) {
  if (!open.value) return
  if (e.key === 'Escape') { e.stopPropagation(); go('') }
  else if (e.key === 'ArrowRight') step(1)
  else if (e.key === 'ArrowLeft') step(-1)
}
watch(open, v => { if (v) nextTick(() => closeBtn.value?.focus()) })
onMounted(() => { addEventListener('keydown', onKey, true); if (open.value) nextTick(() => closeBtn.value?.focus()) })
onBeforeUnmount(() => removeEventListener('keydown', onKey, true))
</script>

<template>
  <div class="backstage">
    <section class="head">
      <h1 class="rise">Backstage</h1>
      <p class="lede rise" style="--d:60ms">
        Photos from the road: the offices, the hackathon, the certificates. Tap one to look closer; the ones with a track will play it.
      </p>
    </section>

    <div class="wall">
      <figure v-for="(p, i) in backstage" :key="p.id" class="shot rise" :style="{ '--d': 80 + i * 50 + 'ms' }">
        <button type="button" class="frame" :aria-label="`Open photo: ${p.title}`" @click="go(p.id)">
          <img :src="p.src" :width="p.w" :height="p.h" :alt="p.title + '. ' + p.caption" loading="lazy" decoding="async" />
        </button>
        <figcaption>
          <strong>{{ p.title }}</strong>
          <span class="when">{{ p.when }} · {{ p.where }}</span>
          <button v-if="p.track" type="button" class="chip play-chip" :class="{ on: isCurrent(p.track) && player.playing }" @click="playTrack(p.track)">
            <Icon :name="isCurrent(p.track) && player.playing ? 'pause' : 'play'" :size="12" /> {{ trackById(p.track).title }}
          </button>
        </figcaption>
      </figure>
    </div>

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
                <span class="count mono">{{ openIndex + 1 }} / {{ backstage.length }}</span>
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
.backstage { padding-bottom: 48px; }
.head { padding: clamp(28px, 3.6vw, 48px) clamp(20px, 3vw, 40px) 22px; }
h1 { font-size: clamp(36px, 4.8vw, 64px); font-weight: 800; letter-spacing: -0.045em; line-height: 1; }
.lede { color: var(--muted); font-size: 16px; max-width: 60ch; margin-top: 12px; }

/* masonry by columns: every photo keeps its own shape */
.wall { columns: 3 240px; column-gap: 14px; padding: 0 clamp(20px, 3vw, 40px); }
.shot { break-inside: avoid; margin: 0 0 18px; }
.frame { display: block; width: 100%; border-radius: 12px; overflow: hidden; background: var(--panel-2); cursor: zoom-in; }
.frame img { width: 100%; height: auto; transition: transform .6s var(--ease), filter .4s; filter: saturate(.92); }
.frame:hover img, .frame:focus-visible img { transform: scale(1.035); filter: saturate(1.05); }
figcaption { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 2px 0; }
figcaption strong { font-size: 15px; font-weight: 700; }
.when { color: var(--muted); font-size: 13px; }
.play-chip { margin-top: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; height: 28px; font-size: 12.5px; }
.play-chip:hover { background: var(--panel-3); color: var(--text); }
.play-chip.on { color: var(--accent); }

.viewer {
  position: fixed; inset: 0; z-index: 80; display: grid; grid-template-columns: 64px minmax(0, 1fr) 64px; align-items: center;
  background: rgba(6, 6, 8, .94); padding: 24px 12px;
}
.vfig { margin: 0; display: grid; grid-template-columns: minmax(0, auto) minmax(220px, 320px); gap: 28px; align-items: end; justify-content: center; max-height: calc(100dvh - 48px); }
.vfig img { max-width: 100%; max-height: calc(100dvh - 48px); width: auto; height: auto; border-radius: 12px; object-fit: contain; }
.vfig figcaption { padding: 0 0 6px; gap: 6px; }
.vfig strong { font-size: 22px; letter-spacing: -0.02em; line-height: 1.2; }
.vfig p { color: #d4d4d8; font-size: 15px; margin-top: 6px; }
.vplay { margin-top: 14px; height: 40px; font-size: 13.5px; }
.count { color: var(--faint); font-size: 12px; margin-top: 14px; }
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
