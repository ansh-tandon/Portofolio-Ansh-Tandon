// Career Wrapped: the numbers come from the same data the site shows, never typed in twice.
import { albums, profile, linerNotes, orgFor } from '../data/portfolio.js'
import { writing } from '../data/writing.js'

const album = id => albums.find(a => a.id === id)
const stat = word => profile.stats.find(s => s.label.toLowerCase().includes(word))

const production = album('work').tracks
const counts = {}
production.forEach(t => { counts[t.artist] = (counts[t.artist] || 0) + 1 })

export const wrapped = {
  years: '2021 – 2026',
  production,
  allTracks: albums.reduce((n, a) => n + a.tracks.length, 0),
  topArtists: Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n })),
  topGenres: linerNotes.skills.slice(0, 3).map(g => ({ name: g.group, items: g.items.slice(0, 3) })),
  biggest: stat('rows'),
  fastest: stat('latency'),
  cgpa: stat('cgpa'),
  award: album('bsides').tracks.find(t => t.id === 'eotm'),
  papers: album('bsides').tracks.filter(t => /springer|ijacen/i.test(t.artist)),
  sih: album('bsides').tracks.find(t => t.id === 'sih'),
  thesis: album('projects').tracks.find(t => /thesis/i.test(t.artist)),
  writing,
  education: linerNotes.education[0]
}

// The share image: 1080 × 1350 (4:5), drawn on a canvas in the site's look.
export async function drawWrappedCard (siteHost) {
  const W = 1080, H = 1350
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  await Promise.all(['800 90px Geist', '700 40px Geist', '600 30px Geist', '400 28px Geist', '500 60px "Geist Mono"']
    .map(f => document.fonts?.load(f).catch(() => {})))
  const load = src => new Promise(res => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = () => res(null)
    im.src = src
  })
  const photo = await load(profile.portrait)
  // brand-colour logos for the top artists; one that fails to load is simply left out
  const artists = wrapped.topArtists.slice(0, 3)
  const logos = await Promise.all(artists.map(a => { const o = orgFor(a.name); return o ? load(o.color).then(im => im && { im, o }) : null }))

  // ground and glows in the album colours
  g.fillStyle = '#09090b'; g.fillRect(0, 0, W, H)
  const glow = (x, y, r, col) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r)
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(9,9,11,0)')
    g.fillStyle = gr; g.fillRect(0, 0, W, H)
  }
  glow(160, 120, 760, 'rgba(255,106,61,.42)')
  glow(1000, 1250, 700, 'rgba(168,85,247,.22)')
  glow(1040, 500, 420, 'rgba(56,189,248,.12)')

  const text = (s, x, y, font, color, align = 'left') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y) }
  const ink = '#f4f4f5', muted = '#a1a1aa', acc = '#ff6a3d'

  text('CAREER WRAPPED', 72, 118, '700 30px Geist', acc)
  text(wrapped.years, 72, 162, '400 28px Geist', muted)
  text('Ansh', 72, 290, '800 120px Geist', ink)
  text('Tandon', 72, 400, '800 120px Geist', ink)
  text(profile.role, 72, 458, '600 34px Geist', ink)

  // portrait
  if (photo) {
    const D = 300, x = W - 72 - D, y = 120
    g.save()
    g.beginPath(); g.arc(x + D / 2, y + D / 2, D / 2 + 8, 0, Math.PI * 2); g.fillStyle = acc; g.fill()
    g.beginPath(); g.arc(x + D / 2, y + D / 2, D / 2, 0, Math.PI * 2); g.clip()
    g.drawImage(photo, x, y, D, D)
    g.restore()
  }

  // top artists and genres
  const col = (title, rows, x, tiles = []) => {
    text(title, x, 580, '600 28px Geist', muted)
    rows.forEach((r, i) => {
      const y = 640 + i * 58
      text(`${i + 1}`, x, y, '700 34px Geist', acc)
      let tx = x + 44
      const t = tiles[i]
      if (t) {
        // white tile with the logo fitted inside, the way the site shows them
        const TW = 140, TH = 48, ty = y - 36
        g.fillStyle = '#fff'
        g.beginPath(); g.roundRect ? g.roundRect(tx, ty, TW, TH, 10) : g.rect(tx, ty, TW, TH); g.fill()
        const h = Math.min(TH * 0.66, (TW * 0.86) / t.o.colorRatio), w = h * t.o.colorRatio
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'
        g.drawImage(t.im, tx + (TW - w) / 2, ty + (TH - h) / 2, w, h)
        tx += TW + 16
      }
      text(r, tx, y, '700 34px Geist', ink)
    })
  }
  col('Top artists', artists.map(a => a.name), 72, logos)
  col('Top genres', wrapped.topGenres.map(gn => gn.name), 560)

  // the four numbers
  const tiles = profile.stats.slice(0, 4)
  tiles.forEach((s, i) => {
    const x = 72 + (i % 2) * 476, y = 860 + Math.floor(i / 2) * 170
    g.fillStyle = 'rgba(255,255,255,.06)'
    g.beginPath(); g.roundRect ? g.roundRect(x, y, 460, 150, 22) : g.rect(x, y, 460, 150); g.fill()
    text(s.value, x + 30, y + 78, '500 60px "Geist Mono"', i === 0 ? acc : ink)
    text(s.label, x + 30, y + 122, '400 26px Geist', muted)
  })

  text(`${wrapped.production.length} tracks in production · ${wrapped.writing.length} stories on Medium`, 72, 1250, '600 28px Geist', ink)
  if (siteHost) text(`Ask the AI version of me at ${siteHost}`, 72, 1294, '400 26px Geist', muted)

  return new Promise(res => c.toBlob(res, 'image/png'))
}
