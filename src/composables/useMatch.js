// Job-description matcher. Live: POST /api/match (server/match-handler.js), a full read by Claude.
// Offline (static host or no key): checks which skills the posting names against my record.
import { skillsIn } from './useAsk.js'
import { trackById } from './usePlayer.js'
import { profile } from '../data/portfolio.js'

export const MIN_JD = 80

export class MatchError extends Error {
  constructor (code) { super(code); this.code = code }
}

let unavailable = false

export async function matchLive (jd, signal) {
  if (unavailable) throw new MatchError('unavailable')
  let res
  try {
    res = await fetch(new URL('api/match', document.baseURI), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jd }),
      signal
    })
  } catch (e) {
    throw new MatchError(e?.name === 'AbortError' ? 'aborted' : 'network')
  }
  const isJson = (res.headers.get('content-type') || '').includes('application/json')
  const data = isJson ? await res.json().catch(() => ({})) : {}
  if (!res.ok || !data.result) {
    if (!isJson || [404, 405, 501, 503].includes(res.status)) unavailable = true
    throw new MatchError(data.error || 'unavailable')
  }
  return { ...data.result, live: true, model: data.model, ms: data.ms }
}

const list = arr => arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]

export function matchOffline (jd) {
  const skills = skillsIn(jd).slice(0, 10)
  const requirements = skills.map(s => {
    const titles = s.tracks.slice(0, 2).map(id => trackById(id)?.title).filter(Boolean)
    return {
      requirement: s.name,
      status: s.tracks.length ? 'strong' : 'partial',
      evidence: titles.length
        ? `Used in ${list(titles)}.`
        : `Listed in my ${s.group ? s.group.toLowerCase() + ' ' : ''}toolkit, but not tied to a specific track here.`,
      tracks: s.tracks.slice(0, 3)
    }
  })

  // tracks ranked by how many of the posting's skills they use
  const score = new Map()
  skills.forEach(s => s.tracks.forEach(id => score.set(id, [...(score.get(id) || []), s.name])))
  const setlist = [...score.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 5)
    .map(([track, names]) => ({ track, why: `Uses ${list(names.slice(0, 4))}, which the posting asks for.` }))

  const firstLine = jd.split('\n').map(l => l.trim()).find(Boolean) || ''
  const role = firstLine.length <= 70 ? firstLine.replace(/^(job title|title|role)\s*:\s*/i, '') : 'This role'
  const top = setlist.slice(0, 2).map(s => trackById(s.track)).filter(Boolean)

  return {
    is_job_posting: true,
    role,
    company: '',
    summary: skills.length
      ? `${skills.length} of the skills this posting names are on my record. This is the quick offline check: it matches named skills only, so it can’t judge seniority or spot what’s missing.`
      : 'I couldn’t find skills from my record named in this text. This quick offline check only matches named skills, so a posting written in general terms may need the full read.',
    requirements,
    setlist,
    pitch: `I’m ${profile.name}, a ${profile.role} at ValueLabs. ${profile.tagline}` +
      (top.length ? ` Relevant here: ${top.map(t => `${t.title} (${t.metric} ${t.metricLabel})`).join(', and ')}.` : '') +
      ` Happy to talk: ${profile.email}.`,
    live: false
  }
}
