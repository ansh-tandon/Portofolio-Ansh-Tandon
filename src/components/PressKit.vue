<script setup>
import { computed, ref } from 'vue'
import { profile, albums, linerNotes, orgs, career, orgFor } from '../data/portfolio.js'
import OrgLogo from './OrgLogo.vue'
import Icon from './Icon.vue'

// The one-sheet: what a musician sends a booker, here for a recruiter. Prints to a single A4 page.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmt = s => { const [y, m] = s.split('-').map(Number); return `${MONTHS[m - 1]} ${y}` }
const range = c => c.label || `${fmt(c.from)} – ${c.to ? fmt(c.to) : 'now'}`

const tracks = albums.flatMap(a => a.tracks)
// the headline numbers for each employer; other orgs fall back to their first tracks
const featured = { valuelabs: ['voice-agent', 'crm-migration', 'llm-gateway'] }
const metricsFor = key => {
  const ids = featured[key]
  const list = ids
    ? ids.map(id => tracks.find(t => t.id === id))
    : tracks.filter(t => orgFor(t.artist) === orgs[key])
  return list.filter(t => t && !/springer|ijacen/i.test(t.artist)).slice(0, 3)
}

const work = career.filter(l => l.kind === 'work').map(l => ({
  ...l,
  org: orgs[l.org],
  roles: [...l.clips].reverse().map(c => ({ role: c.role, dates: range(c) })),
  metrics: metricsFor(l.org)
}))
const study = career.filter(l => l.kind === 'study').map(l => {
  const org = orgs[l.org]
  const ed = linerNotes.education.find(e => e.school.includes(org.name) || org.name.includes(e.school.split(',')[0]))
  return { org, detail: ed ? ed.detail : l.clips[0].role, years: ed ? ed.years : range(l.clips[0]) }
})

const mtech = linerNotes.education[0]
const bio = linerNotes.paragraphs.slice(0, 3).map(p => p.replace(/^Hi, I’m Ansh\. /, ''))
const siteUrl = computed(() => location.origin + location.pathname)
const siteLabel = computed(() => (location.host + location.pathname).replace(/\/$/, ''))
const handle = url => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
// icons on screen; the printed page shows the text next to each icon
const contacts = computed(() => [
  { label: 'Email', icon: 'mail', href: `mailto:${profile.email}`, text: profile.email },
  { label: 'LinkedIn', icon: 'linkedin', href: profile.links.linkedin, text: handle(profile.links.linkedin), external: true },
  { label: 'GitHub', icon: 'github', href: profile.links.github, text: handle(profile.links.github), external: true },
  { label: 'Medium', icon: 'medium', href: profile.links.medium, text: handle(profile.links.medium), external: true },
  { label: 'Résumé (PDF)', icon: 'download', href: profile.links.resume, text: 'Résumé (PDF)' },
  { label: 'Portfolio', icon: 'link', href: siteUrl.value, text: siteLabel.value }
])

const summary = computed(() => [
  `${profile.name} · ${profile.role} · ${profile.location}`,
  `${mtech.detail}, ${mtech.school} (${mtech.years})`,
  '',
  ...work.flatMap(w => [
    `${w.org.name} (${w.where}): ${w.roles.map(r => `${r.role}, ${r.dates}`).join('; ')}${w.award ? ` · ${w.award}` : ''}`,
    ...w.metrics.map(t => `  - ${t.metric} ${t.metricLabel} (${t.title})`)
  ]),
  '',
  'Highlights: ' + profile.stats.map(s => `${s.value} ${s.label}`).join(' · '),
  'Education: ' + linerNotes.education.map(e => `${e.detail}, ${e.school} (${e.years})`).join('; '),
  'Skills: ' + linerNotes.skills.map(g => g.items.slice(0, 6).join(', ')).join(', '),
  '',
  `Email: ${profile.email}`,
  `LinkedIn: ${profile.links.linkedin}`,
  `GitHub: ${profile.links.github}`,
  `Portfolio: ${siteUrl.value}`
].join('\n'))

