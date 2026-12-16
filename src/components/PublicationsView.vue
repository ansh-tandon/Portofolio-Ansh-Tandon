<script setup>
import { computed, ref } from 'vue'
import { publications, apa, bibtex } from '../data/publications.js'
import { usePlayer } from '../composables/usePlayer.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'
import ShareButton from './ShareButton.vue'

// Each paper is a 7" single: a sleeve with the record peeking out. Hover pulls the record out,
// playing it spins the record and plays the paper's track in the player.
const { state, current, playTrack } = usePlayer()
const props = defineProps({ id: { type: String, default: '' } })
const sel = ref((publications.find(p => p.id === props.id) || publications[0]).id)
const pub = computed(() => publications.find(p => p.id === sel.value))
const spinning = p => state.playing && current.value.id === p.track
const fmt = ref('apa')
const citation = computed(() => (fmt.value === 'apa' ? apa(pub.value) : bibtex(pub.value)))
const copied = ref(false)
async function copy () {
  try { await navigator.clipboard.writeText(citation.value) } catch {
    const t = document.createElement('textarea'); t.value = citation.value; document.body.append(t); t.select(); document.execCommand('copy'); t.remove()
  }
  copied.value = true
  setTimeout(() => { copied.value = false }, 1600)
}
function play (p) { sel.value = p.id; playTrack(p.track) }
</script>

<template>
  <div class="pubs">
    <header class="pubs-head rise">
      <h1>Publications</h1>
      <p>Peer-reviewed papers, pressed as singles. Pick one to read its liner notes, or play it.</p>
    </header>

    <div class="shelf">
      <div v-for="(p, i) in publications" :key="p.id" class="single rise" :class="{ on: sel === p.id, spin: spinning(p) }" :style="{ '--d': 80 + i * 90 + 'ms', '--h': p.hue }">
        <button type="button" class="single-btn" :aria-pressed="sel === p.id" :aria-label="`${p.short}, ${p.label}${p.year ? ', ' + p.year : ''}. Show details`" @click="sel = p.id">
          <span class="vinyl" aria-hidden="true">
            <span class="grooves" />
            <span class="label"><b>{{ p.label }}</b><i>{{ p.year || 'single' }}</i></span>
          </span>
          <span class="sleeve">
            <CoverArt :seed="p.id + '-single'" :hue="p.hue" :title="p.short" :subtitle="`${p.label}${p.year ? ' · ' + p.year : ''}`" />
          </span>
        </button>
        <button class="play-fab sleeve-play" type="button" :aria-label="spinning(p) ? `Pause ${p.short}` : `Play ${p.short}`" @click="play(p)">
          <Icon :name="spinning(p) ? 'pause' : 'play'" :size="20" />
        </button>
      </div>
    </div>

    <Transition name="swap" mode="out-in">
      <article :key="pub.id" class="notes" :style="{ '--h': pub.hue }">
        <p class="notes-kind">{{ pub.kind }}<template v-if="pub.year"> · {{ pub.year }}</template></p>
        <h2>{{ pub.title }}</h2>
        <p v-if="pub.authors" class="authors">
          <template v-for="(a, k) in pub.authors" :key="a"><span :class="{ me: a === 'Ansh Tandon' }">{{ a }}</span><template v-if="k < pub.authors.length - 1">, </template></template>
        </p>

        <dl class="facts">
          <div><dt>Published in</dt><dd>{{ pub.venue }}</dd></div>
          <div v-if="pub.series"><dt>Series</dt><dd>{{ pub.series }}</dd></div>
          <div v-if="pub.publisher"><dt>Publisher</dt><dd>{{ pub.publisher }}<template v-if="pub.pages && !pub.volume"> · pp. {{ pub.pages }}</template></dd></div>
          <div v-if="pub.volume"><dt>Issue</dt><dd>Vol. {{ pub.volume }}, Issue {{ pub.issue }}<template v-if="pub.pages"> · pp. {{ pub.pages }}</template></dd></div>
          <div v-if="pub.doi"><dt>DOI</dt><dd class="mono">{{ pub.doi }}</dd></div>
        </dl>

        <ul v-if="pub.numbers" class="numbers">
          <li v-for="n in pub.numbers" :key="n.label"><strong>{{ n.value }}</strong><span>{{ n.label }}</span></li>
        </ul>

        <p class="summary">{{ pub.summary }}</p>
        <div class="topics"><span v-for="t in pub.topics" :key="t" class="chip">{{ t }}</span></div>

        <div class="actions">
          <button class="btn btn-accent" type="button" @click="play(pub)">
            <Icon :name="spinning(pub) ? 'pause' : 'play'" :size="16" /> {{ spinning(pub) ? 'Pause' : 'Play the single' }}
          </button>
          <a v-if="pub.url" class="icon-link" :href="pub.url" target="_blank" rel="noopener" :aria-label="`Read on ${pub.label}`" :title="`Read on ${pub.label}`">
            <Icon name="external" :size="18" />
          </a>
          <ShareButton class="icon-link" icon :path="`paper/${pub.id}`" :title="pub.short" />
          <a class="icon-link" href="#/ask" aria-label="Ask Ansh about this paper" title="Ask Ansh about this paper"><Icon name="mic" :size="18" /></a>
        </div>

        <details v-if="pub.abstract" class="abstract">
          <summary>Read the abstract</summary>
          <p>{{ pub.abstract }}</p>
        </details>

        <section class="cite">
          <div class="cite-head">
            <h3>Cite</h3>
            <div class="seg" role="tablist" aria-label="Citation format">
              <button type="button" role="tab" :aria-selected="fmt === 'apa'" :class="{ on: fmt === 'apa' }" @click="fmt = 'apa'">APA</button>
              <button type="button" role="tab" :aria-selected="fmt === 'bib'" :class="{ on: fmt === 'bib' }" @click="fmt = 'bib'">BibTeX</button>
            </div>
            <button class="icon-link sm" type="button" :aria-label="copied ? 'Copied' : 'Copy citation'" :title="copied ? 'Copied' : 'Copy citation'" @click="copy">
              <Icon :name="copied ? 'check' : 'copy'" :size="17" />
            </button>
          </div>
          <pre class="cite-text">{{ citation }}</pre>
        </section>
      </article>
    </Transition>
  </div>
