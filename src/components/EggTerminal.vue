<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { profile } from '../data/portfolio.js'
import { egg } from '../composables/useEgg.js'
import { usePlayer } from '../composables/usePlayer.js'
import Icon from './Icon.vue'

const { state, isCurrent, toggle } = usePlayer()

// [text, kind] · kinds: cmd (typed out), out, ok, hi
const script = [
  ['sudo hire ansh', 'cmd'],
  ['[sudo] password for recruiter: ••••••••', 'out'],
  ['recruiter is in the sudoers file. This incident will not be reported.', 'out'],
  ['Resolving dependencies for ansh-tandon@latest …', 'out'],
  ['+ real-time voice agents ........ 580 ms p95', 'ok'],
  ['+ data migration ................ 5.03M rows in ~5 min', 'ok'],
  ['+ search tuning ................. 9.5 s → 65 ms', 'ok'],
  ['+ test suites ................... 3,900 tests', 'ok'],
  ['+ B.Tech CGPA ................... 9.51', 'ok'],
  ['Unlocked: Hidden Track · “sudo hire ansh” is now playing.', 'hi'],
  [`Next step: ${profile.email}`, 'hi']
]

const lines = ref([])
const done = ref(false)
const closeBtn = ref(null)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
let timers = []
const later = (fn, ms) => timers.push(setTimeout(fn, ms))

function run () {
  if (reduce) { lines.value = script.map(([t, k]) => ({ t, k })); done.value = true; return }
  let at = 250
  const [cmd] = script[0]
  const first = { t: '', k: 'cmd' }
  lines.value = [first]
  for (let i = 1; i <= cmd.length; i++) later(() => { first.t = cmd.slice(0, i); lines.value = [...lines.value] }, at += 55)
  at += 350
  script.slice(1).forEach(([t, k]) => later(() => { lines.value = [...lines.value, { t, k }] }, at += k === 'ok' ? 170 : 420))
  later(() => { done.value = true; nextTick(() => closeBtn.value?.focus()) }, at + 200)
}

function close () { egg.open = false }
function onKey (e) { if (e.key === 'Escape') { e.stopPropagation(); close() } }

onMounted(() => { run(); addEventListener('keydown', onKey, true); nextTick(() => closeBtn.value?.focus()) })
onBeforeUnmount(() => { timers.forEach(clearTimeout); removeEventListener('keydown', onKey, true) })

const mailto = `mailto:${profile.email}?subject=${encodeURIComponent('sudo hire ansh')}&body=${encodeURIComponent('Hi Ansh,\n\nI found the hidden track. Let’s talk.\n\n')}`
</script>

<template>
  <div class="egg" role="dialog" aria-modal="true" aria-label="Hidden track unlocked" @click.self="close">
    <div class="term">
      <div class="bar">
        <span class="dots" aria-hidden="true"><i /><i /><i /></span>
        <span class="name mono">recruiter@portfolio: ~</span>
        <button ref="closeBtn" type="button" class="x" aria-label="Close" @click="close"><Icon name="close" :size="18" /></button>
      </div>
      <div class="screen mono" aria-live="polite">
        <p v-for="(l, i) in lines" :key="i" :class="l.k">
          <span v-if="l.k === 'cmd'" class="prompt">recruiter@portfolio:~$ </span>{{ l.t }}<span v-if="l.k === 'cmd' && !done && i === 0" class="cursor" />
        </p>
      </div>
      <div class="actions" :class="{ show: done }">
        <button type="button" class="btn btn-outline" @click="toggle">
          <Icon :name="state.playing && isCurrent('sudo-hire') ? 'pause' : 'play'" :size="16" />
          {{ state.playing && isCurrent('sudo-hire') ? 'Pause the hidden track' : 'Play the hidden track' }}
        </button>
        <a class="btn btn-accent" :href="mailto"><Icon name="mail" :size="16" /> Email Ansh</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.egg { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 20px; background: rgba(4, 6, 5, .82); animation: fade .25s both; }
@keyframes fade { from { opacity: 0; } }
.term {
  width: min(720px, 100%); border-radius: 14px; overflow: hidden; background: #0b0f0c;
  box-shadow: 0 30px 90px -20px rgba(0, 0, 0, .9), 0 0 0 1px rgba(61, 220, 132, .18), 0 0 60px -10px rgba(61, 220, 132, .25);
  animation: pop .35s var(--ease) both;
}
@keyframes pop { from { transform: translateY(14px) scale(.98); opacity: 0; } }
.bar { display: flex; align-items: center; gap: 12px; padding: 10px 12px; background: #141a16; }
.dots { display: flex; gap: 6px; }
.dots i { width: 11px; height: 11px; border-radius: 50%; background: #ff5f57; }
.dots i:nth-child(2) { background: #febc2e; }
.dots i:nth-child(3) { background: #28c840; }
.name { flex: 1; text-align: center; color: #7d8a80; font-size: 12.5px; }
.x { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; color: #7d8a80; }
.x:hover { background: rgba(255, 255, 255, .08); color: #e6ede8; }
.screen { padding: 18px 20px 8px; min-height: 330px; font-size: 14px; line-height: 1.75; color: #b8c4bb; overflow-x: auto; }
.screen p { white-space: pre-wrap; animation: in .18s both; }
@keyframes in { from { opacity: 0; transform: translateY(3px); } }
.prompt { color: #3ddc84; }
.cmd { color: #e6ede8; }
.ok { color: #6be3a0; }
.hi { color: #ff8a63; font-weight: 500; }
.cursor { display: inline-block; width: 8px; height: 1.1em; vertical-align: -3px; margin-left: 1px; background: #3ddc84; animation: blink .9s steps(2) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.actions { display: flex; gap: 10px; flex-wrap: wrap; padding: 12px 20px 20px; opacity: 0; transform: translateY(6px); transition: opacity .3s, transform .3s var(--ease); pointer-events: none; }
.actions.show { opacity: 1; transform: none; pointer-events: auto; }
.actions .btn { height: 40px; font-size: 13.5px; }
@media (max-width: 560px) { .screen { font-size: 12px; min-height: 300px; } }
@media (prefers-reduced-motion: reduce) { .egg, .term, .screen p { animation: none; } }
</style>
