<script setup>
import { usePlayer } from '../composables/usePlayer.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'

defineProps({
  tracks: { type: Array, required: true },
  showAlbum: { type: Boolean, default: false },
  header: { type: Boolean, default: true },
  context: { type: Array, default: null },
  contextName: { type: String, default: '' }
})
const { state, playTrack, isCurrent } = usePlayer()
</script>

<template>
  <div class="tracks" role="list">
    <div v-if="header" class="row head" aria-hidden="true">
      <span class="c-num">#</span>
      <span>Title</span>
      <span class="c-sum">{{ showAlbum ? 'Album' : 'About' }}</span>
      <span class="c-metric"><Icon name="clock" :size="16" /></span>
    </div>
    <button
      v-for="(t, i) in tracks" :key="t.id" type="button" role="listitem"
      class="row" :class="{ current: isCurrent(t.id), playing: isCurrent(t.id) && state.playing }"
      :style="{ '--d': i * 40 + 'ms' }"
      :aria-label="`${isCurrent(t.id) && state.playing ? 'Pause' : 'Play'} ${t.title} by ${t.artist}`"
      @click="playTrack(t.id, context, contextName)">
      <span class="c-num">
        <span class="num mono">{{ i + 1 }}</span>
        <span class="eq" aria-hidden="true"><i /><i /><i /></span>
        <span class="hover-icon"><Icon :name="isCurrent(t.id) && state.playing ? 'pause' : 'play'" :size="16" /></span>
      </span>
      <span class="c-title">
        <CoverArt class="mini" :seed="t.id" :hue="t.album.hue" />
        <span class="tt">
          <span class="name">{{ t.title }}</span>
          <span class="artist">{{ t.artist }}</span>
        </span>
      </span>
      <span class="c-sum">{{ showAlbum ? t.album.title : t.summary }}</span>
      <span class="c-metric mono">{{ t.metric }}</span>
    </button>
  </div>
</template>

<style scoped>
.tracks { display: grid; }
.row {
  display: grid; grid-template-columns: 40px minmax(0, 1.2fr) minmax(0, 1.4fr) 96px; align-items: center; gap: 16px;
  padding: 8px 14px; border-radius: 10px; text-align: left; width: 100%;
  transition: background-color .18s;
  animation: rise .5s var(--ease) both; animation-delay: var(--d);
}
.row:not(.head):hover { background: rgba(255, 255, 255, .055); }
.row.current { background: rgba(255, 106, 61, .07); }
.head {
  color: var(--faint); font-size: 12.5px; font-weight: 600; padding-bottom: 10px; margin-bottom: 6px;
  border-bottom: 1px solid var(--line); border-radius: 0; animation: none;
}
.c-num { position: relative; display: grid; place-items: center; height: 40px; color: var(--muted); }
.c-num > * { grid-area: 1 / 1; }
.hover-icon, .eq { opacity: 0; }
.row:hover .num, .row:hover .eq { opacity: 0; }
.row:hover .hover-icon { opacity: 1; color: var(--text); }
.row.playing .num { opacity: 0; }
.row.playing:not(:hover) .eq { opacity: 1; }
.row.current .num { color: var(--accent); }
.eq { display: flex; align-items: flex-end; gap: 2px; height: 14px; }
.eq i { width: 3px; background: var(--accent); border-radius: 1px; animation: bar .8s ease-in-out infinite alternate; }
.eq i:nth-child(2) { animation-delay: -.4s; }
.eq i:nth-child(3) { animation-delay: -.2s; }
@keyframes bar { from { height: 3px; } to { height: 14px; } }

.c-title { display: flex; align-items: center; gap: 12px; min-width: 0; }
.mini { width: 44px; border-radius: 6px; flex: none; }
.tt { display: flex; flex-direction: column; min-width: 0; }
.name { font-weight: 600; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row.current .name { color: var(--accent); }
.artist { color: var(--muted); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.c-sum { color: var(--muted); font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.c-metric { justify-self: end; color: var(--muted); font-size: 13px; display: flex; }
.row.current .c-metric { color: var(--text); }

@media (max-width: 980px) {
  .row { grid-template-columns: 32px minmax(0, 1fr) 84px; }
  .c-sum { display: none; }
}
@media (max-width: 520px) {
  .row { grid-template-columns: minmax(0, 1fr) auto; padding: 8px 6px; gap: 12px; }
  .c-num { display: none; }
}
</style>
