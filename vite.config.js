import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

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

export default defineConfig(({ mode }) => {
  // the key stays on the server: copy it from .env into process.env, never into the client bundle
  const env = loadEnv(mode, process.cwd(), '')
  for (const k of ['ANTHROPIC_API_KEY', 'ASK_MODEL']) {
    if (env[k] && !process.env[k]) process.env[k] = env[k]
  }
  return {
    plugins: [vue(), apiRoutes(), socialMeta(env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL))],
    base: './'
  }
})
