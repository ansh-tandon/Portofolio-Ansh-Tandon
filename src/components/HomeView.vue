<script setup>
import { computed } from 'vue'
import { albums, profile, linerNotes, orgs } from '../data/portfolio.js'
import { playlists } from '../data/playlists.js'
import { backstage } from '../data/backstage.js'
import { writing, formatDate } from '../data/writing.js'
import { usePlayer } from '../composables/usePlayer.js'
import CoverArt from './CoverArt.vue'
import TrackList from './TrackList.vue'
import Icon from './Icon.vue'
import OrgLogo from './OrgLogo.vue'
import CareerTimeline from './CareerTimeline.vue'
import LatencyLab from './LatencyLab.vue'

const employers = [orgs.valuelabs, orgs.ibm, orgs.hyperverge]
const { state, queue, toggle, playAlbum, playTrack, isCurrent, current } = usePlayer()
const mtech = linerNotes.education[0]
const thesis = queue.find(t => t.id === 'polyglot')
const thesisLine = linerNotes.paragraphs.find(p => /thesis/i.test(p))
const popularIds = ['voice-agent', 'hybrid-rag', 'llm-gateway', 'polyglot', 'crm-migration']
const popular = computed(() => popularIds.map(id => queue.find(t => t.id === id)))
const strip = ['convocation', 'ibm-think', 'sih', 'hyperverge', 'star'].map(id => backstage.find(p => p.id === id))
function scrollToStudio () { document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
const albumPlaying = id => state.playing && current.value.album.id === id
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-backdrop" aria-hidden="true" :style="{ backgroundImage: `url(${profile.photo})` }" />
      <div class="hero-glow" aria-hidden="true" />
      <div class="hero-photo rise" :class="{ playing: state.playing }">
        <span class="pulse" aria-hidden="true" /><span class="pulse two" aria-hidden="true" />
        <div class="photo-crop"><img :src="profile.portrait" :alt="`${profile.name} speaking at an event`" width="720" height="720" /></div>
      </div>
      <div class="hero-text">
        <p class="kicker rise" style="--d:60ms">Artist · {{ profile.location }}</p>
        <h1 class="rise" style="--d:100ms">{{ profile.name }}</h1>
        <p class="role rise" style="--d:140ms">{{ profile.role }}</p>
        <a class="studying rise" style="--d:160ms" href="#studio" @click.prevent="scrollToStudio"><Icon name="cap" :size="16" /> M.Tech student at {{ mtech.school }}</a>
        <p class="tagline rise" style="--d:180ms">{{ profile.tagline }}</p>
        <div class="actions rise" style="--d:220ms">
          <button class="play-fab" type="button" :aria-label="state.playing ? 'Pause' : 'Play the album'" @click="toggle">
            <Icon :name="state.playing ? 'pause' : 'play'" :size="24" />
          </button>
          <span class="hint">{{ state.playing ? 'Now playing: ' + current.title : 'Press play for the full career, with sound' }}</span>
        </div>
        <div class="shipped rise" style="--d:240ms">
          <span>Shipped at</span>
          <a v-for="o in employers" :key="o.name" :href="o.url" target="_blank" rel="noopener" :title="o.name"><OrgLogo :org="o" :height="20" /></a>
        </div>
        <div class="cta rise" style="--d:260ms">
          <a class="btn btn-accent" href="#/ask"><Icon name="mic" :size="17" /> Ask the Artist</a>
          <a class="btn btn-outline" href="#/contact"><Icon name="mail" :size="17" /> Book Ansh</a>
          <a class="btn btn-outline" :href="profile.links.resume" download><Icon name="download" :size="17" /> Résumé</a>
        </div>
      </div>
    </section>

    <div class="body">
      <ul class="stats">
        <li v-for="(s, i) in profile.stats" :key="s.label" class="rise" :style="{ '--d': 300 + i * 60 + 'ms' }">
          <strong class="mono">{{ s.value }}</strong>
          <span>{{ s.label }}</span>
        </li>
      </ul>

      <CareerTimeline />

      <section id="studio" class="block studio">
        <div class="studio-cover">
          <CoverArt seed="iiit-dharwad-mtech" :hue="212" title="In the Studio" :subtitle="`${mtech.school} · ${mtech.years}`" animated :playing="state.playing && isCurrent(thesis.id)" />
        </div>
        <div class="studio-text">
          <p class="studio-kicker">The next album, in the studio</p>
          <h2>{{ mtech.detail }}</h2>
          <p class="studio-school"><Icon name="cap" :size="17" /> {{ mtech.school }} · {{ mtech.years }}</p>
          <p class="studio-thesis">{{ thesisLine }}</p>
          <div class="studio-actions">
            <button class="btn btn-accent" type="button" @click="playTrack(thesis.id)">
              <Icon :name="state.playing && isCurrent(thesis.id) ? 'pause' : 'play'" :size="16" /> {{ state.playing && isCurrent(thesis.id) ? 'Pause' : 'Play' }} the thesis track
            </button>
            <a class="btn btn-outline" href="#/ask"><Icon name="mic" :size="16" /> Ask me about it</a>
          </div>
        </div>
      </section>

      <section class="block hire">
        <div class="hire-text">
          <h2>Hiring? Get a playlist for your role</h2>
          <p>Pick what you’re hiring for and get my most relevant work, in order, with a link to share.</p>
          <a class="hire-match" href="#/match"><Icon name="target" :size="16" /> Or paste your job description and see the match <Icon name="chevron" :size="15" /></a>
        </div>
        <div class="hire-roles">
          <a v-for="p in playlists" :key="p.id" :href="`#/playlist/${p.id}`" class="hire-role">
            <span class="dot" :style="{ background: `hsl(${p.hue} 90% 60%)` }" />{{ p.role }}
            <Icon name="chevron" :size="16" />
          </a>
        </div>
      </section>

      <section class="block">
        <div class="section-head">
          <h2>Popular</h2>
          <a class="more" href="#/album/work">See all work</a>
        </div>
        <TrackList :tracks="popular" show-album :header="false" />
      </section>

      <section class="block lab">
        <LatencyLab />
      </section>

      <section class="block">
        <div class="section-head">
          <h2>Backstage</h2>
          <a class="more" href="#/backstage">See all photos</a>
        </div>
        <div class="strip">
          <a v-for="p in strip" :key="p.id" :href="`#/backstage/${p.id}`" class="still">
            <img :src="p.src" :alt="p.title" loading="lazy" decoding="async" :width="p.w" :height="p.h" />
            <span class="still-cap"><strong>{{ p.title }}</strong><span>{{ p.when }}</span></span>
          </a>
        </div>
      </section>

      <section class="block">
        <div class="section-head">
          <h2>Latest episodes</h2>
          <a class="more" href="#/writing">All writing</a>
        </div>
        <div class="eps">
          <a v-for="w in writing.slice(0, 3)" :key="w.id" :href="w.url" target="_blank" rel="noopener" class="ep">
            <CoverArt class="ep-cover" :seed="w.id" :hue="48" />
            <span class="ep-text">
              <strong>{{ w.short }}</strong>
              <span>{{ formatDate(w.date) }}<template v-if="w.minutes"> · {{ w.minutes }} min</template> · Medium</span>
            </span>
          </a>
        </div>
      </section>

      <section class="block">
        <div class="section-head"><h2>Discography</h2></div>
        <div class="grid">
          <a v-for="(a, i) in albums" :key="a.id" :href="`#/album/${a.id}`" class="card rise" :style="{ '--d': i * 70 + 'ms' }">
            <div class="card-cover">
              <CoverArt :seed="a.id" :hue="a.hue" :title="a.title" :subtitle="a.years" />
              <button class="play-fab card-play" type="button" :class="{ show: albumPlaying(a.id) }"
                :aria-label="`Play ${a.title}`" @click.prevent="albumPlaying(a.id) ? toggle() : playAlbum(a.id)">
                <Icon :name="albumPlaying(a.id) ? 'pause' : 'play'" :size="22" />
              </button>
            </div>
            <strong>{{ a.title }}</strong>
            <span>{{ a.kind }} · {{ a.years }}</span>
          </a>
          <a href="#/notes" class="card rise" style="--d:210ms">
            <div class="card-cover"><CoverArt seed="liner-notes" :hue="48" title="Liner Notes" subtitle="about · skills" /></div>
            <strong>Liner Notes</strong>
            <span>About, education, skills</span>
          </a>
          <a href="#/contact" class="card rise" style="--d:280ms">
            <div class="card-cover"><CoverArt seed="book-ansh" :hue="350" title="Book Ansh" subtitle="roles · collabs" /></div>
            <strong>Book Ansh</strong>
            <span>Hiring or collaborating</span>
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.hero {
  position: relative; display: grid; grid-template-columns: clamp(200px, 22vw, 280px) minmax(0, 1fr); gap: clamp(24px, 3vw, 44px);
  align-items: end; padding: clamp(32px, 4.5vw, 64px) clamp(20px, 3vw, 40px) 36px; overflow: hidden; isolation: isolate;
}
/* the photo, blown up and blurred, as the stage light behind the name */
.hero-backdrop {
  position: absolute; inset: -60px; z-index: -2; background-size: cover; background-position: 60% 30%;
  filter: blur(46px) saturate(1.3); opacity: .38; transform: scale(1.15);
  -webkit-mask-image: linear-gradient(180deg, #000 15%, transparent 72%); mask-image: linear-gradient(180deg, #000 15%, transparent 72%);
  animation: drift 24s ease-in-out infinite alternate;
}
@keyframes drift { to { transform: scale(1.28) translate3d(-3%, 2%, 0); } }
.hero-glow {
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background:
    radial-gradient(520px 420px at 12% 0%, hsl(var(--hue) 90% 55% / calc(var(--amb) + .1)), transparent 70%),
    linear-gradient(180deg, hsl(var(--hue) 80% 50% / .1), transparent 85%);
}
.hero-photo { position: relative; aspect-ratio: 1; border-radius: 50%; }
.photo-crop {
  position: relative; width: 100%; height: 100%; border-radius: 50%; overflow: hidden;
  box-shadow: 0 0 0 3px hsl(var(--hue) 90% 60% / .9), 0 28px 70px -24px rgba(0, 0, 0, .9);
}
.photo-crop img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s var(--ease); }
.hero-photo:hover .photo-crop img { transform: scale(1.03); }
.pulse {
  position: absolute; inset: 0; border-radius: 50%; border: 2px solid hsl(var(--hue) 90% 60%);
  opacity: 0; pointer-events: none;
}
.hero-photo.playing .pulse { animation: pulse 2.4s var(--ease) infinite; }
.hero-photo.playing .pulse.two { animation-delay: 1.2s; }
@keyframes pulse { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(1.22); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .hero-backdrop, .hero-photo.playing .pulse { animation: none; } }
.hero-text { position: relative; min-width: 0; }
.kicker { font-size: 13px; font-weight: 600; color: var(--muted); }
h1 { font-size: clamp(48px, 7.4vw, 104px); font-weight: 800; letter-spacing: -0.045em; line-height: .92; margin: 8px 0 10px; }
.role { font-size: 18px; font-weight: 600; }
.tagline { color: var(--muted); max-width: 56ch; margin-top: 8px; font-size: 15.5px; }
.actions { display: flex; align-items: center; gap: 16px; margin-top: 24px; }
.hint { color: var(--muted); font-size: 13.5px; }
.cta { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
.shipped { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 20px; margin-top: 22px; color: #a1a1aa; }
.shipped > span { font-size: 13px; font-weight: 600; color: var(--muted); }
.shipped a { display: inline-flex; padding: 4px 0; transition: color .2s, transform .2s var(--ease); }
.shipped a:hover { color: #fff; transform: translateY(-1px); }

.body { padding: 8px clamp(20px, 3vw, 40px) 48px; }
.stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 40px; }
.stats li {
  background: var(--panel-2); border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px;
  transition: border-color .2s, transform .2s var(--ease);
}
.stats li:hover { border-color: rgba(255, 106, 61, .4); transform: translateY(-2px); }
.stats strong { display: block; font-size: clamp(22px, 2.2vw, 30px); font-weight: 500; letter-spacing: -0.03em; color: var(--text); }
.stats span { color: var(--muted); font-size: 13px; }
.block + .block { margin-top: 40px; }

.eps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.ep { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 12px; background: var(--panel-2); transition: background-color .2s, transform .2s var(--ease); }
.ep:hover { background: var(--panel-3); transform: translateY(-2px); }
.ep-cover { width: 56px; border-radius: 8px; flex: none; }
.ep-text { display: flex; flex-direction: column; min-width: 0; }
.ep-text strong { font-size: 14px; line-height: 1.3; }
.ep-text span { color: var(--muted); font-size: 12.5px; margin-top: 2px; }
@media (max-width: 1100px) { .eps { grid-template-columns: 1fr; } }
.strip { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(180px, 1fr); gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 6px; scrollbar-width: thin; }
.still { position: relative; display: block; aspect-ratio: 4 / 5; border-radius: 12px; overflow: hidden; scroll-snap-align: start; background: var(--panel-2); }
.still img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s var(--ease); }
.still:hover img { transform: scale(1.05); }
.still-cap {
  position: absolute; inset: auto 0 0; display: flex; flex-direction: column; padding: 28px 12px 10px;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, .78)); font-size: 12.5px; color: #d4d4d8;
}
.still-cap strong { color: #fff; font-size: 14px; line-height: 1.25; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
.card { padding: 12px; border-radius: 12px; display: flex; flex-direction: column; gap: 2px; transition: background-color .25s; }
.card:hover { background: var(--panel-2); }
.card-cover { position: relative; border-radius: 8px; overflow: hidden; margin-bottom: 10px; box-shadow: 0 10px 30px -14px rgba(0,0,0,.8); }
.card strong { font-weight: 600; }
.card span { color: var(--muted); font-size: 13px; }
.card-play {
  position: absolute; right: 10px; bottom: 10px; width: 48px; height: 48px;
  opacity: 0; transform: translateY(8px); transition: opacity .25s, transform .25s var(--ease), background-color .2s;
}
.card:hover .card-play, .card-play.show, .card-play:focus-visible { opacity: 1; transform: none; }

.studying {
  display: inline-flex; align-items: center; gap: 8px; margin-top: 10px; height: 32px; padding: 0 14px 0 12px; border-radius: 999px;
  background: hsl(212 80% 55% / .16); color: hsl(212 95% 78%); font-size: 13.5px; font-weight: 600; transition: background-color .2s;
}
.studying:hover { background: hsl(212 80% 55% / .26); }
.studio {
  display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 24px; align-items: center; padding: 20px; border-radius: 16px;
  background: linear-gradient(120deg, hsl(212 70% 32% / .5), hsl(212 70% 20% / .2) 60%, transparent); border: 1px solid hsl(212 80% 60% / .22);
}
.studio-cover { border-radius: 10px; overflow: hidden; box-shadow: 0 18px 40px -18px rgba(0, 0, 0, .8); }
.studio-kicker { color: hsl(212 95% 78%); font-size: 13px; font-weight: 600; }
.studio h2 { font-size: clamp(22px, 2.3vw, 30px); font-weight: 800; letter-spacing: -0.03em; line-height: 1.12; margin: 6px 0 8px; }
.studio-school { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 15px; }
.studio-thesis { color: #d4d4d8; font-size: 15px; margin-top: 10px; max-width: 62ch; }
.studio-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
.studio-actions .btn { height: 40px; font-size: 13.5px; }
@media (max-width: 760px) { .studio { grid-template-columns: 1fr; } .studio-cover { width: min(200px, 60%); } }
.hire {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: 20px; align-items: center;
  background: linear-gradient(120deg, rgba(255, 106, 61, .14), rgba(255, 106, 61, .03)); border: 1px solid rgba(255, 106, 61, .22);
  border-radius: 16px; padding: 22px;
}
.hire h2 { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
.hire p { color: var(--muted); font-size: 14px; margin-top: 6px; }
.hire-match { display: inline-flex; align-items: center; gap: 6px; margin-top: 12px; font-size: 13.5px; font-weight: 600; color: var(--accent-hi); }
.hire-match:hover { text-decoration: underline; }
.hire-roles { display: flex; flex-wrap: wrap; gap: 8px; }
.hire-role {
  display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 12px 0 14px; border-radius: 999px;
  background: var(--panel-3); font-size: 13.5px; font-weight: 600; transition: background-color .2s, transform .2s var(--ease);
}
.hire-role:hover { background: #2e2e36; transform: translateY(-2px); }
.hire-role .dot { width: 8px; height: 8px; border-radius: 50%; }
.hire-role svg { color: var(--muted); }
@media (max-width: 900px) { .hire { grid-template-columns: 1fr; } }

@media (max-width: 1100px) { .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .hero { grid-template-columns: 1fr; align-items: start; }
  .hero-photo { width: min(200px, 58%); }
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; }
  .card { padding: 8px; }
  .card-play { opacity: 1; transform: none; width: 42px; height: 42px; }
}
</style>
