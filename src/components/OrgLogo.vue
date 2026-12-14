<script setup>
import { computed } from 'vue'

// Two looks:
//  default - one-colour logo (the file is a CSS mask), takes the text colour, fits the dark page
//  tile    - the real brand colours on a white tile, fitted inside a fixed box
const props = defineProps({
  org: { type: Object, required: true },
  height: { type: Number, default: 20 },
  tile: { type: Boolean, default: false },
  // tile only: fill the parent's width (2.6 : 1) instead of a fixed size
  fluid: { type: Boolean, default: false }
})
const maskStyle = computed(() => {
  const h = Math.round(props.height * (props.org.scale || 1))
  return {
    height: h + 'px',
    width: Math.round(h * props.org.ratio) + 'px',
    WebkitMaskImage: `url(${props.org.logo})`,
    maskImage: `url(${props.org.logo})`
  }
})
// tile: the logo fills at most 74% of the tile's height and 82% of its width
const imgStyle = computed(() => {
  const maxH = props.height * 0.74
  const maxW = props.height * 2.6 * 0.82
  const r = props.org.colorRatio
  const h = Math.min(maxH, maxW / r)
  return { height: h.toFixed(1) + 'px', width: (h * r).toFixed(1) + 'px' }
})
</script>

<template>
  <span v-if="tile && fluid" class="org-tile fluid">
    <img :src="org.color" :alt="org.name" loading="lazy" decoding="async" />
  </span>
  <span v-else-if="tile" class="org-tile" :style="{ height: height + 'px', width: Math.round(height * 2.6) + 'px' }">
    <img :src="org.color" :alt="org.name" :style="imgStyle" loading="lazy" decoding="async" />
  </span>
  <span v-else class="org-logo" role="img" :aria-label="org.name" :style="maskStyle" />
</template>

<style scoped>
.org-logo {
  display: inline-block; flex: none; background-color: currentColor; vertical-align: middle;
  -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
  -webkit-mask-position: center; mask-position: center;
  -webkit-mask-size: contain; mask-size: contain;
}
.org-tile {
  display: inline-flex; flex: none; align-items: center; justify-content: center;
  background: #fff; border-radius: 10px;
}
.org-tile img { display: block; }
.org-tile.fluid { width: 100%; aspect-ratio: 2.6; }
.org-tile.fluid img { width: 82%; height: 74%; object-fit: contain; }
</style>