const copied = ref(false)
async function copySummary () {
  try { await navigator.clipboard.writeText(summary.value) } catch {
    const t = document.createElement('textarea'); t.value = summary.value; document.body.append(t); t.select(); document.execCommand('copy'); t.remove()
  }
  copied.value = true
  setTimeout(() => { copied.value = false }, 1800)
}
const print = () => window.print()
</script>

<template>
  <div class="presskit">
    <div class="pk-bar no-print rise">
      <p>Press kit · the whole career on one page, ready to print or forward.</p>
      <div class="pk-actions">
        <button class="btn btn-accent" type="button" @click="print"><Icon name="download" :size="16" /> Print / Save as PDF</button>
        <button class="btn btn-outline" type="button" @click="copySummary"><Icon :name="copied ? 'check' : 'copy'" :size="16" /> {{ copied ? 'Copied' : 'Copy summary' }}</button>
      </div>
    </div>

    <article class="sheet-page">
      <header class="pk-head">
        <img class="pk-photo" :src="profile.portrait" alt="" width="720" height="720" />
        <div class="pk-id">
          <h1>{{ profile.name }}</h1>
          <p class="pk-role">{{ profile.role }} · {{ profile.location }}</p>
          <p class="pk-study"><Icon class="cap" name="cap" :size="15" /> {{ mtech.detail }}, {{ mtech.school }} · {{ mtech.years }}</p>
        </div>
        <ul class="pk-contact" aria-label="Contact">
          <li v-for="c in contacts" :key="c.label">
            <a :href="c.href" :target="c.external ? '_blank' : undefined" :rel="c.external ? 'noopener' : undefined"
              :aria-label="c.label" :title="`${c.label}: ${c.text}`">
              <Icon :name="c.icon" :size="18" /><span class="ic-text">{{ c.text }}</span>
            </a>
          </li>
        </ul>
      </header>

      <div class="pk-bio">
        <p v-for="p in bio" :key="p">{{ p }}</p>
      </div>

      <ul class="pk-stats">
        <li v-for="s in profile.stats" :key="s.label"><strong>{{ s.value }}</strong><span>{{ s.label }}</span></li>
      </ul>

      <div class="pk-cols">
        <section class="pk-work">
          <h2>Experience</h2>
          <article v-for="w in work" :key="w.org.name" class="job">
            <div class="job-head">
              <OrgLogo :org="w.org" tile :height="40" />
              <div class="job-title">
                <strong>{{ w.org.name }} <span>· {{ w.where }}</span></strong>
                <span v-for="r in w.roles" :key="r.role" class="job-role">{{ r.role }} <em>{{ r.dates }}</em></span>
                <span v-if="w.award" class="job-award">{{ w.award }}</span>
              </div>
            </div>
            <ul class="job-metrics">
              <li v-for="t in w.metrics" :key="t.id"><b>{{ t.metric }}</b> {{ t.metricLabel }} <i>· {{ t.title }}</i></li>
            </ul>
          </article>
        </section>

        <aside class="pk-side">
          <section>
            <h2>Education</h2>
            <div v-for="s in study" :key="s.org.name" class="edu">
              <OrgLogo :org="s.org" tile :height="40" />
              <div>
                <strong>{{ s.org.short || s.org.name }}</strong>
                <span>{{ s.detail }}</span>
                <em>{{ s.years }}</em>
              </div>
            </div>
          </section>
          <section>
            <h2>Skills</h2>
            <dl class="skills">
              <template v-for="g in linerNotes.skills" :key="g.group">
                <dt>{{ g.group }}</dt>
                <dd>{{ g.items.join(' · ') }}</dd>
              </template>
            </dl>
          </section>
          <a class="pk-resume no-print" :href="profile.links.resume" download><Icon name="download" :size="15" /> Full résumé (PDF)</a>
        </aside>
      </div>
    </article>
  </div>
</template>

<style scoped>
.presskit { padding: clamp(20px, 3vw, 40px); padding-bottom: 48px; container-type: inline-size; }
.pk-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 16px;
}
.pk-bar p { color: var(--muted); font-size: 14px; }
.pk-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.pk-actions .btn { height: 40px; font-size: 13.5px; }

.sheet-page { background: var(--panel-2); border-radius: 18px; padding: clamp(20px, 3vw, 36px); }

