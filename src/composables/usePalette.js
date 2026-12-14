import { reactive } from 'vue'

// Skill search (Ctrl/Cmd + K). One shared open/closed state so any button can open it.
export const palette = reactive({ open: false, query: '' })

export function openPalette (query = '') {
  palette.query = query
  palette.open = true
}
export function closePalette () {
  palette.open = false
}
