// A tiny generative synth: a soft pad, a bass note and a slow arpeggio per track.
// Everything is made in the browser with Web Audio; no audio files.

const CHORDS = [
  [57, 60, 64, 67, 71], // Am9
  [53, 57, 60, 64, 71], // Fmaj7#11
  [48, 55, 59, 62, 64], // Cmaj9
  [52, 55, 59, 62, 66], // Em9
  [50, 53, 57, 60, 64], // Dm9
  [55, 59, 62, 66, 69], // Gmaj9
  [58, 62, 65, 69, 72]  // Bbmaj7
]
const PATTERN = [0, 2, 4, 3, 1, 4, 2, 3]
const VOLUME = 0.32
const hz = m => 440 * Math.pow(2, (m - 69) / 12)

let ctx = null
let master, analyser, padBus, delay
let pad = []
let timer = 0
let step = 0
let chord = CHORDS[0]
let muted = false
let nextNoteTime = 0

function init () {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return false
  ctx = new Ctx()
  master = ctx.createGain()
  master.gain.value = 0
  const comp = ctx.createDynamicsCompressor()
  analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.8
  master.connect(comp).connect(analyser).connect(ctx.destination)

  padBus = ctx.createBiquadFilter()
  padBus.type = 'lowpass'
  padBus.frequency.value = 900
  padBus.Q.value = 0.7
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.08
  lfoGain.gain.value = 400
  lfo.connect(lfoGain).connect(padBus.frequency)
  lfo.start()
  padBus.connect(master)

  delay = ctx.createDelay(1)
  delay.delayTime.value = 0.375
  const fb = ctx.createGain()
  fb.gain.value = 0.35
  const wet = ctx.createGain()
  wet.gain.value = 0.3
  delay.connect(fb).connect(delay)
  delay.connect(wet).connect(master)
  return true
}

function buildPad (notes) {
  const t = ctx.currentTime
  const voices = []
  notes.slice(0, 4).forEach(n => {
    ;[-7, 7].forEach(cents => {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = hz(n - 12)
      o.detune.value = cents
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.018, t + 1.6)
      o.connect(g).connect(padBus)
      o.start()
      voices.push({ o, g })
    })
  })
  const b = ctx.createOscillator()
  b.type = 'sine'
  b.frequency.value = hz(notes[0] - 24)
  const bg = ctx.createGain()
  bg.gain.setValueAtTime(0, t)
  bg.gain.linearRampToValueAtTime(0.09, t + 1.2)
  b.connect(bg).connect(master)
  b.start()
  voices.push({ o: b, g: bg })
  return voices
}

function releasePad (voices, secs = 1.2) {
  const t = ctx.currentTime
  voices.forEach(({ o, g }) => {
    g.gain.cancelScheduledValues(t)
    g.gain.setValueAtTime(g.gain.value, t)
    g.gain.linearRampToValueAtTime(0, t + secs)
    o.stop(t + secs + 0.05)
  })
}

function pluck (note, time) {
  const o = ctx.createOscillator()
  o.type = 'triangle'
  o.frequency.value = hz(note + 12)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, time)
  g.gain.linearRampToValueAtTime(0.07, time + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0008, time + 0.9)
  o.connect(g)
  g.connect(master)
  g.connect(delay)
  o.start(time)
  o.stop(time + 1)
}

function schedule () {
  const beat = 0.375 // eighth notes at 80 bpm
  while (nextNoteTime < ctx.currentTime + 0.2) {
    if (step % 8 !== 7) pluck(chord[PATTERN[step % PATTERN.length]], nextNoteTime)
    nextNoteTime += beat
    step++
  }
}

export const synth = {
  get analyser () { return analyser },
  get running () { return !!ctx && ctx.state === 'running' && timer !== 0 },
  start (index, isMuted) {
    muted = isMuted
    if (!ctx && !init()) return
    ctx.resume()
    chord = CHORDS[index % CHORDS.length]
    releasePad(pad, 0.3)
    pad = buildPad(chord)
    step = 0
    nextNoteTime = ctx.currentTime + 0.1
    clearInterval(timer)
    timer = setInterval(schedule, 50)
    const t = ctx.currentTime
    master.gain.cancelScheduledValues(t)
    master.gain.setValueAtTime(master.gain.value, t)
    master.gain.linearRampToValueAtTime(muted ? 0 : VOLUME, t + 0.6)
  },
  change (index) {
    if (!ctx) return
    chord = CHORDS[index % CHORDS.length]
    releasePad(pad, 1.5)
    pad = buildPad(chord)
  },
  stop () {
    if (!ctx) return
    clearInterval(timer)
    timer = 0
    const t = ctx.currentTime
    master.gain.cancelScheduledValues(t)
    master.gain.setValueAtTime(master.gain.value, t)
    master.gain.linearRampToValueAtTime(0, t + 0.4)
    releasePad(pad, 0.5)
    pad = []
  },
  idle () {},
  // turn the music down while the AI is talking
  duck (on) {
    if (!ctx || !timer || muted) return
    const t = ctx.currentTime
    master.gain.cancelScheduledValues(t)
    master.gain.setValueAtTime(master.gain.value, t)
    master.gain.linearRampToValueAtTime(on ? VOLUME * 0.2 : VOLUME, t + 0.35)
  },
  setMuted (m) {
    muted = m
    if (!ctx) return
    const t = ctx.currentTime
    master.gain.cancelScheduledValues(t)
    master.gain.setValueAtTime(master.gain.value, t)
    master.gain.linearRampToValueAtTime(m || !timer ? 0 : VOLUME, t + 0.3)
  }
}