</template>

<style scoped>
.pubs { padding: clamp(24px, 3.5vw, 48px) clamp(20px, 3vw, 40px) 56px; container-type: inline-size; }
.pubs-head h1 { font-size: clamp(40px, 6vw, 72px); font-weight: 800; letter-spacing: -0.045em; line-height: .95; }
.pubs-head p { color: var(--muted); font-size: 15.5px; margin-top: 10px; max-width: 60ch; }

/* the shelf: sleeves with their records sticking out to the right */
.shelf { display: flex; flex-wrap: wrap; gap: 28px 96px; margin: 36px 0 40px; padding-right: 60px; }
.single { position: relative; width: clamp(180px, 26cqw, 240px); }
.single-btn { position: relative; display: block; width: 100%; aspect-ratio: 1; padding: 0; border: 0; background: none; cursor: pointer; }
.sleeve {
  position: absolute; inset: 0; z-index: 2; border-radius: 6px; overflow: hidden;
  box-shadow: 0 24px 50px -22px rgba(0, 0, 0, .9); transition: transform .5s var(--ease);
}
.single.on .sleeve { box-shadow: 0 0 0 3px hsl(var(--h) 85% 62%), 0 24px 50px -22px rgba(0, 0, 0, .9); }
.vinyl {
  position: absolute; z-index: 1; top: 4%; left: 4%; width: 92%; aspect-ratio: 1; border-radius: 50%;
  background: #0b0b0d; box-shadow: 0 10px 30px -12px rgba(0, 0, 0, .9);
  transform: translateX(22%); transition: transform .6s var(--ease);
}
.single:hover .vinyl, .single.on .vinyl, .single-btn:focus-visible .vinyl { transform: translateX(46%); }
.grooves {
  position: absolute; inset: 0; border-radius: 50%;
  background:
    repeating-radial-gradient(circle at 50% 50%, rgba(255, 255, 255, .07) 0 1px, transparent 1px 4px),
    conic-gradient(from 30deg, rgba(255, 255, 255, .0), rgba(255, 255, 255, .1) 10%, rgba(255, 255, 255, 0) 20%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, .08) 60%, rgba(255, 255, 255, 0) 70%);
}
.label {
  position: absolute; top: 50%; left: 50%; width: 36%; aspect-ratio: 1; margin: -18% 0 0 -18%; border-radius: 50%;
  background: hsl(var(--h) 80% 55%); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; line-height: 1.1;
}
.label::after { content: ''; position: absolute; width: 8%; aspect-ratio: 1; border-radius: 50%; background: #0b0b0d; }
.label b { font-size: 12px; font-weight: 800; letter-spacing: -0.01em; transform: translateY(-9px); }
.label i { font-style: normal; font-size: 10px; opacity: .85; transform: translateY(9px); }
/* the record spins (label included) while its track plays */
.single.spin .vinyl > * { animation: spin 3.2s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.single.spin .label b { transform: translateY(-9px); }
.sleeve-play { position: absolute; z-index: 3; left: 12px; bottom: 12px; width: 46px; height: 46px; opacity: 0; transform: translateY(6px); transition: opacity .25s, transform .25s var(--ease); }
.single:hover .sleeve-play, .single.on .sleeve-play, .single.spin .sleeve-play, .sleeve-play:focus-visible { opacity: 1; transform: none; }

/* liner notes for the selected paper */
.notes { background: var(--panel-2); border-radius: 18px; padding: clamp(20px, 3cqw, 32px); max-width: 860px; }
.notes-kind { color: hsl(var(--h) 90% 72%); font-size: 13px; font-weight: 600; }
.notes h2 { font-size: clamp(22px, 2.6cqw, 30px); font-weight: 800; letter-spacing: -0.03em; line-height: 1.15; margin: 6px 0 10px; }
.authors { font-size: 14.5px; color: #d4d4d8; }
.authors .me { color: #fff; font-weight: 700; }
.facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 24px; margin: 18px 0; }
.facts dt { font-size: 12px; font-weight: 600; color: var(--muted); }
.facts dd { font-size: 14px; margin: 2px 0 0; }
.summary { font-size: 15px; color: #e4e4e7; max-width: 68ch; }
.topics { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.actions { display: flex; align-items: center; gap: 8px; margin-top: 20px; }
.actions .btn { height: 42px; }
.icon-link {
  width: 42px; height: 42px; display: grid; place-items: center; border-radius: 50%; flex: none;
  background: var(--panel-3); color: var(--text); transition: background-color .2s, color .2s, transform .2s var(--ease);
}
.icon-link:hover { background: var(--accent); color: #fff; transform: translateY(-2px); }
.icon-link.sm { width: 34px; height: 34px; }
.numbers { list-style: none; display: flex; flex-wrap: wrap; gap: 10px; margin: 0 0 16px; padding: 0; }
.numbers li { display: flex; flex-direction: column; min-width: 140px; padding: 12px 14px; border-radius: 12px; background: var(--panel-3); }
.numbers strong { font-size: 24px; font-weight: 800; letter-spacing: -0.03em; color: hsl(var(--h) 90% 70%); font-variant-numeric: tabular-nums; }
.numbers span { font-size: 12.5px; color: var(--muted); max-width: 22ch; }
.abstract { margin-top: 20px; }
.abstract summary { cursor: pointer; font-size: 14px; font-weight: 600; color: var(--text); list-style: none; display: inline-flex; align-items: center; gap: 6px; }
.abstract summary::-webkit-details-marker { display: none; }
.abstract summary::before { content: '+'; display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: var(--panel-3); font-size: 14px; }
.abstract[open] summary::before { content: '−'; }
.abstract p { margin-top: 10px; font-size: 14px; line-height: 1.65; color: #d4d4d8; max-width: 75ch; }

.cite { margin-top: 24px; background: var(--panel-3); border-radius: 12px; padding: 12px 14px 14px; }
.cite-head { display: flex; align-items: center; gap: 10px; }
.cite-head h3 { font-size: 14px; font-weight: 700; margin-right: auto; }
.seg { display: inline-flex; background: var(--panel-2); border-radius: 999px; padding: 3px; }
.seg button { height: 28px; padding: 0 12px; border-radius: 999px; font-size: 12.5px; font-weight: 600; color: var(--muted); }
.seg button.on { background: var(--text); color: var(--bg); }
.cite-text { margin-top: 10px; white-space: pre-wrap; word-break: break-word; font-size: 12.5px; line-height: 1.55; color: #d4d4d8; font-family: 'Geist Mono', ui-monospace, monospace; }

@container (max-width: 560px) {
  .shelf { gap: 28px; padding-right: 0; }
  .single { width: 62%; }
  .facts { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .single.spin .vinyl > * { animation: none; }
  .vinyl, .sleeve { transition: none; }
}
</style>
