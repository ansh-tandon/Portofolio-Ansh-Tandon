// npm run og            draw the link-preview image for every page in src/data/share.js
// npm run og voice      only the ones whose path contains "voice"
// Needs Node 22+ and Chrome or Edge (set CHROME_PATH if it isn't found). Commit the results in public/og/.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { albums, profile, orgFor } from '../src/data/portfolio.js'
import { playlists } from '../src/data/playlists.js'
import { publications } from '../src/data/publications.js'
import { tour } from '../src/data/tour.js'
import { sharePages } from '../src/data/share.js'
import { coverParams, coverPaths } from '../src/composables/coverArt.js'

const pub = f => fileURLToPath(new URL(`../public/${f}`, import.meta.url))
const tracks = albums.flatMap(a => a.tracks.map(t => ({ ...t, hue: a.hue })))
const trackOf = id => tracks.find(t => t.id === id)
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
const dataUrl = f => `data:image/${{ jpg: 'jpeg', png: 'png', svg: 'svg+xml' }[f.split('.').pop()]};base64,${readFileSync(pub(f)).toString('base64')}`

let n = 0
function cover (seed, hue, cls = '') {
  const p = coverParams(seed); const h = hue + p.hueShift; const id = 'g' + n++
  return `<svg class="cover ${cls}" viewBox="0 0 100 100"><defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 70% 22%)"/><stop offset="1" stop-color="#0a0a0d"/></linearGradient>
    <radialGradient id="${id}s"><stop offset="0" stop-color="hsl(${h + 20} 100% 70%)" stop-opacity=".9"/><stop offset="1" stop-color="hsl(${h} 100% 60%)" stop-opacity="0"/></radialGradient></defs>
    <rect width="100" height="100" fill="url(#${id}b)"/><circle cx="${p.sun.x}" cy="${p.sun.y}" r="${p.sun.r * 1.9}" fill="url(#${id}s)"/>
    <g transform="rotate(${p.tilt} 50 50)">${coverPaths(p).map(({ d, k }) => `<path d="${d}" fill="none" stroke="hsl(${h + k * 30} 95% ${58 + k * 14}%)" stroke-opacity="${0.18 + k * 0.75}" stroke-width="${0.35 + k * 0.5}" stroke-linecap="round"/>`).join('')}</g></svg>`
}
function logo (artist) {
  const o = orgFor(artist)
  if (!o) return `<p class="foot">${esc(artist)}</p>`
  const h = 38 * o.scale
  return `<i class="logo" style="height:${h}px;width:${h * o.ratio}px;-webkit-mask-image:url(${dataUrl(o.logo)})"></i>`
}
const fit = (s, sizes) => sizes.find(([max]) => s.length <= max)[1]

// Feeds shrink these to a thumbnail, so each has one huge thing and almost nothing else.
const draw = {
  track (id) {
    const t = trackOf(id)
    return { hue: t.hue, art: `<div class="full">${cover(t.id, t.hue)}</div>`,
      body: `<b class="num" style="font-size:${fit(t.metric, [[6, 168], [8, 138], [99, 120]])}px">${esc(t.metric)}</b><p class="sub">${esc(t.metricLabel)}</p><h1 style="font-size:${fit(t.title, [[22, 60], [99, 52]])}px">${esc(t.title)}</h1>${logo(t.artist)}` }
  },
  playlist (id) {
    const p = playlists.find(x => x.id === id)
    return { hue: p.hue, art: `<div class="four">${p.tracks.slice(0, 4).map(i => cover(i, trackOf(i).hue)).join('')}</div>`,
      body: `<p class="lead">Hiring for</p><h1 style="font-size:${fit(p.role, [[18, 84], [99, 78]])}px">${esc(p.role).replace(' / ', '\u00a0/ ').replace('Real-Time', '<nobr>Real-Time</nobr>')}?</h1><p class="sub">My ${p.tracks.length} most relevant projects, in order.</p><p class="foot">${esc(p.highlights.slice(0, 3).join(' · '))}</p>`, width: 600 }
  },
  paper (id) {
    const p = publications.find(x => x.id === id)
    return { hue: p.hue, art: `<div class="single"><div class="vinyl"></div>${cover(p.track, p.hue)}</div>`,
      body: `<p class="lead">Published ${p.series ? 'conference paper' : 'survey paper'}</p><h1 style="font-size:${fit(p.short, [[12, 116], [99, 78]])}px">${esc(p.short)}</h1>${/%/.test(p.numbers[0].value) ? `<p class="sub"><strong>${esc(p.numbers[0].value)}</strong> ${esc(p.numbers[0].label)}</p>` : `<p class="sub">How to make black-box AI models explain themselves.</p>`}<p class="foot">${esc(p.label)}, ${p.year}</p>` }
  },
  tour () {
    return { hue: 18, art: `<div class="nums">${tour.map(s => `<b style="color:hsl(${s.hue} 95% 68%)">${esc(trackOf(s.track).metric)}</b>`).join('')}</div>`,
      width: 640, body: `<h1 style="font-size:104px">3 projects.<br>30 seconds.</h1><p class="foot">${esc(profile.role)}, ${esc(profile.location.split(',')[0])}</p>` }
  },
  match () {
    const row = (c, t, w) => `<div class="req"><i style="background:${c}"></i><span style="width:${w}px"></span><b style="color:${c}">${t}</b></div>`
    return { hue: 18, art: `<div class="reqs">${row('#4ade80', 'On record', 150)}${row('#4ade80', 'On record', 116)}${row('#fbbf24', 'Partly', 170)}${row('#a1a1aa', 'Not on record', 90)}</div>`,
      body: `<h1 style="font-size:88px">Paste your job. Get an honest match.</h1><p class="sub">Every requirement, checked against my record.</p>` }
  }
}

