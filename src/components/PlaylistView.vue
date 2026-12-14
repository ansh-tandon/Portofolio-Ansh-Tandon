<script setup>
import { computed, ref } from 'vue'
import { playlists } from '../data/playlists.js'
import { profile } from '../data/portfolio.js'
import { usePlayer } from '../composables/usePlayer.js'
import CoverArt from './CoverArt.vue'
import TrackList from './TrackList.vue'
import Icon from './Icon.vue'

const props = defineProps({ id: { type: String, default: '' } })
const { state, toggle, playPlaylist, trackById } = usePlayer()

const list = computed(() => playlists.find(p => p.id === props.id))
const tracks = computed(() => list.value ? list.value.tracks.map(trackById).filter(Boolean) : [])
const name = computed(() => list.value ? `Made for ${list.value.role}` : '')
const isPlayingThis = computed(() => state.playing && state.orderName === name.value)
const tint = computed(() => `hsl(${list.value?.hue ?? 18} 80% 55% / .22)`)

const copied = ref(false)
async function share () {
  const url = location.href
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: `${profile.name} · ${name.value}`, url })
    else { await navigator.clipboard.writeText(url); copied.value = true; setTimeout(() => (copied.value = false), 1800) }
  } catch {}
}
</script>

<template>
  <!-- The picker -->
  <div v-if="!list" class="picker">
    <section class="hero" style="--tint: hsl(18 80% 55% / .2)">
      <div>
        <p class="kind rise">For recruiters</p>
        <h1 class="rise" style="--d:60ms">What are you hiring for?</h1>
        <p class="blurb rise" style="--d:120ms">Pick the role and get a playlist of my most relevant work, in the order that matters for it. Every playlist has its own link to share with your team.</p>
      </div>
    </section>
    <div class="body">
      <div class="roles">
        <a v-for="(p, i) in playlists" :key="p.id" :href="`#/playlist/${p.id}`" class="role rise" :style="{ '--d': i * 60 + 'ms' }">
          <CoverArt class="role-cover" :seed="'pl-' + p.id" :hue="p.hue" :title="p.role" :subtitle="`${p.tracks.length} tracks`" />
          <span class="role-text">
            <strong>{{ p.role }}</strong>
            <span>{{ p.pitch }}</span>
          </span>
          <Icon class="role-go" name="chevron" :size="20" />
        </a>
      </div>
    </div>
  </div>

  <!-- One playlist -->
  <div v-else class="playlist">
    <section class="hero with-cover" :style="{ '--tint': tint }">
      <div class="cover rise"><CoverArt :seed="'pl-' + list.id" :hue="list.hue" :title="list.role" :subtitle="`made for you`" /></div>
      <div class="info">
        <p class="kind rise" style="--d:60ms">Playlist · Made for your hiring</p>
        <h1 class="rise" style="--d:100ms">{{ list.role }}</h1>
        <p class="blurb rise" style="--d:140ms">{{ list.pitch }}</p>
        <p class="meta rise" style="--d:180ms"><strong>Ansh Tandon</strong> · {{ list.tracks.length }} tracks picked for this role</p>
      </div>
    </section>

    <div class="body">
      <div class="actions">
        <button class="play-fab" type="button" :aria-label="isPlayingThis ? 'Pause' : 'Play playlist'"
          @click="isPlayingThis ? toggle() : playPlaylist(list.tracks, name)">
          <Icon :name="isPlayingThis ? 'pause' : 'play'" :size="24" />
        </button>
        <button class="btn btn-outline" type="button" @click="share">
          <Icon :name="copied ? 'check' : 'link'" :size="17" /> {{ copied ? 'Link copied' : 'Share with your team' }}
        </button>
        <a class="btn btn-outline" :href="profile.links.resume" download><Icon name="download" :size="17" /> Résumé</a>
        <a class="btn btn-accent" href="#/contact"><Icon name="mail" :size="17" /> Book Ansh</a>
      </div>

      <div class="highlights">
        <span class="hl-label">Relevant skills</span>
        <span v-for="h in list.highlights" :key="h" class="chip">{{ h }}</span>
      </div>

      <TrackList :tracks="tracks" show-album :context="list.tracks" :context-name="name" />

      <div class="others">
        <p>Hiring for something else?</p>
        <div class="other-links">
          <a v-for="p in playlists.filter(x => x.id !== list.id)" :key="p.id" :href="`#/playlist/${p.id}`" class="chip">{{ p.role }}</a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero {
  padding: clamp(28px, 4vw, 56px) clamp(20px, 3vw, 40px) 28px;
  background: linear-gradient(180deg, var(--tint), transparent 90%);
}
.with-cover { display: grid; grid-template-columns: clamp(170px, 18vw, 232px) minmax(0, 1fr); gap: clamp(20px, 3vw, 32px); align-items: end; }
.cover { border-radius: 10px; overflow: hidden; box-shadow: 0 24px 60px -20px rgba(0, 0, 0, .8); }
.info { min-width: 0; }
.kind { font-size: 13px; font-weight: 600; }
h1 { font-size: clamp(36px, 5vw, 76px); font-weight: 800; letter-spacing: -0.045em; line-height: .98; margin: 6px 0 14px; }
.blurb { color: var(--muted); max-width: 62ch; font-size: 15.5px; }
.meta { margin-top: 10px; font-size: 14px; color: var(--muted); }
.meta strong { color: var(--text); }
.body { padding: 8px clamp(12px, 2.4vw, 28px) 56px; }

.roles { display: grid; gap: 8px; padding: 0 8px; }
.role {
  display: grid; grid-template-columns: 88px minmax(0, 1fr) auto; align-items: center; gap: 18px;
  padding: 12px; border-radius: 14px; background: var(--panel-2); border: 1px solid var(--line);
  transition: background-color .2s, border-color .2s, transform .2s var(--ease);
}
.role:hover { background: var(--panel-3); border-color: rgba(255, 106, 61, .35); transform: translateX(4px); }
.role-cover { border-radius: 8px; }
.role-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.role-text strong { font-size: 18px; letter-spacing: -0.01em; }
.role-text span { color: var(--muted); font-size: 14px; }
.role-go { color: var(--muted); }
.role:hover .role-go { color: var(--accent); }

.actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 12px 14px 20px; }
.actions .play-fab { margin-right: 6px; }
.highlights { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding: 0 14px 22px; }
.hl-label { color: var(--muted); font-size: 13px; font-weight: 600; margin-right: 6px; }
.others { margin: 36px 14px 0; }
.others p { color: var(--muted); font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.other-links { display: flex; flex-wrap: wrap; gap: 6px; }
@media (max-width: 640px) {
  .with-cover { grid-template-columns: 1fr; }
  .cover { width: min(220px, 64%); }
  .role { grid-template-columns: 64px minmax(0, 1fr); }
  .role-go { display: none; }
  .role-text span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
}
</style>
