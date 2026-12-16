<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { linerNotes } from '../data/portfolio.js'
import { writing } from '../data/writing.js'
import { usePlayer } from '../composables/usePlayer.js'
import { palette, closePalette } from '../composables/usePalette.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'

// Skill search. Recruiters screen by keyword: type one and see exactly where it was used,
// with the number that came out of it, or an honest "not on record".
const { queue, playTrack } = usePlayer()

// Words that mean the same thing to a recruiter. Each key also matches its own text.
const ALIASES = {
  rag: ['retrieval', 'pgvector', 'hybrid rag', 'graphrag'],
  llm: ['language model', 'openai', 'anthropic', 'gemini', 'watsonx', 'vllm', 'langchain', 'langgraph', 'qwen', 'llama'],
  genai: ['llm', 'langgraph', 'langchain', 'rag', 'generative'],
  'generative ai': ['llm', 'langgraph', 'langchain', 'rag', 'generative'],
  agents: ['agent', 'langgraph', 'tool call', 'multi-agent'],
  agentic: ['agent', 'langgraph', 'tool call'],
  voice: ['speech', 'stt', 'tts', 'deepgram', 'twilio', 'webrtc'],
  speech: ['stt', 'tts', 'deepgram', 'voice'],
  postgres: ['postgresql', 'pgvector', 'pg_trgm'],
  sql: ['postgresql', 'duckdb', 'pgvector'],
  database: ['postgresql', 'redis', 'neo4j', 'duckdb'],
  aws: ['ecs', 'fargate', 'rds', 'elasticache', 's3'],
  cloud: ['aws', 'ibm cloud', 'ecs', 'fargate'],
  ml: ['machine learning', 'pytorch', 'xgboost', 'lightgbm', 'scikit', 'model'],
  'machine learning': ['pytorch', 'xgboost', 'lightgbm', 'scikit', 'shap'],
  'deep learning': ['pytorch', 'tensorflow', 'av-hubert', 'computer vision', 'deep learning'],
  cv: ['computer vision', 'opencv', 'dlib'],
  'computer vision': ['opencv', 'dlib', 'av-hubert'],
  nlp: ['language', 'llm', 'transliteration', 'token'],
  mlops: ['mlflow', 'evidently', 'vllm', 'ecs', 'docker', 'opentelemetry', 'prometheus'],
  observability: ['prometheus', 'opentelemetry', 'telemetry', 'evidently'],
  realtime: ['real-time', 'websocket', 'webrtc', 'streaming', 'sse'],
  'real-time': ['websocket', 'webrtc', 'streaming', 'sse'],
  streaming: ['sse', 'websocket', 'streaming'],
  etl: ['dlt', 'airflow', 'pipeline', 'migration'],
  'data engineering': ['dlt', 'airflow', 'pipeline', 'migration', 'duckdb'],
  'fine-tuning': ['qlora', 'peft', 'trl'],
  finetuning: ['qlora', 'peft', 'trl'],
  backend: ['fastapi', 'django', 'redis', 'celery', 'postgresql'],
  api: ['fastapi', 'rest', 'drf', 'sse'],
  testing: ['tests', 'evals', 'load-test', 'golden-set'],
  evals: ['golden-set', 'ragas', 'deepeval', 'evaluation', 'agreement'],
  docker: ['containeris', 'docker'],
  k8s: ['kubernetes'],
  graph: ['neo4j', 'langgraph', 'graphrag', 'pagerank']
}
// Work done in Python without saying so in every line: these tools imply it.
const IMPLIES = {
  python: ['fastapi', 'django', 'pytorch', 'langgraph', 'langchain', 'celery', 'dlt', 'airflow', 'xgboost', 'vllm', 'python', 'fairseq', 'onnx']
}

const norm = s => s.toLowerCase().replace(/[\s_]+/g, ' ').trim()
// `implied` adds tools that imply the skill (Python is implied by FastAPI); used for work only
function termsFor (q, implied = true) {
  const k = norm(q)
  return [...new Set([k, ...(ALIASES[k] || []), ...(implied ? IMPLIES[k] || [] : [])])]
}

const work = queue.filter(t => !t.album.hidden)
const skills = linerNotes.skills.flatMap(g => g.items.map(item => ({ item, group: g.group })))

