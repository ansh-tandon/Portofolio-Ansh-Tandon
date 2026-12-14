// A small, local answer engine for "Ask the Artist".
// Order: a known topic → a named skill → the closest track → an honest "not on my record".
import { topics, unknownAnswer, starters } from '../data/ask.js'
import { albums, linerNotes } from '../data/portfolio.js'

const tracks = albums.flatMap(a => a.tracks.map(t => ({ ...t, albumTitle: a.title })))
const STOP = new Set('a an and are about any did do does for from have has how i in is it its me my of on or tell that the this to was what when where which who why with you your can could would should please ever done used use using work worked'.split(' '))

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const norm = s => ' ' + s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9.+#\- ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '

// whole words only; a trailing * allows any ending (opportunit* → opportunity, opportunities)
function keyRegex (key) {
  const prefix = key.endsWith('*')
  const k = esc(key.toLowerCase().replace(/\*$/, ''))
  return new RegExp(`(^|[^a-z0-9])${k}${prefix ? '' : '([^a-z0-9]|$)'}`)
}
const topicIndex = topics.map(t => ({ ...t, res: t.keys.map(k => ({ re: keyRegex(k), w: k.includes(' ') ? 2.5 : 1 })) }))

// skill name → tracks that use it
const skillIndex = new Map()
function addSkill (name, group) {
  const key = name.toLowerCase()
  if (!skillIndex.has(key)) skillIndex.set(key, { name, group, tracks: new Set(), re: keyRegex(name.replace(/\s*\(.*\)/, '')) })
  return skillIndex.get(key)
}
linerNotes.skills.forEach(g => g.items.forEach(s => addSkill(s, g.group)))
tracks.forEach(t => t.credits.forEach(c => addSkill(c, null).tracks.add(t.id)))
skillIndex.forEach(s => {
  const word = s.name.toLowerCase()
  tracks.forEach(t => { if ((t.lyrics.join(' ') + ' ' + t.title).toLowerCase().includes(word)) s.tracks.add(t.id) })
})

const titleOf = id => tracks.find(t => t.id === id)?.title
const list = arr => arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]

export function ask (question) {
  const q = norm(question)
  if (q.trim().length < 2) return null

  // 1. topics
  let best = null, bestScore = 0
  for (const t of topicIndex) {
    const s = t.res.reduce((sum, r) => sum + (r.re.test(q) ? r.w : 0), 0)
    if (s > bestScore) { best = t; bestScore = s }
  }

  // 2. a named skill ("have you used Redis?") beats a generic topic
  const skills = [...skillIndex.values()].filter(s => s.name.length > 1 && s.re.test(q))
  const generic = !best || ['skills', 'experience', 'hello'].includes(best.id)
  if (skills.length && generic) {
    const s = skills.sort((a, b) => b.name.length - a.name.length)[0]
    const used = [...s.tracks]
    const text = used.length
      ? `Yes. I’ve used ${s.name} in ${list(used.slice(0, 3).map(titleOf))}.${s.group ? ` It sits in my ${s.group.toLowerCase()} toolkit.` : ''}`
      : `Yes, ${s.name} is part of my ${s.group ? s.group.toLowerCase() + ' ' : ''}toolkit, though it isn’t tied to a specific track here.`
    return { text, tracks: used.slice(0, 3), follow: ['What’s your tech stack?', 'What’s the project you’re proudest of?'], source: 'skills' }
  }

  if (best && bestScore >= 1) {
    return { text: best.answer, tracks: best.tracks || [], follow: best.follow || defaultFollow(best.id), action: best.action, source: best.id }
  }

  // 3. closest track by plain word overlap
  const words = q.trim().split(' ').filter(w => w.length > 2 && !STOP.has(w))
  if (words.length) {
    let top = null, topScore = 0
    for (const t of tracks) {
      const hay = (t.title + ' ' + t.artist + ' ' + t.summary + ' ' + t.lyrics.join(' ') + ' ' + t.credits.join(' ')).toLowerCase()
      const s = words.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0)
      if (s > topScore) { top = t; topScore = s }
    }
    if (top && topScore >= Math.min(2, words.length)) {
      return {
        text: `The closest thing on my record is ${top.title}, from ${top.albumTitle}. ${top.summary} Headline number: ${top.metric}, ${top.metricLabel}.`,
        tracks: [top.id], follow: defaultFollow(), source: 'search'
      }
    }
  }

  // 4. honest fallback
  return { text: unknownAnswer, tracks: [], follow: starters.slice(0, 4), source: 'unknown' }
}

function defaultFollow (except) {
  return starters.filter(s => !s.toLowerCase().includes(except || '~')).slice(1, 4)
}

// Skills from my record that a piece of text names, with the tracks that use them (used by the offline job matcher).
export function skillsIn (text) {
  const q = norm(text)
  const found = new Map()
  for (const s of skillIndex.values()) {
    if (s.name.length < 2 || !s.re.test(q)) continue
    const key = s.name.toLowerCase().replace(/\s*\(.*\)/, '')
    const prev = found.get(key)
    if (!prev || s.tracks.size > prev.tracks.length) found.set(key, { name: s.name, group: s.group, tracks: [...s.tracks] })
  }
  return [...found.values()].sort((a, b) => b.tracks.length - a.tracks.length)
}
