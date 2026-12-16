<script setup>
import { albums, profile } from '../data/portfolio.js'
import { usePlayer } from '../composables/usePlayer.js'
import { egg } from '../composables/useEgg.js'
import { openEgg } from '../composables/openEgg.js'
import { openPalette } from '../composables/usePalette.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'

const { state, current } = usePlayer()
const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const isView = (name, id) => state.view.name === name && (!id || state.view.id === id)
</script>

<template>
  <nav class="side" aria-label="Main">
    <div class="block brand-block">
      <a href="#/" class="brand">
        <span class="logo" :class="{ live: state.playing }" aria-hidden="true"><i /><i /><i /><i /></span>
        <span>
          <strong>{{ profile.name }}</strong>
          <small>{{ profile.role }}</small>
        </span>
      </a>
      <button type="button" class="search" @click="openPalette()">
        <Icon name="search" :size="18" /> <span>Search skills</span> <kbd>{{ mac ? '⌘' : 'Ctrl' }} K</kbd>
      </button>
      <ul class="links">
        <li><a href="#/" :class="{ on: isView('home') }"><Icon name="home" /> Home</a></li>
      </ul>
      <p class="group">For recruiters</p>
      <ul class="links">
        <li><a href="#/ask" :class="{ on: isView('ask') }"><Icon name="mic" /> Ask the Artist</a></li>
        <li><a href="#/match" :class="{ on: isView('match') }"><Icon name="target" /> Match a job</a></li>
        <li><a href="#/playlist" :class="{ on: isView('playlist') || isView('playlists') }"><Icon name="list" /> Hiring playlists</a></li>
        <li><a href="#/presskit" :class="{ on: isView('presskit') }"><Icon name="doc" /> Press kit</a></li>
        <li><a href="#/contact" :class="{ on: isView('contact') }"><Icon name="mail" /> Book Ansh</a></li>
      </ul>
      <p class="group">Explore</p>
      <ul class="links">
        <li><a href="#/wrapped" :class="{ on: isView('wrapped') }"><Icon name="spark" /> Career Wrapped</a></li>
        <li><a href="#/backstage" :class="{ on: isView('backstage') }"><Icon name="camera" /> Backstage</a></li>
        <li><a href="#/publications" :class="{ on: isView('publications') }"><Icon name="disc" /> Publications</a></li>
        <li><a href="#/writing" :class="{ on: isView('writing') }"><Icon name="medium" /> Writing</a></li>
        <li><a href="#/notes" :class="{ on: isView('notes') }"><Icon name="notes" /> Liner notes</a></li>
      </ul>
    </div>

    <div class="block library">
      <div class="lib-head">
        <p class="lib-title">Discography</p>
        <button v-if="egg.unlocked" type="button" class="hidden-track" :class="{ playing: current.id === 'sudo-hire' && state.playing }" @click="openEgg">
          <Icon name="play" :size="12" /> Hidden track
        </button>
      </div>
      <ul class="shelf">
        <li v-for="a in albums" :key="a.id">
          <a :href="`#/album/${a.id}`" class="lib-item" :class="{ on: isView('album', a.id), playing: current.album.id === a.id && state.playing }" :title="a.title">
            <CoverArt class="lib-cover" :seed="a.id" :hue="a.hue" />
            <span class="lib-text">
              <span class="lib-name">{{ a.title }}</span>
              <span class="lib-meta"><span class="lib-kind">{{ a.kind }} · </span>{{ a.tracks.length }} tracks</span>
            </span>
          </a>
        </li>
      </ul>

      <div class="side-foot">
        <div class="socials">
          <a :href="profile.links.linkedin" target="_blank" rel="noopener" aria-label="LinkedIn"><Icon name="linkedin" /></a>
          <a :href="profile.links.github" target="_blank" rel="noopener" aria-label="GitHub"><Icon name="github" /></a>
          <a v-if="profile.links.medium" :href="profile.links.medium" target="_blank" rel="noopener" aria-label="Medium"><Icon name="medium" /></a>
          <a :href="`mailto:${profile.email}`" aria-label="Email"><Icon name="mail" /></a>
        </div>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.side { display: flex; flex-direction: column; gap: 8px; min-height: 0; }
.block { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 18px 12px; }
.brand { display: flex; align-items: center; gap: 12px; padding: 0 8px 18px; }
.brand strong { display: block; font-size: 16px; letter-spacing: -0.01em; }
.brand small { display: block; color: var(--muted); font-size: 12.5px; }
.logo {
  width: 36px; height: 36px; border-radius: 10px; background: var(--accent); flex: none;
  display: flex; align-items: center; justify-content: center; gap: 3px;
}
.logo i { width: 3px; height: 10px; border-radius: 2px; background: var(--accent-ink); transition: height .3s; }
.logo i:nth-child(2) { height: 18px; }
.logo i:nth-child(3) { height: 14px; }
.logo i:nth-child(4) { height: 7px; }
.logo.live i { animation: eq .9s ease-in-out infinite alternate; }
.logo.live i:nth-child(2) { animation-delay: -.3s; }
.logo.live i:nth-child(3) { animation-delay: -.6s; }
.logo.live i:nth-child(4) { animation-delay: -.15s; }
@keyframes eq { from { height: 5px; } to { height: 20px; } }