.pk-head { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 14px 22px; align-items: center; }
.pk-study .cap { flex: none; margin-top: 2px; }
.pk-photo { width: 96px; height: 96px; border-radius: 50%; object-fit: cover; }
h1 { font-size: clamp(34px, 4vw, 52px); font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
.pk-role { font-size: 16px; font-weight: 600; margin-top: 6px; }
.pk-study { display: flex; align-items: flex-start; gap: 6px; color: hsl(212 95% 78%); font-size: 13.5px; font-weight: 600; margin-top: 4px; }
.pk-contact { grid-column: 2; list-style: none; display: flex; flex-wrap: wrap; gap: 8px; }
.pk-contact a {
  width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%;
  background: var(--panel-3); color: var(--text); transition: background-color .2s, color .2s, transform .2s var(--ease);
}
.pk-contact a:hover { background: var(--accent); color: #fff; transform: translateY(-2px); }
.ic-text { display: none; }

.pk-bio { margin-top: 22px; display: flex; flex-direction: column; gap: 8px; max-width: 80ch; }
.pk-bio p { font-size: 15px; color: #d4d4d8; }

.pk-stats { list-style: none; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 22px; }
.pk-stats li { background: var(--panel-3); border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; }
.pk-stats strong { font-size: clamp(20px, 2vw, 26px); font-weight: 700; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.pk-stats span { color: var(--muted); font-size: 12.5px; }

.pk-cols { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 32px; margin-top: 28px; }
h2 { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 12px; }

.job + .job { margin-top: 20px; }
.job-head { display: flex; gap: 14px; align-items: flex-start; }
.job-title { display: flex; flex-direction: column; min-width: 0; }
.job-title strong { font-size: 15.5px; }
.job-title strong span { color: var(--muted); font-weight: 500; }
.job-role { font-size: 13.5px; display: flex; flex-wrap: wrap; column-gap: 6px; }
.job-role em { font-style: normal; color: var(--muted); white-space: nowrap; }
.job-award { font-size: 12.5px; font-weight: 600; color: var(--accent-hi); }
.job-metrics { list-style: none; margin: 10px 0 0 118px; display: flex; flex-direction: column; gap: 5px; font-size: 13.5px; color: #d4d4d8; }
.job-metrics b { color: var(--text); font-variant-numeric: tabular-nums; }
.job-metrics i { font-style: normal; color: var(--muted); }

.pk-side { display: flex; flex-direction: column; gap: 24px; }
.edu { display: flex; gap: 14px; align-items: flex-start; }
.edu + .edu { margin-top: 14px; }
.edu div { display: flex; flex-direction: column; min-width: 0; }
.edu strong { font-size: 14.5px; }
.edu span { font-size: 13px; color: #d4d4d8; }
.edu em { font-style: normal; font-size: 12.5px; color: var(--muted); white-space: nowrap; }
.skills dt { font-size: 12.5px; font-weight: 700; color: var(--text); }
.skills dd { font-size: 13px; color: var(--muted); margin: 2px 0 10px; }
.pk-resume { display: inline-flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 600; color: var(--accent-hi); }
.pk-resume:hover { text-decoration: underline; }

/* the middle pane is narrow next to the player: experience on its own row, education and skills side by side */
@container (max-width: 920px) {
  .pk-cols { grid-template-columns: 1fr; gap: 28px; }
  .pk-side { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 28px; }
  .pk-resume { grid-column: 1 / -1; }
}
@container (max-width: 640px) {
  .pk-head { grid-template-columns: 72px minmax(0, 1fr); }
  .pk-photo { width: 72px; height: 72px; }
  .pk-contact { grid-column: 1 / -1; }
  .pk-side { grid-template-columns: 1fr; }
}
@container (max-width: 560px) {
  .pk-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .job-metrics { margin-left: 0; }
  .pk-actions, .pk-actions .btn { width: 100%; }
  .pk-actions .btn { justify-content: center; }
}
</style>

<!-- Print: only the sheet, on white, one A4 page. Not scoped, so it can quiet the app around it. -->
<style>
@media print {
  @page { size: A4; margin: 11mm 12mm; }
  html, body { background: #fff !important; height: auto !important; }
  body { color: #111; }
  .app { display: block !important; height: auto !important; padding: 0 !important; background: none !important; }
  .area-side, .area-now, .area-player, .mnav, .sheet, .no-print { display: none !important; }
  .area-main { overflow: visible !important; border: 0 !important; background: none !important; border-radius: 0 !important; }
  .presskit { padding: 0 !important; color: #111; font-size: 9.5pt; }
  .presskit .rise { animation: none !important; opacity: 1 !important; transform: none !important; }
  .presskit .sheet-page { background: none !important; padding: 0 !important; border-radius: 0 !important; }
  .presskit h1 { font-size: 26pt !important; color: #111; }
  .presskit h2 { font-size: 11.5pt !important; margin-bottom: 6pt !important; color: #111; border-bottom: 1.2pt solid #ff6a3d; padding-bottom: 2pt; }
  .presskit .pk-head { grid-template-columns: 62pt minmax(0, 1fr) auto !important; gap: 14pt !important; }
  .presskit .pk-contact { grid-column: 3 !important; grid-row: 1 !important; }
  .presskit .pk-photo { width: 62pt !important; height: 62pt !important; }
  .presskit .pk-contact { flex-direction: column !important; flex-wrap: nowrap !important; gap: 1pt !important; font-size: 8.5pt !important; }
  .presskit .pk-contact a, .presskit .pk-role { color: #222 !important; }
  .presskit .pk-contact a { width: auto !important; height: auto !important; display: inline-flex !important; gap: 5pt; background: none !important; border-radius: 0 !important; }
  .presskit .pk-contact svg { width: 9pt; height: 9pt; }
  .presskit .ic-text { display: inline !important; }
  .presskit .pk-side { display: flex !important; }
  .presskit .pk-study { color: #1d4f91 !important; font-size: 9pt !important; }
  .presskit .pk-role { font-size: 10.5pt !important; }
  .presskit .pk-bio { margin-top: 10pt !important; gap: 4pt !important; max-width: none !important; }
  .presskit .pk-bio p { font-size: 9.2pt !important; color: #222 !important; line-height: 1.4; }
  .presskit .pk-stats { margin-top: 10pt !important; gap: 6pt !important; grid-template-columns: repeat(4, 1fr) !important; }
  .presskit .pk-stats li { background: #f3f3f5 !important; padding: 6pt 8pt !important; border-radius: 6pt !important; }
  .presskit .pk-stats strong { font-size: 14pt !important; color: #111; }
  .presskit .pk-stats span { color: #444 !important; font-size: 8pt !important; }
  .presskit .pk-cols { grid-template-columns: 1.6fr 1fr !important; gap: 18pt !important; margin-top: 14pt !important; }
  .presskit .job + .job { margin-top: 10pt !important; }
  .presskit .job-title strong { font-size: 10.5pt !important; }
  .presskit .job-role, .presskit .job-metrics { font-size: 8.8pt !important; color: #222 !important; }
  .presskit .job-metrics { margin: 5pt 0 0 0 !important; gap: 2pt !important; }
  .presskit .job-metrics b { color: #111 !important; }
  .presskit .job-title strong span, .presskit .job-role em, .presskit .job-metrics i, .presskit .edu em, .presskit .skills dd { color: #555 !important; }
  .presskit .job-award { color: #c2410c !important; font-size: 8.5pt !important; }
  .presskit .org-tile { box-shadow: 0 0 0 0.8pt #ddd; }
  .presskit .pk-side { gap: 12pt !important; }
  .presskit .edu strong { font-size: 9.8pt !important; }
  .presskit .edu span { font-size: 8.6pt !important; color: #222 !important; }
  .presskit .edu em { font-size: 8.4pt !important; }
  .presskit .edu + .edu { margin-top: 7pt !important; }
  .presskit .skills dt { font-size: 8.6pt !important; color: #111 !important; }
  .presskit .skills dd { font-size: 8.4pt !important; margin: 1pt 0 5pt !important; }
  .presskit a { text-decoration: none; }
  .presskit .job, .presskit .edu { break-inside: avoid; }
}
</style>