const html = ({ hue, art, body, width = 690 }) => `<!DOCTYPE html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@500;600;700;800&family=Geist+Mono:wght@500&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;color:#f4f4f5;font-family:Geist;background:radial-gradient(80% 110% at 0% 100%,hsl(${hue} 70% 17%),transparent 75%),#09090b}
.cover{display:block;width:100%;aspect-ratio:1}
.text{position:absolute;inset:48px auto 48px 60px;width:${width}px;display:flex;flex-direction:column;z-index:2}
.me{display:flex;align-items:center;gap:16px;font-size:27px;font-weight:700}.me img{width:60px;height:60px;border-radius:50%}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center}
.num{font-family:'Geist Mono';font-weight:500;letter-spacing:-.075em;line-height:.95;color:hsl(${hue} 100% 66%);white-space:nowrap;margin-left:-6px}
h1{font-weight:800;letter-spacing:-.045em;line-height:1.02;text-wrap:balance}.sub{font-size:29px;line-height:1.3;color:#d4d4d8;font-weight:500;margin-top:14px;text-wrap:balance}
.num~h1{margin-top:22px}.sub strong{color:hsl(${hue} 100% 66%);font-size:36px}
.lead{font-size:36px;font-weight:600;color:#d4d4d8;margin-bottom:10px}.foot{font-size:28px;font-weight:600;color:hsl(${hue} 90% 76%);margin-top:26px}
.logo{display:block;margin-top:24px;background:#f4f4f5;-webkit-mask:center/contain no-repeat}
.full{position:absolute;right:0;top:0;width:630px;height:630px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 55%)}
.four{position:absolute;right:56px;top:95px;width:440px;display:grid;grid-template-columns:1fr 1fr;gap:14px}.four .cover{border-radius:18px}
.single{position:absolute;right:150px;top:145px;width:340px}.single .cover{position:relative;border-radius:14px}
.vinyl{position:absolute;right:-108px;top:10px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,#09090b 0 7px,hsl(${hue} 90% 60%) 8px 52px,transparent 53px),repeating-radial-gradient(circle,#1b1b20 0 3px,#26262c 4px 6px)}
.nums{position:absolute;right:64px;top:0;height:630px;display:flex;flex-direction:column;justify-content:center;gap:30px;text-align:right}.nums b{font:500 104px/1 'Geist Mono';letter-spacing:-.07em}
.reqs{position:absolute;right:56px;top:145px;width:400px;display:grid;gap:14px}.req{display:flex;align-items:center;gap:14px;height:74px;padding:0 22px;border-radius:16px;background:#1c1c22}
.req i{width:16px;height:16px;border-radius:50%}.req span{height:12px;border-radius:6px;background:#44444e}.req b{margin-left:auto;font-size:21px;white-space:nowrap}
</style>${art}<div class="text"><div class="me"><img src="${dataUrl(profile.portrait)}">${esc(profile.name)}</div><div class="mid">${body}</div></div>`

const chromePath = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p))
if (!chromePath) throw new Error('Chrome not found. Set CHROME_PATH to its full path.')

const pages = sharePages.filter(p => p.path.includes(process.argv[2] || ''))
const dir = mkdtempSync(join(tmpdir(), 'og-'))
const port = 9300 + Math.floor(Math.random() * 600)
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, 'about:blank'], { stdio: 'ignore' })
try {
  let target
  for (let i = 0; i < 60 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {}
    if (!target) await wait(200)
  }
  if (!target) throw new Error('Chrome did not start.')
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }))
  let id = 0
  const pending = new Map()
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); pending.delete(m.id) })
  const send = (method, params = {}) => new Promise(resolve => { pending.set(++id, resolve); ws.send(JSON.stringify({ id, method, params })) })
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false })
  const { result: { frameTree } } = await send('Page.getFrameTree')
  mkdirSync(pub('og'), { recursive: true })
  for (const p of pages) {
    await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html: html(draw[p.kind](p.id)) })
    const { result } = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
      const link = document.querySelector('link'); if (!link.sheet) await new Promise(r => { link.onload = link.onerror = r })
      await Promise.all(['500 20px Geist', '600 20px Geist', '700 20px Geist', '800 20px Geist', '500 20px "Geist Mono"'].map(f => document.fonts.load(f)))
      await Promise.all([...document.images].map(i => i.decode()))
      const t = document.querySelector('.mid'); return (document.fonts.check('800 20px Geist') && document.fonts.size > 0 ? '' : 'fonts missing ') + (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1 ? 'text overflows' : '') })()` })
    await wait(60)
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 })
    writeFileSync(pub(p.image), Buffer.from(shot.result.data, 'base64'))
    console.log(p.image, result.result.value || 'ok')
  }
  ws.close()
} finally {
  chrome.kill()
  await wait(400)
  try { rmSync(dir, { recursive: true, force: true }) } catch {}
}
