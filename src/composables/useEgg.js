// The easter egg: type "sudo hire ansh" anywhere (or ask it in Ask the Artist) to unlock a hidden track.
import { reactive } from 'vue'

const PHRASE = 'sudo hire ansh'
const KEY = 'egg:unlocked'
let stored = false
try { stored = localStorage.getItem(KEY) === '1' } catch {}

export const egg = reactive({ open: false, unlocked: stored })

let typed = ''
// Feed every key press. Returns 'unlocked' when the phrase completes, 'typing' while the visitor
// is part-way through it (so single-key shortcuts like Space and N stay quiet), otherwise ''.
export function feedKey (key) {
  if (key === 'Backspace') { typed = typed.slice(0, -1); return '' }
  if (key.length !== 1) return ''
  typed = (typed + key.toLowerCase()).slice(-PHRASE.length)
  if (typed === PHRASE) { typed = ''; return 'unlocked' }
  for (let k = typed.length; k >= 4; k--) if (PHRASE.startsWith(typed.slice(-k))) return 'typing'
  return ''
}

export const isEggPhrase = text => text.trim().toLowerCase().replace(/\s+/g, ' ') === PHRASE

export function unlockEgg () {
  egg.unlocked = true
  egg.open = true
  try { localStorage.setItem(KEY, '1') } catch {}
}
