<script setup>
// Generative cover art: stacked sine waves seeded by the track or album id,
// so every cover is different and always the same for the same id.
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'

const props = defineProps({
  seed: { type: String, required: true },
  hue: { type: Number, default: 18 },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  animated: { type: Boolean, default: false },
  playing: { type: Boolean, default: false }
})

function rng (str) {
  let h = 2166136261
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000 }
}

const params = computed(() => {
  const r = rng(props.seed)
  const lines = 9 + Math.floor(r() * 6)
  return {
    lines,
    freq: 1.2 + r() * 2.6,
    amp: 8 + r() * 14,
    twist: 0.2 + r() * 0.6,
    tilt: -20 + r() * 40,
    centre: 42 + r() * 22,
    hueShift: -14 + r() * 28,
    sun: { x: 20 + r() * 60, y: 18 + r() * 30, r: 10 + r() * 14 }
  }
})

const phase = ref(0)
let raf = 0
function tick () {
  phase.value += props.playing ? 0.035 : 0.008
  raf = requestAnimationFrame(tick)
}
onMounted(() => {
  if (props.animated && !matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))

const paths = computed(() => {
  const p = params.value
  const out = []
  for (let i = 0; i < p.lines; i++) {
    const k = i / (p.lines - 1)
    let d = ''
    for (let x = -4; x <= 104; x += 3) {
      const env = Math.sin((x / 100) * Math.PI)
      const y = p.centre + (k - 0.5) * 46 +
        Math.sin(x / 100 * Math.PI * 2 * p.freq + phase.value + k * p.twist * 6) * p.amp * env * (0.4 + k)
      d += (x === -4 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(2)
    }
    out.push({ d, k })
  }
  return out
})

const uid = computed(() => 'c' + props.seed.replace(/[^a-z0-9]/gi, ''))
const h = computed(() => props.hue + params.value.hueShift)
</script>

<template>
  <div class="cover" :class="{ 'is-playing': playing }">
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient :id="uid + 'bg'" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" :stop-color="`hsl(${h} 70% 22%)`" />
          <stop offset="1" stop-color="#0a0a0d" />
        </linearGradient>
        <radialGradient :id="uid + 'sun'">
          <stop offset="0" :stop-color="`hsl(${h + 20} 100% 70%)`" stop-opacity=".9" />
          <stop offset="1" :stop-color="`hsl(${h} 100% 60%)`" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" :fill="`url(#${uid}bg)`" />
      <circle :cx="params.sun.x" :cy="params.sun.y" :r="params.sun.r * 1.9" :fill="`url(#${uid}sun)`" />
      <g :transform="`rotate(${params.tilt} 50 50)`">
        <path v-for="(p, i) in paths" :key="i" :d="p.d" fill="none"
          :stroke="`hsl(${h + p.k * 30} 95% ${58 + p.k * 14}%)`"
          :stroke-opacity="0.18 + p.k * 0.75" :stroke-width="0.35 + p.k * 0.5" stroke-linecap="round" />
      </g>
    </svg>
    <div v-if="title" class="cover-text">
      <span class="cover-artist">Ansh Tandon</span>
      <span class="cover-title">{{ title }}</span>
      <span v-if="subtitle" class="cover-sub">{{ subtitle }}</span>
    </div>
  </div>
</template>

<style scoped>
.cover { position: relative; aspect-ratio: 1; overflow: hidden; border-radius: inherit; background: #0a0a0d; container-type: inline-size; }
.cover svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.cover-text {
  position: absolute; inset: auto 0 0 0; padding: 7cqw; display: flex; flex-direction: column; gap: 1.5cqw;
  color: #fff; text-shadow: 0 1px 12px rgba(0, 0, 0, .5);
  padding-top: 24cqw;
  background: linear-gradient(180deg, rgba(8, 8, 10, 0), rgba(8, 8, 10, .82) 70%);
}
.cover-artist { font-size: 5cqw; font-weight: 500; opacity: .75; letter-spacing: .02em; }
.cover-title { font-size: 11cqw; font-weight: 700; letter-spacing: -0.03em; line-height: .95; }
.cover-sub { font-size: 4.6cqw; opacity: .7; font-family: 'Geist Mono', monospace; }
</style>
