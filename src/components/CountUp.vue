<script setup>
// Counts a number like "5.03M" or "580 ms" up from zero, keeping its decimals and suffix.
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ value: { type: String, required: true }, ms: { type: Number, default: 1200 } })
const m = props.value.match(/^([\d.,]+)(.*)$/)
const target = m ? parseFloat(m[1].replace(/,/g, '')) : null
const decimals = m && m[1].includes('.') ? m[1].split('.')[1].length : 0
const suffix = m ? m[2] : ''
const shown = ref(target === null || matchMedia('(prefers-reduced-motion: reduce)').matches ? props.value : (0).toFixed(decimals) + suffix)

let raf = 0
onMounted(() => {
  if (shown.value === props.value) return
  const t0 = performance.now()
  const step = now => {
    const p = Math.min(1, (now - t0) / props.ms)
    const e = 1 - Math.pow(1 - p, 3)
    shown.value = p < 1 ? (target * e).toFixed(decimals) + suffix : props.value
    if (p < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template><span>{{ shown }}</span></template>
