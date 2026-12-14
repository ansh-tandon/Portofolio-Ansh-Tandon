<script setup>
import { profile } from '../data/portfolio.js'
import { writing, formatDate } from '../data/writing.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'

const [latest, ...rest] = writing
</script>

<template>
  <div class="writing">
    <section class="head">
      <div class="show-cover rise"><CoverArt seed="medium-show" :hue="48" title="Field Notes" subtitle="on Medium" /></div>
      <div class="head-text">
        <p class="kind rise" style="--d:40ms">Writing · {{ writing.length }} episodes</p>
        <h1 class="rise" style="--d:80ms">Field Notes</h1>
        <p class="lede rise" style="--d:120ms">What I learn building things, written down: from serving LLMs on GPUs to the ML basics I started with.</p>
        <a class="btn btn-accent rise" style="--d:160ms" :href="profile.links.medium" target="_blank" rel="noopener">
          <Icon name="medium" :size="16" /> Follow on Medium
        </a>
      </div>
    </section>

    <div class="body">
      <a class="feature rise" style="--d:200ms" :href="latest.url" target="_blank" rel="noopener">
        <CoverArt class="feature-cover" :seed="latest.id" :hue="48" :title="latest.short" subtitle="latest episode" />
        <div class="feature-text">
          <span class="meta">Latest · {{ formatDate(latest.date) }}<template v-if="latest.minutes"> · {{ latest.minutes }} min read</template></span>
          <h2>{{ latest.title }}</h2>
          <p>{{ latest.summary }}</p>
          <div class="tags"><span v-for="t in latest.tags" :key="t" class="chip">{{ t }}</span></div>
          <span class="read">Read on Medium <Icon name="external" :size="15" /></span>
        </div>
      </a>

      <h2 class="list-title">All episodes</h2>
      <ol class="episodes">
        <li v-for="(w, i) in rest" :key="w.id" class="rise" :style="{ '--d': 240 + i * 50 + 'ms' }">
          <a class="ep" :href="w.url" target="_blank" rel="noopener">
            <CoverArt class="ep-cover" :seed="w.id" :hue="48" />
            <span class="ep-text">
              <span class="meta">{{ formatDate(w.date) }}<template v-if="w.minutes"> · {{ w.minutes }} min read</template></span>
              <strong>{{ w.title }}</strong>
              <span class="sum">{{ w.summary }}</span>
            </span>
            <Icon name="external" :size="16" class="ep-go" />
          </a>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.writing { padding-bottom: 48px; }
.head {
  display: grid; grid-template-columns: clamp(160px, 18vw, 220px) minmax(0, 1fr); gap: clamp(20px, 3vw, 36px); align-items: end;
  padding: clamp(28px, 3.6vw, 48px) clamp(20px, 3vw, 40px) 28px;
  background: linear-gradient(180deg, hsl(48 85% 55% / .14), transparent);
}
.show-cover { border-radius: 10px; overflow: hidden; box-shadow: 0 20px 50px -20px rgba(0, 0, 0, .8); }
.kind { font-size: 13px; font-weight: 600; color: var(--muted); }
h1 { font-size: clamp(40px, 5.4vw, 76px); font-weight: 800; letter-spacing: -0.045em; line-height: 1; margin: 6px 0 10px; }
.lede { color: var(--muted); font-size: 15.5px; max-width: 58ch; margin-bottom: 18px; }
.head-text .btn { height: 42px; font-size: 13.5px; }

.body { padding: 8px clamp(20px, 3vw, 40px) 0; }
.feature {
  display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 22px; align-items: center; padding: 16px; border-radius: 16px;
  background: var(--panel-2); transition: background-color .25s, transform .25s var(--ease);
}
.feature:hover { background: var(--panel-3); transform: translateY(-2px); }
.feature-cover { border-radius: 10px; }
.meta { color: var(--muted); font-size: 13px; }
.feature h2 { font-size: clamp(19px, 1.8vw, 24px); font-weight: 700; letter-spacing: -0.02em; line-height: 1.25; margin: 6px 0 8px; }
.feature p { color: #d4d4d8; font-size: 14.5px; max-width: 70ch; }
.tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.read { display: inline-flex; align-items: center; gap: 6px; margin-top: 14px; font-size: 13.5px; font-weight: 600; color: hsl(48 95% 62%); }

.list-title { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; margin: 36px 0 10px; }
.episodes { display: flex; flex-direction: column; gap: 2px; }
.ep { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 16px; align-items: center; padding: 10px 12px; border-radius: 12px; transition: background-color .2s; }
.ep:hover { background: var(--panel-2); }
.ep-cover { width: 64px; border-radius: 8px; }
.ep-text { display: flex; flex-direction: column; min-width: 0; gap: 2px; }
.ep-text strong { font-size: 15px; font-weight: 600; }
.sum { color: var(--muted); font-size: 13.5px; }
.ep-go { color: var(--faint); }
.ep:hover .ep-go { color: var(--text); }

@media (max-width: 760px) {
  .head { grid-template-columns: 1fr; align-items: start; }
  .show-cover { width: min(170px, 48%); }
  .feature { grid-template-columns: 1fr; }
  .feature-cover { width: min(220px, 60%); }
  .ep { grid-template-columns: 52px minmax(0, 1fr); }
  .ep-cover { width: 52px; }
  .ep-go { display: none; }
}
</style>
