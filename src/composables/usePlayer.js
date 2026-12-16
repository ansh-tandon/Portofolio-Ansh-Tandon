import { reactive, computed, watch } from 'vue'
import { albums, bonusAlbum } from '../data/portfolio.js'
import { playlists } from '../data/playlists.js'
import { synth } from './useSynth.js'

// One flat library of every track, each knowing its album.
// The hidden bonus track sits at the end of the library but out of the normal play order.
const queue = [...albums, bonusAlbum].flatMap(album =>
  album.tracks.map((t, i) => ({ ...t, album, number: i + 1 }))
)
const allOrder = queue.map((t, i) => (t.album.hidden ? -1 : i)).filter(i => i >= 0)
export const allTrackIds = queue.filter(t => !t.album.hidden).map(t => t.id)
const SECONDS_PER_LINE = 4.5
const durationOf = t => Math.max(12, t.lyrics.length * SECONDS_PER_LINE)

const state = reactive({
  index: 0,          // index into `queue`
  order: allOrder,   // what plays next: the whole library, or a playlist
  orderName: '',     // name of the playlist being played, if any
  playing: false,
  elapsed: 0,
  muted: false,
  sheetOpen: false,  // the full-screen now-playing sheet on phones
  view: parseHash()
})

function parseHash () {
  const h = (location.hash || '').replace(/^#\/?/, '')
  const [kind, id] = h.split('/')
  if (kind === 'album' && albums.some(a => a.id === id)) return { name: 'album', id }
  if (kind === 'playlist') return playlists.some(p => p.id === id) ? { name: 'playlist', id } : { name: 'playlists' }
  if (kind === 'ask') return { name: 'ask' }
  if (kind === 'match') return { name: 'match' }
  if (kind === 'writing') return { name: 'writing' }
  if (kind === 'track' && allTrackIds.includes(id)) return { name: 'track', id }
  if (kind === 'tour') return { name: 'tour' }
  if (kind === 'publications') return { name: 'publications', id: id || '' }
  if (kind === 'wrapped') return { name: 'wrapped' }
  if (kind === 'backstage') return { name: 'backstage', id: id || '' }
  if (kind === 'presskit') return { name: 'presskit' }
  if (kind === 'notes') return { name: 'notes' }
  if (kind === 'contact') return { name: 'contact' }
  return { name: 'home' }
}
window.addEventListener('hashchange', () => {
  const was = state.view.name
  state.view = parseHash()
  // opening a photo in Backstage changes the hash but not the page
  if (!(was === 'backstage' && state.view.name === 'backstage')) document.querySelector('[data-scroll-main]')?.scrollTo({ top: 0 })
})

const indexOfId = id => queue.findIndex(t => t.id === id)
export const trackById = id => queue[indexOfId(id)]
const current = computed(() => queue[state.index])
const duration = computed(() => durationOf(current.value))
const progress = computed(() => Math.min(1, state.elapsed / duration.value))
const activeLine = computed(() => {
  const n = current.value.lyrics.length
  return Math.min(n - 1, Math.floor(state.elapsed / (duration.value / n)))
})
const position = computed(() => Math.max(0, state.order.indexOf(state.index)))
const upNext = computed(() => queue[state.order[(position.value + 1) % state.order.length]])

let raf = 0
let last = 0
function loop (now) {
  if (!state.playing) return
  const dt = (now - last) / 1000
  last = now
  state.elapsed += Math.min(dt, 0.25)
  if (state.elapsed >= duration.value) next(true)
  raf = requestAnimationFrame(loop)
}

function play () {
  if (state.playing) return
  state.playing = true
  last = performance.now()
  raf = requestAnimationFrame(loop)
  synth.start(state.index, state.muted)
}
function pause () {
  state.playing = false
  cancelAnimationFrame(raf)
  synth.stop()
}
function toggle () { state.playing ? pause() : play() }

function jumpTo (i) {
  state.index = i
  state.elapsed = 0
  if (state.playing) synth.change(i)
  else play()
}
function useOrder (ids, name = '') {
  state.order = ids ? ids.map(indexOfId).filter(i => i >= 0) : allOrder
  state.orderName = ids ? name : ''
}

// Play a track. `context` is an optional list of track ids (a playlist) to keep playing through.
function playTrack (id, context = null, contextName = '') {
  const i = indexOfId(id)
  if (i < 0) return
  if (context) useOrder(context, contextName)
  else if (!state.order.includes(i)) useOrder(null)
  if (i === state.index) { toggle(); return }
  jumpTo(i)
}
function playAlbum (albumId) {
  const i = queue.findIndex(t => t.album.id === albumId)
  if (i < 0) return
  useOrder(null)
  if (current.value.album.id === albumId && state.playing) return
  jumpTo(i)
}
function playPlaylist (ids, name, startId = ids[0]) {
  useOrder(ids, name)
  jumpTo(indexOfId(startId))
}
function next (auto = false) {
  state.index = state.order[(position.value + 1) % state.order.length]
  state.elapsed = 0
  if (state.playing) synth.change(state.index)
  else if (!auto) synth.idle()
}
function prev () {
  if (state.elapsed > 3) { state.elapsed = 0; return }
  const n = state.order.length
  state.index = state.order[(position.value - 1 + n) % n]
  state.elapsed = 0
  if (state.playing) synth.change(state.index)
}
function seek (fraction) {
  state.elapsed = Math.max(0, Math.min(0.999, fraction)) * duration.value
}
function seekLine (i) {
  state.elapsed = (i / current.value.lyrics.length) * duration.value + 0.05
}
function toggleMute () {
  state.muted = !state.muted
  synth.setMuted(state.muted)
}

watch(() => state.sheetOpen, open => { document.body.style.overflow = open ? 'hidden' : '' })

export function usePlayer () {
  return {
    state, queue, current, duration, progress, activeLine, upNext,
    play, pause, toggle, playTrack, playAlbum, playPlaylist, next, prev, seek, seekLine, toggleMute,
    isCurrent: id => current.value.id === id,
    trackById
  }
}

export function formatTime (s) {
  s = Math.max(0, Math.floor(s))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