.links a {
  display: flex; align-items: center; gap: 14px; padding: 8px; border-radius: 10px;
  color: var(--muted); font-weight: 600; transition: color .2s, background-color .2s;
}
.links a:hover { color: var(--text); }
.links a.on { color: var(--text); background: var(--panel-2); }
.search {
  display: flex; align-items: center; gap: 10px; width: 100%; height: 40px; margin-bottom: 8px; padding: 0 10px; border-radius: 10px;
  background: var(--panel-2); color: var(--muted); font-size: 14px; font-weight: 600; transition: color .2s, background-color .2s;
}
.search:hover { color: var(--text); background: var(--panel-3); }
.search kbd { margin-left: auto; font: 600 11px/1 inherit; padding: 4px 6px; border-radius: 6px; background: var(--panel-3); color: var(--muted); }
.group { color: var(--muted); font-size: 12px; font-weight: 600; padding: 14px 8px 4px; opacity: .8; }

/* the library always shows every album; on short windows the nav gives way and scrolls, fading at the edge */
.brand-block { flex: 0 1 auto; min-height: 0; overflow-y: auto; scrollbar-width: none; }
.brand-block::-webkit-scrollbar { display: none; }
/* the fade only appears while there is more to scroll to (no overflow means no scroll timeline, so no fade) */
@property --fade { syntax: '<length>'; inherits: false; initial-value: 0px; }
@supports (animation-timeline: scroll()) {
  .brand-block {
    mask-image: linear-gradient(#000 calc(100% - var(--fade)), transparent);
    animation: more-below linear; animation-timeline: scroll(self);
  }
}
@keyframes more-below { 0%, 80% { --fade: 40px; } 100% { --fade: 0px; } }
.library { flex: 1 0 auto; display: flex; flex-direction: column; }
.lib-head { display: flex; align-items: center; justify-content: space-between; min-height: 24px; padding: 0 8px; margin-bottom: 8px; }
.lib-title { font-weight: 700; font-size: 14px; }

/* a shelf of covers, side by side */
.shelf { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; }
.lib-item { display: flex; flex-direction: column; gap: 7px; padding: 4px 3px; border-radius: 10px; transition: background-color .2s; }
.lib-item:hover { background: var(--panel-2); }
.lib-item.on { background: var(--panel-3); }
.lib-cover { width: 100%; border-radius: 8px; flex: none; }
.lib-item.playing .lib-cover { outline: 2px solid var(--accent); outline-offset: 2px; }
.lib-text { min-width: 0; display: flex; flex-direction: column; }
.lib-name { margin-right: -3px; font-size: 11.5px; font-weight: 600; letter-spacing: -0.025em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lib-item.playing .lib-name { color: var(--accent); }
.lib-meta { color: var(--muted); font-size: 11.5px; white-space: nowrap; }
.lib-kind { display: none; }
.hidden-track {
  display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 9px; border-radius: 12px;
  background: var(--panel-3); color: var(--muted); font-size: 11.5px; font-weight: 600; transition: color .2s;
}
.hidden-track:hover { color: var(--text); }
.hidden-track.playing { color: var(--accent); }

/* tall windows have room for full rows */
@media (min-height: 1100px) {
  .shelf { grid-template-columns: minmax(0, 1fr); }
  .lib-item { flex-direction: row; align-items: center; gap: 12px; padding: 8px; }
  .lib-cover { width: 52px; }
  .lib-name { font-size: 15px; letter-spacing: 0; }
  .lib-meta { font-size: 12.5px; }
  .lib-kind { display: inline; }
}

.side-foot { margin-top: auto; padding: 12px 4px 0; }
.socials { display: flex; gap: 4px; }
.socials a {
  width: 38px; height: 38px; display: grid; place-items: center; border-radius: 10px; color: var(--muted);
  transition: color .2s, background-color .2s;
}
.socials a:hover { color: var(--text); background: var(--panel-2); }

/* ordinary laptop heights: tighter rows, so the whole menu and the shelf both fit */
@media (max-height: 999px) {
  .block { padding: 12px 10px; }
  .brand { padding-bottom: 10px; }
  .links a { padding: 6px 8px; }
  .lib-head { margin-bottom: 4px; }
  .group { padding-top: 8px; }
  .side-foot { padding-top: 8px; }
  .socials a { width: 32px; height: 32px; }
}
/* shorter still: the menu pairs up into two columns */
@media (max-height: 898px) {
  .group + .links { display: grid; grid-template-columns: auto minmax(0, 1fr); }
  .group + .links a { gap: 6px; padding: 6px 5px; font-size: 13px; letter-spacing: -0.01em; white-space: nowrap; }
  .group + .links :deep(svg) { width: 16px; height: 16px; flex: none; }
}
/* very short: the same links live on the contact page */
@media (max-height: 744px) {
  .side-foot, .lib-meta { display: none; }
  .block { padding-block: 9px; }
  .group { padding-top: 6px; }
  .links a, .group + .links a { padding-block: 4px; }
  .search { height: 36px; margin-bottom: 4px; }
}
</style>
