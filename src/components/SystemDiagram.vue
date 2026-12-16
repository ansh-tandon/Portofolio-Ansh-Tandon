<script setup>
import { computed } from 'vue'
import { usePlayer } from '../composables/usePlayer.js'

// A pipeline that lights up step by step as the track plays. Click a step to jump there.
// `trackId` is for pages about one track: the diagram stays unlit until that track is the one playing.
const props = defineProps({ diagram: { type: Object, required: true }, trackId: { type: String, default: '' } })
const { state, progress, current, seekLine, playTrack } = usePlayer()
const live = computed(() => !props.trackId || current.value.id === props.trackId)

const n = computed(() => props.diagram.nodes.length)
const active = computed(() => !live.value ? -1 : Math.min(n.value - 1, Math.floor(progress.value * n.value)))
function jump (i) {
  if (!live.value) playTrack(props.trackId)
  const lines = current.value.lyrics.length
  seekLine(Math.min(lines - 1, Math.round((i / n.value) * lines)))
}
</script>

<template>
  <ol class="flow" :class="{ playing: state.playing && live }">
    <li v-for="(node, i) in diagram.nodes" :key="node.label" class="step"
      :class="{ on: i === active, past: i < active }">
      <button type="button" class="step-btn" :aria-current="i === active ? 'step' : undefined" @click="jump(i)">
        <span class="dot" aria-hidden="true" />
        <span class="step-text">
          <strong>{{ node.label }}</strong>
          <span>{{ node.sub }}</span>
        </span>
      </button>
    </li>
  </ol>
  <p v-if="diagram.loop" class="loop">↺ {{ diagram.loop }}</p>
</template>

<style scoped>
.flow { list-style: none; margin: 0; padding: 0; }
.step { position: relative; }
/* the wire between two steps; a pulse runs down the active one while playing */
.step:not(:last-child)::before {
  content: ''; position: absolute; left: 11px; top: 26px; bottom: -6px; width: 2px; border-radius: 1px;
  background: rgba(255, 255, 255, .1);
}
.step.past:not(:last-child)::before { background: rgba(255, 255, 255, .45); }
.step.on:not(:last-child)::after {
  content: ''; position: absolute; left: 10px; top: 26px; width: 4px; height: 10px; border-radius: 2px;
  background: var(--accent); opacity: 0;
}
.playing .step.on:not(:last-child)::after { animation: packet 1.1s ease-in infinite; }
@keyframes packet { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(26px); opacity: 0; } }

.step-btn {
  display: flex; gap: 12px; align-items: flex-start; width: 100%; padding: 6px 4px; border: 0; background: none;
  color: inherit; font: inherit; text-align: left; cursor: pointer; border-radius: 8px;
}
.step-btn:hover strong { color: var(--text); }
.dot {
  flex: none; width: 16px; height: 16px; margin: 2px 0 0 4px; border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, .25); background: var(--panel-2); transition: background-color .3s, border-color .3s, box-shadow .3s;
}
.past .dot { border-color: rgba(255, 255, 255, .7); background: rgba(255, 255, 255, .7); }
.on .dot { border-color: var(--accent); background: var(--accent); box-shadow: 0 0 0 4px rgba(255, 106, 61, .22); }
.step-text { display: flex; flex-direction: column; min-width: 0; }
.step-text strong { font-size: 14px; font-weight: 600; color: var(--muted); transition: color .3s; }
.past .step-text strong, .on .step-text strong { color: var(--text); }
.step-text span { font-size: 12.5px; color: var(--muted); line-height: 1.4; }
.on .step-text span { color: #d4d4d8; }
.loop { margin-top: 8px; padding-left: 32px; font-size: 12.5px; color: var(--muted); }
@media (prefers-reduced-motion: reduce) { .playing .step.on:not(:last-child)::after { animation: none; } }
</style>
