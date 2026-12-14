<script setup>
import { reactive, ref } from 'vue'
import { profile } from '../data/portfolio.js'
import CoverArt from './CoverArt.vue'
import Icon from './Icon.vue'

const types = ['A full-time role', 'A project or collaboration', 'Research or writing', 'Just saying hi']
const form = reactive({ name: '', org: '', type: types[0], message: '' })
const note = ref('')
const copied = ref(false)

function send () {
  if (!form.name.trim() || !form.message.trim()) {
    note.value = !form.name.trim() ? 'Add your name so I know who’s calling.' : 'Add a message, even a short one.'
    return
  }
  const subject = `${form.type} · from ${form.name.trim()}${form.org.trim() ? ' (' + form.org.trim() + ')' : ''}`
  const body = `${form.message.trim()}\n\n${form.name.trim()}${form.org.trim() ? '\n' + form.org.trim() : ''}`
  location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  note.value = `Your email app should open with this written. If not, write to ${profile.email}.`
}
async function copy () {
  try { await navigator.clipboard.writeText(profile.email); copied.value = true; setTimeout(() => (copied.value = false), 1800) }
  catch { location.href = `mailto:${profile.email}` }
}
</script>

<template>
  <div class="contact">
    <section class="hero">
      <div class="cover rise"><CoverArt seed="book-ansh" :hue="350" title="Book Ansh" subtitle="roles · collabs" /></div>
      <div>
        <p class="kind rise" style="--d:60ms">Booking</p>
        <h1 class="rise" style="--d:100ms">Book Ansh</h1>
        <p class="meta rise" style="--d:140ms">Hiring, building something that talks, or swapping notes on agents and RAG.</p>
      </div>
    </section>

    <div class="body">
      <form class="form rise" style="--d:180ms" novalidate @submit.prevent="send">
        <div class="two">
          <label><span>Your name</span><input v-model="form.name" type="text" autocomplete="name" placeholder="Jane Doe" required></label>
          <label><span>Company or project</span><input v-model="form.org" type="text" autocomplete="organization" placeholder="Optional"></label>
        </div>
        <fieldset>
          <legend>What’s it about?</legend>
          <div class="types">
            <label v-for="t in types" :key="t" class="type" :class="{ on: form.type === t }">
              <input v-model="form.type" type="radio" name="type" :value="t" class="visually-hidden">{{ t }}
            </label>
          </div>
        </fieldset>
        <label><span>Message</span><textarea v-model="form.message" rows="5" placeholder="Tell me what you’re building…" required /></label>
        <div class="send-row">
          <button class="btn btn-accent send" type="submit"><Icon name="mail" :size="17" /> Send the request</button>
          <p class="note" role="status">{{ note }}</p>
        </div>
      </form>

      <aside class="direct rise" style="--d:240ms">
        <h2>Or reach me directly</h2>
        <button class="row" type="button" @click="copy">
          <Icon :name="copied ? 'check' : 'copy'" :size="18" />
          <span><strong>{{ profile.email }}</strong><small>{{ copied ? 'Copied' : 'Click to copy' }}</small></span>
        </button>
        <a class="row" :href="profile.links.linkedin" target="_blank" rel="noopener"><Icon name="linkedin" :size="18" /><span><strong>LinkedIn</strong><small>ansh-tandon</small></span></a>
        <a class="row" :href="profile.links.github" target="_blank" rel="noopener"><Icon name="github" :size="18" /><span><strong>GitHub</strong><small>ansh-tandon</small></span></a>
        <a v-if="profile.links.medium" class="row" :href="profile.links.medium" target="_blank" rel="noopener"><Icon name="medium" :size="18" /><span><strong>Medium</strong><small>Essays</small></span></a>
        <a class="row" :href="profile.links.resume" download><Icon name="download" :size="18" /><span><strong>Résumé</strong><small>PDF</small></span></a>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.hero {
  display: grid; grid-template-columns: clamp(150px, 15vw, 200px) minmax(0, 1fr); gap: clamp(20px, 3vw, 32px); align-items: end;
  padding: clamp(28px, 4vw, 56px) clamp(20px, 3vw, 40px) 28px;
  background: linear-gradient(180deg, hsl(350 85% 55% / .18), transparent 90%);
}
.cover { border-radius: 10px; overflow: hidden; box-shadow: 0 24px 60px -20px rgba(0,0,0,.8); }
.kind { font-size: 13px; font-weight: 600; }
h1 { font-size: clamp(40px, 6vw, 84px); font-weight: 800; letter-spacing: -0.045em; line-height: .95; margin: 6px 0 10px; }
.meta { color: var(--muted); max-width: 56ch; }
.body { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 24px; padding: 12px clamp(20px, 3vw, 40px) 56px; align-items: start; }
.form, .direct { background: var(--panel-2); border: 1px solid var(--line); border-radius: 14px; padding: clamp(18px, 2.4vw, 28px); }
.form { display: grid; gap: 18px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
label > span, legend { display: block; font-size: 13px; font-weight: 600; color: var(--muted); margin-bottom: 8px; }
fieldset { border: 0; padding: 0; margin: 0; }
input, textarea {
  width: 100%; background: var(--panel-3); border: 1px solid transparent; border-radius: 10px; padding: 12px 14px; font-size: 15px;
  transition: border-color .2s, background-color .2s; resize: vertical;
}
input::placeholder, textarea::placeholder { color: var(--faint); }
input:focus, textarea:focus { outline: none; border-color: rgba(255,106,61,.6); background: #26262d; }
.types { display: flex; flex-wrap: wrap; gap: 8px; }
.type {
  height: 36px; padding: 0 14px; display: inline-flex; align-items: center; border-radius: 999px; cursor: pointer;
  background: var(--panel-3); font-size: 13.5px; font-weight: 600; transition: background-color .2s, color .2s;
}
.type:hover { background: #2c2c34; }
.type.on { background: var(--text); color: var(--bg); }
.type:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
.send-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.send { height: 48px; padding: 0 24px; }
.note { color: var(--muted); font-size: 13px; }
.direct h2 { font-size: 17px; font-weight: 700; margin-bottom: 12px; }
.row {
  display: flex; align-items: center; gap: 14px; width: 100%; text-align: left; padding: 12px; border-radius: 10px;
  color: var(--muted); transition: background-color .2s, color .2s;
}
.row:hover { background: var(--panel-3); color: var(--text); }
.row span { display: flex; flex-direction: column; min-width: 0; }
.row strong { color: var(--text); font-weight: 600; overflow-wrap: anywhere; }
.row small { font-size: 12.5px; }
@media (max-width: 1000px) { .body { grid-template-columns: 1fr; } }
@media (max-width: 640px) { .hero { grid-template-columns: 1fr; } .cover { width: 160px; } .two { grid-template-columns: 1fr; } }
</style>
