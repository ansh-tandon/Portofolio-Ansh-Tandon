<script setup>
import { computed } from 'vue'
import { usePlayer } from '../composables/usePlayer.js'
import CoverArt from './CoverArt.vue'
import TrackList from './TrackList.vue'
import Icon from './Icon.vue'

const props = defineProps({ album: { type: Object, required: true } })
const { state, queue, current, toggle, playAlbum } = usePlayer()
const tracks = computed(() => queue.filter(t => t.album.id === props.album.id))
const isPlayingThis = computed(() => state.playing && current.value.album.id === props.album.id)
const tint = computed(() => `hsl(${props.album.hue} 80% 55% / .22)`)
</script>

<template>
  <div class="album">
    <section class="hero" :style="{ '--tint': tint }">
      <div class="cover rise"><CoverArt :seed="album.id" :hue="album.hue" :title="album.title" :subtitle="album.years" /></div>
      <div class="info">
        <p class="kind rise" style="--d:60ms">{{ album.kind }}</p>
        <h1 class="rise" style="--d:100ms">{{ album.title }}</h1>
        <p class="blurb rise" style="--d:140ms">{{ album.blurb }}</p>
        <p class="meta rise" style="--d:180ms"><strong>Ansh Tandon</strong> · {{ album.years }} · {{ album.tracks.length }} tracks</p>
      </div>
    </section>

    <div class="body">
      <div class="actions">
        <button class="play-fab" type="button" :aria-label="isPlayingThis ? 'Pause' : `Play ${album.title}`"
          @click="isPlayingThis ? toggle() : playAlbum(album.id)">
          <Icon :name="isPlayingThis ? 'pause' : 'play'" :size="24" />
        </button>
        <span class="hint">Pick any track to hear it and read its lyrics.</span>
      </div>
      <TrackList :tracks="tracks" />
    </div>
  </div>
</template>

<style scoped>
.hero {
  display: grid; grid-template-columns: clamp(170px, 18vw, 232px) minmax(0, 1fr); gap: clamp(20px, 3vw, 32px); align-items: end;
  padding: clamp(28px, 4vw, 56px) clamp(20px, 3vw, 40px) 28px;
  background: linear-gradient(180deg, var(--tint), transparent 90%);
}
.cover { border-radius: 10px; overflow: hidden; box-shadow: 0 24px 60px -20px rgba(0, 0, 0, .8); }
.info { min-width: 0; }
.kind { font-size: 13px; font-weight: 600; }
h1 { font-size: clamp(40px, 5.4vw, 80px); overflow-wrap: anywhere; font-weight: 800; letter-spacing: -0.045em; line-height: .95; margin: 6px 0 14px; }
.blurb { color: var(--muted); max-width: 60ch; }
.meta { margin-top: 10px; font-size: 14px; color: var(--muted); }
.meta strong { color: var(--text); }
.body { padding: 8px clamp(12px, 2.4vw, 28px) 48px; }
.actions { display: flex; align-items: center; gap: 16px; padding: 12px 14px 24px; }
.hint { color: var(--muted); font-size: 13.5px; }
@media (max-width: 640px) {
  .hero { grid-template-columns: 1fr; }
  .cover { width: min(220px, 64%); }
}
</style>
