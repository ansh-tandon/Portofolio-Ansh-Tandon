<script setup>
import { linerNotes, profile } from '../data/portfolio.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'
</script>

<template>
  <div class="notes">
    <section class="hero">
      <div class="cover rise"><CoverArt seed="liner-notes" :hue="48" title="Liner Notes" subtitle="about · skills" /></div>
      <div>
        <p class="kind rise" style="--d:60ms">Liner notes</p>
        <h1 class="rise" style="--d:100ms">About Ansh</h1>
        <p class="meta rise" style="--d:140ms">{{ profile.role }} · {{ profile.location }}</p>
      </div>
    </section>

    <div class="body">
      <article class="letter">
        <p v-for="(p, i) in linerNotes.paragraphs" :key="i" class="rise" :style="{ '--d': 160 + i * 60 + 'ms' }">{{ p }}</p>
      </article>

      <div class="cols">
        <section>
          <h2>Education</h2>
          <ul class="edu">
            <li v-for="e in linerNotes.education" :key="e.school">
              <strong>{{ e.school }}</strong>
              <span>{{ e.detail }}</span>
              <span class="mono yrs">{{ e.years }}</span>
            </li>
          </ul>
        </section>
        <section>
          <h2>Credits</h2>
          <div v-for="g in linerNotes.skills" :key="g.group" class="skill-group">
            <p>{{ g.group }}</p>
            <div class="chips"><span v-for="s in g.items" :key="s" class="chip">{{ s }}</span></div>
          </div>
        </section>
      </div>

      <div class="connect">
        <a class="btn btn-accent" href="#/contact"><Icon name="mic" :size="17" /> Book Ansh</a>
        <a class="btn btn-outline" :href="profile.links.linkedin" target="_blank" rel="noopener"><Icon name="linkedin" :size="17" /> LinkedIn</a>
        <a class="btn btn-outline" :href="profile.links.github" target="_blank" rel="noopener"><Icon name="github" :size="17" /> GitHub</a>
        <a v-if="profile.links.medium" class="btn btn-outline" :href="profile.links.medium" target="_blank" rel="noopener"><Icon name="medium" :size="17" /> Medium</a>
        <a class="btn btn-outline" :href="profile.links.resume" download><Icon name="download" :size="17" /> Résumé</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero {
  display: grid; grid-template-columns: clamp(150px, 15vw, 200px) minmax(0, 1fr); gap: clamp(20px, 3vw, 32px); align-items: end;
  padding: clamp(28px, 4vw, 56px) clamp(20px, 3vw, 40px) 28px;
  background: linear-gradient(180deg, hsl(48 90% 55% / .16), transparent 90%);
}
.cover { border-radius: 10px; overflow: hidden; box-shadow: 0 24px 60px -20px rgba(0,0,0,.8); }
.kind { font-size: 13px; font-weight: 600; }
h1 { font-size: clamp(40px, 6vw, 84px); font-weight: 800; letter-spacing: -0.045em; line-height: .95; margin: 6px 0 10px; }
.meta { color: var(--muted); }
.body { padding: 12px clamp(20px, 3vw, 40px) 56px; }
.letter { max-width: 760px; display: grid; gap: 18px; }
.letter p { font-size: clamp(18px, 1.6vw, 22px); line-height: 1.5; font-weight: 500; letter-spacing: -0.01em; color: #e4e4e7; }
.letter p:first-child { color: #fff; }
.cols { display: grid; grid-template-columns: 1fr 1.3fr; gap: 40px; margin-top: 48px; }
h2 { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 14px; }
.edu { display: grid; gap: 10px; }
.edu li { background: var(--panel-2); border: 1px solid var(--line); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 2px; }
.edu span { color: var(--muted); font-size: 14px; }
.edu .yrs { font-size: 12.5px; margin-top: 6px; color: var(--accent); }
.skill-group + .skill-group { margin-top: 16px; }
.skill-group p { color: var(--muted); font-size: 13px; font-weight: 600; margin-bottom: 8px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.connect { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 48px; }
@media (max-width: 900px) { .cols { grid-template-columns: 1fr; } }
@media (max-width: 640px) { .hero { grid-template-columns: 1fr; } .cover { width: 160px; } }
</style>
