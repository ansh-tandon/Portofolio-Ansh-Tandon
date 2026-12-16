// Generative cover art: stacked sine waves seeded by the track or album id, so every cover is
// different and always the same for the same id. Pure maths, shared by CoverArt.vue and scripts/og.mjs.

function rng (str) {
  let h = 2166136261
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000 }
}

export function coverParams (seed) {
  const r = rng(seed)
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
}

export function coverPaths (p, phase = 0) {
  const out = []
  for (let i = 0; i < p.lines; i++) {
    const k = i / (p.lines - 1)
    let d = ''
    for (let x = -4; x <= 104; x += 3) {
      const env = Math.sin((x / 100) * Math.PI)
      const y = p.centre + (k - 0.5) * 46 +
        Math.sin(x / 100 * Math.PI * 2 * p.freq + phase + k * p.twist * 6) * p.amp * env * (0.4 + k)
      d += (x === -4 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(2)
    }
    out.push({ d, k })
  }
  return out
}
