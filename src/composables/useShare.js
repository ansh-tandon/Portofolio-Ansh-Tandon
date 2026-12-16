import { ref } from 'vue'

// The shareable address of a page in src/data/share.js: shareUrl('track/voice-agent').
// The trailing slash matters: some static hosts only find the folder's index.html with it.
export const shareUrl = path => { const u = new URL(`${path}/`, document.baseURI); u.hash = ''; return u.href }

async function copyText (text) {
  try { await navigator.clipboard.writeText(text) } catch {
    const t = document.createElement('textarea')
    t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove()
  }
}

// Phones get the system share sheet; everywhere else the link is copied.
export function useShare () {
  const copied = ref(false)
  async function share (path, title) {
    const url = shareUrl(path)
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title, url }) } catch {} // dismissed
      return
    }
    await copyText(url)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1800)
  }
  return { copied, share }
}
