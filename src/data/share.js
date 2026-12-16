// Pages with their own address and link-preview card, e.g. /track/voice-agent.
// vite.config.js writes one small HTML file for each at build time: link-preview bots read its tags,
// people are sent on to `hash` in the app. `npm run og` draws the preview images into public/og/.
import { albums, profile } from './portfolio.js'
import { playlists } from './playlists.js'
import { publications } from './publications.js'

const page = (kind, id, hash, title, description) => ({
  kind, id, hash,
  path: id ? `${kind}/${id}` : kind,
  image: `og/${id ? `${kind}-${id}` : kind}.jpg`,
  title: `${title} · ${profile.name}`,
  description
})

export const sharePages = [
  page('tour', '', '#/tour', 'The 30-second tour', 'Three projects, thirty seconds: a voice agent, a deal coach that shows its evidence, and 5.03M rows moved in about five minutes.'),
  page('match', '', '#/match', 'Match a job', 'Paste a job description. It checks every requirement against my record, and says plainly what isn’t on it.'),
  ...albums.flatMap(a => a.tracks.map(t =>
    page('track', t.id, `#/track/${t.id}`, t.title, `${t.metric} ${t.metricLabel}. ${t.summary}`))),
  ...playlists.map(p => page('playlist', p.id, `#/playlist/${p.id}`, `For your ${p.role} role`, p.pitch)),
  ...publications.map(p => page('paper', p.id, `#/publications/${p.id}`, p.short, `${p.kind}, ${p.label} ${p.year}. ${p.summary}`))
]
