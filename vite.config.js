import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { existsSync } from 'node:fs'
import { sharePages } from './src/data/share.js'

// Serves POST /api/ask and /api/match from server/ during `npm run dev` and `npm run preview`,
// so the live AI works locally the same way it does on Vercel.
function apiRoutes () {
  const routes = { '/api/ask': ['/server/ask-handler.js', 'createAskHandler'], '/api/match': ['/server/match-handler.js', 'createMatchHandler'] }
  // dev: load through Vite so edits to server/ apply without a restart; preview: plain Node import
  const mount = load => server => {
    for (const [path, [file, factory]] of Object.entries(routes)) {
      server.middlewares.use(path, async (req, res) => (await load(server, file))[factory]()(req, res))
    }
  }
  return {
    name: 'api-routes',
    configureServer: mount((server, file) => server.ssrLoadModule(file)),
    configurePreviewServer: mount((_, file) => import(new URL('.' + file, import.meta.url).href))
  }
}

// Link previews need absolute URLs. SITE_URL wins; on Vercel the production domain is used automatically.
function socialMeta (siteUrl) {
  const base = (siteUrl || '').replace(/\/$/, '')
  return {
    name: 'social-meta',
    transformIndexHtml: html => base
      ? html.replaceAll('__SITE__', base)
      : html.replace(/\s*<meta property="og:url"[^>]*>/, '').replaceAll('__SITE__/', '')
  }
}

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// Everything after # is invisible to LinkedIn, so each page in src/data/share.js also gets a real address.
// The file holds its own preview tags (bots don't run scripts) and sends people on to the same page in the app.
function sharePage (p, base) {
  const up = '../'.repeat(p.path.split('/').length)
  const image = existsSync(new URL(`./public/${p.image}`, import.meta.url)) ? p.image : 'og.jpg'
  const abs = path => base ? `${base}/${path}` : up + path
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Ansh Tandon">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.description)}">${base ? `
  <meta property="og:url" content="${base}/${p.path}/">
  <link rel="canonical" href="${base}/${p.path}/">` : ''}
  <meta property="og:image" content="${abs(image)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(p.title)}. ${esc(p.description)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#09090b">
  <script>location.replace('${up}' + location.search + '${p.hash}')</script>
</head>
<body style="margin:0;padding:24px;background:#09090b;color:#f4f4f5;font-family:sans-serif">
  <h1>${esc(p.title)}</h1>
  <p>${esc(p.description)}</p>
  <p><a style="color:#ff6a3d" href="${up}${p.hash}">Open on Ansh’s portfolio</a></p>
</body>
</html>
`
}
function sharePagesPlugin (siteUrl) {
  const base = (siteUrl || '').replace(/\/$/, '')
  return {
    name: 'share-pages',
    configureServer (server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0].replace(/^\/|\/$/g, '')
        const p = sharePages.find(x => x.path === path)
        if (!p) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(sharePage(p, base))
      })
    },
    generateBundle () {
      for (const p of sharePages) {
        if (!existsSync(new URL(`./public/${p.image}`, import.meta.url))) this.warn(`No preview image for /${p.path}. Run \`npm run og\` to draw it.`)
        this.emitFile({ type: 'asset', fileName: `${p.path}/index.html`, source: sharePage(p, base) })
      }
      if (!base) this.warn('SITE_URL is not set, so link previews will have no image. Vercel fills it in on deploy.')
    }
  }
}

export default defineConfig(({ mode }) => {
  // the key stays on the server: copy it from .env into process.env, never into the client bundle
  const env = loadEnv(mode, process.cwd(), '')
  for (const k of ['ANTHROPIC_API_KEY', 'ASK_MODEL']) {
    if (env[k] && !process.env[k]) process.env[k] = env[k]
  }
  const siteUrl = env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL)
  return {
    plugins: [vue(), apiRoutes(), socialMeta(siteUrl), sharePagesPlugin(siteUrl)],
    base: './'
  }
})
