<script setup>
import { computed } from 'vue'
import { profile, orgFor } from '../data/portfolio.js'
import { diagrams } from '../data/diagrams.js'
import { photosForTrack } from '../data/backstage.js'
import { usePlayer } from '../composables/usePlayer.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'
import OrgLogo from './OrgLogo.vue'
import ShareButton from './ShareButton.vue'
import SystemDiagram from './SystemDiagram.vue'

// One project on its own page: where a shared /track/<id> link lands.
const props = defineProps({ id: { type: String, required: true } })
const { state, queue, playTrack, isCurrent } = usePlayer()
const track = computed(() => queue.find(t => t.id === props.id))
const org = computed(() => orgFor(track.value.artist))
const diagram = computed(() => diagrams[props.id])
const photo = computed(() => photosForTrack(props.id)[0])
const playing = computed(() => state.playing && isCurrent(props.id))
const isGitHub = computed(() => /github\.com/.test(track.value.link || ''))
const more = computed(() => {
  const same = queue.filter(t => t.album.id === track.value.album.id)
  const at = same.findIndex(t => t.id === props.id)
  return [...same.slice(at + 1), ...same.slice(0, at)].slice(0, 3)
})
</script>

<template>
  <div class="track" :style="{ '--tint': `hsl(${track.album.hue} 80% 55% / .22)` }">
    <section class="hero">
      <div class="cover rise"><CoverArt :seed="track.id" :hue="track.album.hue" animated :playing="playing" /></div>
      <div class="info">
        <p class="from rise" style="--d:60ms">
          <OrgLogo v-if="org" :org="org" :height="18" />
          <span v-if="!org || org.name !== track.artist">{{ track.artist }}</span>
        </p>
        <h1 class="rise" style="--d:100ms">{{ track.title }}</h1>
        <p class="metric rise" style="--d:140ms"><strong class="mono">{{ track.metric }}</strong> <span>{{ track.metricLabel }}</span></p>
      </div>
    </section>

    <div class="body">
      <p class="summary">{{ track.summary }}</p>
      <div class="actions">
        <button class="btn btn-accent" type="button" @click="playTrack(track.id)">
          <Icon :name="playing ? 'pause' : 'play'" :size="17" /> {{ playing ? 'Pause' : 'Play this track' }}
        </button>
        <ShareButton :path="`track/${track.id}`" :title="`${track.title} · ${profile.name}`" />
        <a v-if="track.link" class="btn btn-outline" :href="track.link" target="_blank" rel="noopener">
          <Icon :name="isGitHub ? 'github' : 'external'" :size="17" /> {{ isGitHub ? 'Source on GitHub' : 'Read the paper' }}
        </a>
        <a class="btn btn-outline" href="#/contact"><Icon name="mail" :size="17" /> Book Ansh</a>
      </div>

      <div class="cols" :class="{ one: !diagram && !photo }">
        <section>
          <h2>What I did</h2>
          <ul class="points"><li v-for="l in track.lyrics" :key="l">{{ l }}</li></ul>
          <h2>Built with</h2>
          <div class="chips"><span v-for="c in track.credits" :key="c" class="chip">{{ c }}</span></div>
        </section>
        <section v-if="diagram || photo">
          <template v-if="diagram">
            <h2>How it works</h2>
            <div class="panel"><SystemDiagram :diagram="diagram" :track-id="track.id" /></div>
          </template>
          <a v-if="photo" class="photo" :href="`#/backstage/${photo.id}`">
            <img :src="photo.src" :alt="photo.title" :width="photo.w" :height="photo.h" loading="lazy" />
            <span>{{ photo.title }}</span>
          </a>
        </section>
      </div>

      <section v-if="more.length" class="more">
        <h2>More from <a :href="`#/album/${track.album.id}`">{{ track.album.title }}</a></h2>
        <div class="more-row">
          <a v-for="t in more" :key="t.id" :href="`#/track/${t.id}`" class="more-item">
            <CoverArt class="more-cover" :seed="t.id" :hue="t.album.hue" />
            <span><strong>{{ t.title }}</strong><small class="mono">{{ t.metric }}</small></span>
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.track { container-type: inline-size; }
.hero {
  display: grid; grid-template-columns: clamp(170px, 26cqw, 232px) minmax(0, 1fr); gap: clamp(20px, 4cqw, 32px); align-items: end;
  padding: clamp(28px, 4vw, 56px) clamp(20px, 3vw, 40px) 24px; background: linear-gradient(180deg, var(--tint), transparent 90%);
}
.cover { border-radius: 10px; overflow: hidden; box-shadow: 0 24px 60px -20px rgba(0, 0, 0, .8); }
.info { min-width: 0; }
.from { display: flex; align-items: center; gap: 8px; min-height: 22px; font-size: 14px; font-weight: 600; }
h1 { font-size: clamp(34px, 7.4cqw, 64px); font-weight: 800; letter-spacing: -0.04em; line-height: 1; margin: 10px 0 16px; text-wrap: balance; }
.metric { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; color: var(--muted); }
.metric strong { color: var(--accent); font-size: clamp(30px, 5cqw, 42px); font-weight: 500; letter-spacing: -0.03em; line-height: 1; }
.body { padding: 8px clamp(20px, 3vw, 40px) 56px; }
.summary { font-size: 18px; line-height: 1.5; max-width: 60ch; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin: 22px 0 36px; }
h2 { font-size: 18px; font-weight: 700; letter-spacing: -0.015em; margin-bottom: 12px; }
.cols { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 36px; }
.cols.one { grid-template-columns: minmax(0, 68ch); }
.points { display: grid; gap: 12px; margin-bottom: 30px; }
.points li { position: relative; padding-left: 20px; color: #d4d4d8; }
.points li::before { content: ''; position: absolute; left: 2px; top: .56em; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.panel { background: var(--panel-2); border-radius: 12px; padding: 14px; }
.photo { display: block; color: var(--muted); font-size: 13.5px; }
.panel + .photo { margin-top: 16px; }
.photo img { width: 100%; height: auto; max-height: 320px; object-fit: cover; border-radius: 12px; margin-bottom: 8px; }
.more { margin-top: 44px; }
.more h2 a:hover { text-decoration: underline; text-underline-offset: 3px; }
.more-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.more-item { display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: 10px; transition: background-color .2s; }
.more-item:hover { background: rgba(255, 255, 255, .055); }
.more-cover { width: 48px; flex: none; border-radius: 8px; }
.more-item span { min-width: 0; }
.more-item strong { display: block; font-size: 14px; line-height: 1.25; }
.more-item small { color: var(--muted); font-size: 12.5px; }
@container (max-width: 640px) {
  .hero, .cols, .more-row { grid-template-columns: minmax(0, 1fr); }
  .cover { width: min(200px, 56%); }
}
</style>
