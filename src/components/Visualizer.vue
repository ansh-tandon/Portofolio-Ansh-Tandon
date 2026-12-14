<script setup>
// Frequency bars. Reads the synth's analyser when there is sound,
// and falls back to a gentle simulated spectrum when muted.
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { synth } from '../composables/useSynth.js'
import { usePlayer } from '../composables/usePlayer.js'

const props = defineProps({ bars: { type: Number, default: 32 }, gap: { type: Number, default: 2 } })
const { state } = usePlayer()
const canvas = ref(null)
let raf = 0
const levels = new Float32Array(props.bars)
let data = null

function draw (t) {
  const c = canvas.value
  if (!c) return
  const dpr = Math.min(2, devicePixelRatio || 1)
  const w = c.clientWidth, h = c.clientHeight
  if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr }
  const ctx = c.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const a = synth.analyser
  const live = state.playing && !state.muted && a
  if (live) {
    if (!data || data.length !== a.frequencyBinCount) data = new Uint8Array(a.frequencyBinCount)
    a.getByteFrequencyData(data)
  }
  const bw = (w - props.gap * (props.bars - 1)) / props.bars
  // hidden or not laid out yet: nothing to draw (a negative width makes roundRect throw)
  if (bw <= 0 || h <= 0) { raf = requestAnimationFrame(draw); return }
  for (let i = 0; i < props.bars; i++) {
    let target
    if (live) {
      const bin = Math.floor(Math.pow(i / props.bars, 1.6) * data.length * 0.7)
      target = data[bin] / 255
    } else if (state.playing) {
      target = 0.25 + 0.35 * Math.abs(Math.sin(t / 380 + i * 0.55) * Math.cos(t / 610 + i * 0.21))
    } else {
      target = 0.06
    }
    levels[i] += (target - levels[i]) * 0.18
    const bh = Math.max(2, levels[i] * h)
    ctx.fillStyle = `rgba(255, 106, 61, ${0.45 + levels[i] * 0.55})`
    ctx.beginPath()
    ctx.roundRect(i * (bw + props.gap), h - bh, bw, bh, Math.min(2, bw / 2))
    ctx.fill()
  }
  raf = requestAnimationFrame(draw)
}
onMounted(() => { raf = requestAnimationFrame(draw) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <canvas ref="canvas" class="viz" aria-hidden="true" />
</template>

<style scoped>
.viz { display: block; width: 100%; height: 100%; }
</style>
