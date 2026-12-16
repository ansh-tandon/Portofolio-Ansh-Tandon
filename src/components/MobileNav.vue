<script setup>
import { albums, profile } from '../data/portfolio.js'
import { usePlayer } from '../composables/usePlayer.js'
import { openPalette } from '../composables/usePalette.js'
import Icon from './Icon.vue'

const { state } = usePlayer()
const tabs = [
  { href: '#/', label: 'Home', on: v => v.name === 'home' },
  { href: '#/tour', label: '30-second tour', on: v => v.name === 'tour' },
  { href: '#/ask', label: 'Ask the Artist', on: v => v.name === 'ask' },
  { href: '#/match', label: 'Match a job', on: v => v.name === 'match' },
  { href: '#/playlist', label: 'Hiring playlists', on: v => v.name === 'playlist' || v.name === 'playlists' },
  { href: '#/presskit', label: 'Press kit', on: v => v.name === 'presskit' },
  { href: '#/contact', label: 'Book Ansh', on: v => v.name === 'contact' },
  { href: '#/wrapped', label: 'Career Wrapped', on: v => v.name === 'wrapped' },
  ...albums.map(a => ({ href: `#/album/${a.id}`, label: a.title, on: v => v.name === 'album' && v.id === a.id })),
  { href: '#/backstage', label: 'Backstage', on: v => v.name === 'backstage' },
  { href: '#/publications', label: 'Publications', on: v => v.name === 'publications' },
  { href: '#/writing', label: 'Writing', on: v => v.name === 'writing' },
  { href: '#/notes', label: 'Liner notes', on: v => v.name === 'notes' }
]
</script>

<template>
  <header class="mnav">
    <div class="mtop">
      <a href="#/" class="mbrand">{{ profile.name }}</a>
      <span class="mright">
        <button type="button" class="msearch" aria-label="Search skills" @click="openPalette()"><Icon name="search" :size="19" /></button>
        <a class="btn btn-outline mres" :href="profile.links.resume" download>Résumé</a>
      </span>
    </div>
    <nav class="mtabs" aria-label="Sections">
      <a v-for="t in tabs" :key="t.href" :href="t.href" :class="{ on: t.on(state.view) }">{{ t.label }}</a>
    </nav>
  </header>
</template>

<style scoped>
.mnav { display: none; }
@media (max-width: 820px) {
  .mnav {
    display: block; position: sticky; top: 0; z-index: 20;
    background: rgba(9, 9, 11, .86); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--line);
  }
  .mtop { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px 6px; }
  .mbrand { font-weight: 700; font-size: 17px; letter-spacing: -0.01em; }
  .mres { height: 34px; padding: 0 14px; font-size: 13px; }
  .mright { display: flex; align-items: center; gap: 6px; }
  .msearch { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; color: var(--text); background: var(--panel-2); }
  .mtabs { display: flex; gap: 8px; overflow-x: auto; padding: 6px 16px 12px; scrollbar-width: none; }
  .mtabs::-webkit-scrollbar { display: none; }
  .mtabs a {
    flex: none; height: 32px; padding: 0 14px; display: inline-flex; align-items: center; border-radius: 999px;
    background: var(--panel-3); font-size: 13px; font-weight: 600; transition: background-color .2s, color .2s;
  }
  .mtabs a.on { background: var(--text); color: var(--bg); }
}
</style>
