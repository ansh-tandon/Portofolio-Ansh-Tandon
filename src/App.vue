<script setup>
import { computed, onMounted, onBeforeUnmount, watchEffect } from 'vue'
import { albums, profile } from './data/portfolio.js'
import { usePlayer } from './composables/usePlayer.js'
import { egg, feedKey } from './composables/useEgg.js'
import { openEgg } from './composables/openEgg.js'
import Sidebar from './components/Sidebar.vue'
import MobileNav from './components/MobileNav.vue'
import HomeView from './components/HomeView.vue'
import AlbumView from './components/AlbumView.vue'
import LinerNotes from './components/LinerNotes.vue'
import ContactView from './components/ContactView.vue'
import AskView from './components/AskView.vue'
import PlaylistView from './components/PlaylistView.vue'
import MatchView from './components/MatchView.vue'
import BackstageView from './components/BackstageView.vue'
import WritingView from './components/WritingView.vue'
import PressKit from './components/PressKit.vue'
import PublicationsView from './components/PublicationsView.vue'
import WrappedView from './components/WrappedView.vue'
import TourView from './components/TourView.vue'
import TrackView from './components/TrackView.vue'
import NowPlaying from './components/NowPlaying.vue'
import EggTerminal from './components/EggTerminal.vue'
import PlayerBar from './components/PlayerBar.vue'
import CommandPalette from './components/CommandPalette.vue'
import { palette, openPalette } from './composables/usePalette.js'

const { state, current, toggle, next, prev } = usePlayer()
const album = computed(() => albums.find(a => a.id === state.view.id))
const viewKey = computed(() => state.view.name === 'backstage' ? 'backstage' : state.view.name + (state.view.id || ''))

watchEffect(() => {
  document.title = state.playing
    ? `▶ ${current.value.title} · ${profile.name}`
    : `${profile.name} · ${profile.role}`
})

// Space plays and pauses, N and P skip, like any player.
function onKey (e) {
  const tag = (e.target.tagName || '').toLowerCase()
  const field = ['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable
  // Ctrl/Cmd + K, or "/" outside a text field, opens skill search
  if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); palette.open ? (palette.open = false) : openPalette(); return }
  if (e.key === '/' && !field && !palette.open) { e.preventDefault(); openPalette(); return }
  if (palette.open) return
  // the easter egg listens everywhere, even while typing in a field
  if (!e.metaKey && !e.ctrlKey && !e.altKey) {
    const egged = feedKey(e.key)
    if (egged === 'unlocked') { openEgg(); return }
    if (egged === 'typing') { if (e.code === 'Space' && !field) e.preventDefault(); return }
  }
  if (['input', 'textarea', 'select', 'button', 'a'].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === 'Space') { e.preventDefault(); toggle() }
  else if (e.key === 'n' || e.key === 'N') next()
  else if (e.key === 'p' || e.key === 'P') prev()
  else if (e.key === 'Escape') state.sheetOpen = false
}
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => removeEventListener('keydown', onKey))
</script>

<template>
  <div class="app" :style="{ '--hue': current.album.hue, '--amb': state.playing ? 0.26 : 0.12 }">
    <Sidebar class="area-side" />

    <main class="area-main" data-scroll-main>
      <MobileNav />
      <Transition name="view" mode="out-in">
        <HomeView v-if="state.view.name === 'home'" :key="viewKey" />
        <AlbumView v-else-if="state.view.name === 'album' && album" :key="viewKey" :album="album" />
        <LinerNotes v-else-if="state.view.name === 'notes'" :key="viewKey" />
        <ContactView v-else-if="state.view.name === 'contact'" :key="viewKey" />
        <AskView v-else-if="state.view.name === 'ask'" :key="viewKey" />
        <HomeView v-else-if="state.view.name === 'wrapped' || state.view.name === 'tour'" key="home" />
        <TrackView v-else-if="state.view.name === 'track'" :key="viewKey" :id="state.view.id" />
        <WritingView v-else-if="state.view.name === 'writing'" :key="viewKey" />
        <PressKit v-else-if="state.view.name === 'presskit'" :key="viewKey" />
        <PublicationsView v-else-if="state.view.name === 'publications'" :key="viewKey" :id="state.view.id" />
        <BackstageView v-else-if="state.view.name === 'backstage'" :key="viewKey" :id="state.view.id || ''" />
        <MatchView v-else-if="state.view.name === 'match'" :key="viewKey" />
        <PlaylistView v-else-if="state.view.name === 'playlist' || state.view.name === 'playlists'" :key="viewKey" :id="state.view.id || ''" />
      </Transition>
    </main>

    <aside class="area-now" aria-label="Now playing">
      <NowPlaying />
    </aside>

    <PlayerBar class="area-player" />

    <WrappedView v-if="state.view.name === 'wrapped'" />
    <TourView v-if="state.view.name === 'tour'" />
    <CommandPalette v-if="palette.open" />
    <EggTerminal v-if="egg.open" />

    <Transition name="sheet">
      <div v-if="state.sheetOpen" class="sheet" role="dialog" aria-modal="true" aria-label="Now playing">
        <NowPlaying in-sheet @close="state.sheetOpen = false" />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.app {
  height: 100dvh;
  display: grid;
  grid-template-columns: 264px minmax(0, 1fr) 360px;
  grid-template-rows: minmax(0, 1fr) var(--player-h);
  grid-template-areas: 'side main now' 'player player player';
  gap: 8px;
  padding: 8px 8px 0;
  /* the whole app breathes in the colour of the playing album */
  transition: --hue 1.6s var(--ease), --amb 1.2s var(--ease);
  background: radial-gradient(70% 45% at 50% 0%, hsl(var(--hue) 85% 50% / calc(var(--amb) * .55)), transparent 75%);
}
.area-side { grid-area: side; }
.area-main {
  grid-area: main; overflow-y: auto; overflow-x: hidden;
  background: radial-gradient(110% 55% at 15% 0%, hsl(var(--hue) 90% 55% / var(--amb)), transparent 70%) no-repeat, var(--panel);
  border: 1px solid var(--line); border-radius: var(--radius);
  position: relative; scroll-behavior: smooth;
}
.area-now {
  grid-area: now; overflow-y: auto;
  background: radial-gradient(120% 45% at 50% 0%, hsl(var(--hue) 90% 55% / var(--amb)), transparent 70%) no-repeat, var(--panel);
  border: 1px solid var(--line); border-radius: var(--radius);
}
.area-player { grid-area: player; }

.sheet {
  position: fixed; inset: 0; z-index: 60; overflow-y: auto;
  background: radial-gradient(120% 50% at 50% 0%, hsl(var(--hue) 90% 50% / calc(var(--amb) + .08)), transparent 70%) no-repeat, var(--bg);
}
.sheet-enter-active, .sheet-leave-active { transition: transform .4s var(--ease), opacity .3s; }
.sheet-enter-from, .sheet-leave-to { transform: translateY(100%); opacity: .6; }

@media (max-width: 1240px) {
  .app { grid-template-columns: 252px minmax(0, 1fr); grid-template-areas: 'side main' 'player player'; }
  .area-now { display: none; }
}
@media (max-width: 820px) {
  .app { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'main' 'player'; padding: 0; gap: 0; --player-h: 72px; }
  .area-side { display: none; }
  .area-main { border: 0; border-radius: 0; }
}
</style>