const pages = [
  { label: '30-second tour', sub: 'Three projects, back to back', href: '#/tour', icon: 'play' },
  { label: 'Ask the Artist', sub: 'Ask anything about Ansh, by voice or text', href: '#/ask', icon: 'mic' },
  { label: 'Match a job', sub: 'Paste a job description and see the fit', href: '#/match', icon: 'target' },
  { label: 'Hiring playlists', sub: 'The most relevant work for your role', href: '#/playlist', icon: 'list' },
  { label: 'Press kit', sub: 'The whole career on one printable page', href: '#/presskit', icon: 'doc' },
  { label: 'Book Ansh', sub: 'Email, LinkedIn, résumé', href: '#/contact', icon: 'mail' },
  { label: 'Career Wrapped', sub: 'The career as a story, with a shareable card', href: '#/wrapped', icon: 'spark' },
  { label: 'Backstage', sub: 'Photos from work and events', href: '#/backstage', icon: 'camera' },
  { label: 'Publications', sub: 'Springer and IJACEN papers, with citations', href: '#/publications', icon: 'disc' },
  { label: 'Writing', sub: 'Articles on Medium', href: '#/writing', icon: 'medium' },
  { label: 'Liner notes', sub: 'About, education and skills', href: '#/notes', icon: 'notes' }
]
const suggestions = ['LangGraph', 'RAG', 'Python', 'FastAPI', 'PyTorch', 'AWS', 'PostgreSQL', 'WebRTC', 'vLLM', 'Kafka']

const q = ref(palette.query)
const input = ref(null)
const index = ref(0)

// where in a track the query was found; title beats tools beats prose
function matchTrack (t, terms) {
  const hit = s => terms.some(term => norm(s).includes(term))
  if (hit(t.title)) return { score: 3, where: t.summary }
  const credit = t.credits.find(hit)
  if (credit) return { score: 2, where: `Built with ${t.credits.filter(hit).join(', ')}` }
  const line = t.lyrics.find(hit)
  if (line) return { score: 1.5, where: line }
  if (hit(t.summary) || hit(t.metricLabel)) return { score: 1, where: t.summary }
  return null
}

const results = computed(() => {
  const raw = q.value.trim()
  if (!raw) return null
  const terms = termsFor(raw)
  const direct = termsFor(raw, false)
  const hit = s => direct.some(term => norm(s).includes(term))
  const tracks = work.map(t => ({ t, m: matchTrack(t, terms) })).filter(r => r.m).sort((a, b) => b.m.score - a.m.score)
  return {
    raw,
    tracks,
    skills: skills.filter(s => hit(s.item) || norm(s.group).includes(norm(raw))).slice(0, 6),
    posts: writing.filter(w => hit(w.title) || w.tags.some(hit) || hit(w.summary)).slice(0, 3),
    pages: pages.filter(p => norm(p.label).includes(norm(raw)) || norm(p.sub).includes(norm(raw)))
  }
})

// one flat list for the arrow keys, in the order shown
const items = computed(() => {
  const r = results.value
  if (!r) return pages.map(p => ({ kind: 'page', p }))
  return [
    ...r.tracks.map(x => ({ kind: 'track', ...x })),
    ...r.skills.map(s => ({ kind: 'skill', s })),
    ...r.posts.map(w => ({ kind: 'post', w })),
    ...r.pages.map(p => ({ kind: 'page', p }))
  ]
})
const companies = computed(() => results.value ? [...new Set(results.value.tracks.map(x => x.t.artist.split(' · ')[0]))] : [])
watch(q, () => { index.value = 0 })

function choose (it) {
  if (!it) return
  if (it.kind === 'track') playTrack(it.t.id)
  else if (it.kind === 'skill') location.hash = '#/notes'
  else if (it.kind === 'post') window.open(it.w.url, '_blank', 'noopener')
  else location.hash = it.p.href
  closePalette()
}
function onKey (e) {
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePalette() }
  else if (e.key === 'ArrowDown') { e.preventDefault(); index.value = Math.min(items.value.length - 1, index.value + 1); reveal() }
  else if (e.key === 'ArrowUp') { e.preventDefault(); index.value = Math.max(0, index.value - 1); reveal() }
  else if (e.key === 'Enter') { e.preventDefault(); choose(items.value[index.value]) }
}
const list = ref(null)
async function reveal () { await nextTick(); list.value?.querySelector('.row.sel')?.scrollIntoView({ block: 'nearest' }) }
const pos = it => items.value.indexOf(it)
const itemFor = (kind, key) => items.value.find(it => it.kind === kind && (it.t === key || it.s === key || it.w === key || it.p === key))

onMounted(() => { input.value?.focus(); input.value?.select() })
</script>

<template>
  <Teleport to="body">
    <div class="pal-backdrop" @mousedown.self="closePalette">
      <div class="pal" role="dialog" aria-modal="true" aria-label="Search skills and work" @keydown="onKey">
        <div class="pal-input">
          <Icon name="search" :size="20" />
          <input ref="input" v-model="q" type="text" placeholder="Search a skill, tool or project, e.g. RAG, Kafka, LangGraph"
            aria-label="Search" autocomplete="off" spellcheck="false" aria-controls="pal-list" />
          <kbd>Esc</kbd>
        </div>

        <div id="pal-list" ref="list" class="pal-body" role="listbox">
          <!-- nothing typed: suggestions and the pages -->
          <template v-if="!results">
            <p class="pal-label">Try a skill</p>
            <div class="sugg">
              <button v-for="s in suggestions" :key="s" type="button" class="chip-btn" @click="q = s">{{ s }}</button>
            </div>
            <p class="pal-label">Go to</p>
            <button v-for="(p, i) in pages" :key="p.href" type="button" role="option" class="row" :class="{ sel: index === i }"
              :aria-selected="index === i" @mouseenter="index = i" @click="choose({ kind: 'page', p })">
              <span class="row-icon"><Icon :name="p.icon" :size="18" /></span>
              <span class="row-text"><strong>{{ p.label }}</strong><span>{{ p.sub }}</span></span>
            </button>
          </template>

          <template v-else>
            <!-- the verdict, first: is it on record or not -->
            <div v-if="results.tracks.length" class="verdict yes">
              <Icon name="check" :size="18" />
              <span><strong>{{ results.raw }}</strong> — used in {{ results.tracks.length }} {{ results.tracks.length === 1 ? 'project' : 'projects' }}<template v-if="companies.length"> · {{ companies.slice(0, 3).join(', ') }}</template></span>
            </div>
            <div v-else-if="results.skills.length" class="verdict yes">
              <Icon name="check" :size="18" />
              <span><strong>{{ results.raw }}</strong> — listed in his skills</span>
            </div>
            <div v-else class="verdict no">
              <span><strong>{{ results.raw }}</strong> isn’t on record yet.</span>
              <span class="verdict-links">
                <a href="#/ask" @click="closePalette">Ask Ansh about it</a> ·
                <a href="#/match" @click="closePalette">Match your job description</a>
              </span>
            </div>

            <template v-if="results.tracks.length">
              <p class="pal-label">Work</p>
              <button v-for="x in results.tracks" :key="x.t.id" type="button" role="option" class="row"
                :class="{ sel: index === pos(itemFor('track', x.t)) }" :aria-selected="index === pos(itemFor('track', x.t))"
                @mouseenter="index = pos(itemFor('track', x.t))" @click="choose({ kind: 'track', ...x })">
                <CoverArt class="row-cover" :seed="x.t.id" :hue="x.t.album.hue" />
                <span class="row-text"><strong>{{ x.t.title }} <em>· {{ x.t.artist }}</em></strong><span>{{ x.m.where }}</span></span>
                <span class="row-metric mono">{{ x.t.metric }}</span>
              </button>
            </template>

            <template v-if="results.skills.length">
              <p class="pal-label">Skills</p>
              <button v-for="s in results.skills" :key="s.item" type="button" role="option" class="row"
                :class="{ sel: index === pos(itemFor('skill', s)) }" :aria-selected="index === pos(itemFor('skill', s))"
                @mouseenter="index = pos(itemFor('skill', s))" @click="choose({ kind: 'skill', s })">
                <span class="row-icon"><Icon name="spark" :size="16" /></span>
                <span class="row-text"><strong>{{ s.item }}</strong><span>{{ s.group }}</span></span>
              </button>
            </template>

            <template v-if="results.posts.length">
              <p class="pal-label">Writing</p>
              <button v-for="w in results.posts" :key="w.id" type="button" role="option" class="row"
                :class="{ sel: index === pos(itemFor('post', w)) }" :aria-selected="index === pos(itemFor('post', w))"
                @mouseenter="index = pos(itemFor('post', w))" @click="choose({ kind: 'post', w })">
                <span class="row-icon"><Icon name="medium" :size="16" /></span>
                <span class="row-text"><strong>{{ w.short }}</strong><span>{{ w.tags.join(' · ') }}</span></span>
                <Icon name="external" :size="15" />
              </button>
            </template>

            <template v-if="results.pages.length">
              <p class="pal-label">Pages</p>
              <button v-for="p in results.pages" :key="p.href" type="button" role="option" class="row"
                :class="{ sel: index === pos(itemFor('page', p)) }" :aria-selected="index === pos(itemFor('page', p))"
                @mouseenter="index = pos(itemFor('page', p))" @click="choose({ kind: 'page', p })">
                <span class="row-icon"><Icon :name="p.icon" :size="18" /></span>
                <span class="row-text"><strong>{{ p.label }}</strong><span>{{ p.sub }}</span></span>
              </button>
            </template>
          </template>
        </div>

        <div class="pal-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>Enter</kbd> open or play</span>
          <span class="pal-foot-hint">Searches projects, tools, skills and articles</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.pal-backdrop {
  position: fixed; inset: 0; z-index: 90; background: rgba(0, 0, 0, .6);
  display: flex; justify-content: center; align-items: flex-start; padding: 12vh 16px 16px;
  animation: fade .15s ease-out;
}
@keyframes fade { from { opacity: 0; } }
.pal {
  width: min(640px, 100%); max-height: min(560px, 76vh); display: flex; flex-direction: column;
  background: var(--panel); border: 1px solid var(--line); border-radius: 16px; overflow: hidden;
  box-shadow: 0 30px 80px -20px rgba(0, 0, 0, .8); animation: pop .18s var(--ease);
}
@keyframes pop { from { transform: translateY(8px) scale(.98); opacity: 0; } }
.pal-input { display: flex; align-items: center; gap: 12px; padding: 0 16px; height: 58px; border-bottom: 1px solid var(--line); color: var(--muted); }
.pal-input input { flex: 1; min-width: 0; height: 100%; background: none; border: 0; outline: none; color: var(--text); font: inherit; font-size: 16px; }
.pal-input input::placeholder { color: #71717a; }
kbd {
  font: 600 11px/1 inherit; color: var(--muted); padding: 4px 6px; border-radius: 6px; background: var(--panel-3);
}
.pal-body { flex: 1; overflow-y: auto; padding: 8px; scrollbar-width: thin; }
.pal-label { font-size: 12px; font-weight: 600; color: var(--muted); padding: 12px 10px 6px; }
.sugg { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 8px 4px; }
.chip-btn {
  height: 32px; padding: 0 12px; border-radius: 999px; background: var(--panel-2); color: var(--text);
  font-size: 13px; font-weight: 600; transition: background-color .15s;
}
.chip-btn:hover { background: var(--panel-3); }

.row {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 10px; border-radius: 10px; text-align: left; color: var(--text);
}
.row.sel { background: var(--panel-3); }
.row-icon { width: 36px; height: 36px; flex: none; display: grid; place-items: center; border-radius: 8px; background: var(--panel-2); color: var(--muted); }
.row-cover { width: 36px; border-radius: 6px; flex: none; }
.row-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.row-text strong { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row-text strong em { font-style: normal; font-weight: 500; color: var(--muted); }
.row-text > span { font-size: 12.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row-metric { font-size: 13px; color: var(--accent-hi); flex: none; }
.row > svg { color: var(--muted); flex: none; }

.verdict { display: flex; align-items: flex-start; gap: 10px; margin: 4px 4px 4px; padding: 12px 14px; border-radius: 12px; font-size: 14px; line-height: 1.45; }
.verdict.yes { background: rgba(74, 222, 128, .1); color: #bbf7d0; }
.verdict.yes svg { color: #4ade80; flex: none; margin-top: 1px; }
.verdict.no { flex-direction: column; gap: 4px; background: var(--panel-2); color: var(--text); }
.verdict strong { color: #fff; }
.verdict-links { color: var(--muted); font-size: 13px; }
.verdict-links a { color: var(--accent-hi); font-weight: 600; }
.verdict-links a:hover { text-decoration: underline; }

.pal-foot { display: flex; gap: 16px; align-items: center; padding: 10px 16px; border-top: 1px solid var(--line); font-size: 12px; color: var(--muted); }
.pal-foot kbd { margin-right: 4px; }
.pal-foot-hint { margin-left: auto; }
@media (max-width: 640px) {
  .pal-backdrop { padding: 12px; align-items: stretch; }
  .pal { max-height: none; }
  .pal-foot { display: none; }
  .pal-input kbd { display: none; }
}
@media (prefers-reduced-motion: reduce) { .pal-backdrop, .pal { animation: none; } }
</style>
