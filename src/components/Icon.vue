<script setup>
defineProps({ name: { type: String, required: true }, size: { type: [Number, String], default: 20 } })
const paths = {
  play: '<path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" fill="currentColor"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor"/>',
  next: '<path d="M5 6.2v11.6a.9.9 0 0 0 1.4.75l8.3-5.8a.9.9 0 0 0 0-1.5L6.4 5.45A.9.9 0 0 0 5 6.2Z" fill="currentColor"/><rect x="16.5" y="5" width="2.6" height="14" rx="1.1" fill="currentColor"/>',
  prev: '<path d="M19 6.2v11.6a.9.9 0 0 1-1.4.75l-8.3-5.8a.9.9 0 0 1 0-1.5l8.3-5.8A.9.9 0 0 1 19 6.2Z" fill="currentColor"/><rect x="4.9" y="5" width="2.6" height="14" rx="1.1" fill="currentColor"/>',
  volume: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor"/><path d="m16 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  search: '<circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.9" fill="none"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  disc: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M7.2 9.2a5.6 5.6 0 0 1 2.4-2.6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5Z" fill="currentColor"/>',
  notes: '<path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12.5A.5.5 0 0 1 5.5 20V4a.5.5 0 0 1 .5-.5Z" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M9 11h7M9 14.5h7M9 18h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  download: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  external: '<path d="M14 5h5v5M19 5l-8 8M17 14v4.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H10" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  lyrics: '<path d="M4 6h11M4 10.5h11M4 15h7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="17.5" cy="16.5" r="2.5" fill="currentColor"/><path d="M20 16.5V8.5l-2 .8" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  clock: '<circle cx="12" cy="12" r="8.2" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="m4.5 7 7.5 6 7.5-6" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" stroke="currentColor" stroke-width="1.7" fill="none"/>',
  doc: '<path d="M6 3.5h8.5L19 8v12a.5.5 0 0 1-.5.5h-13A.5.5 0 0 1 5 20V4a.5.5 0 0 1 .5-.5Z" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"/><circle cx="10" cy="10.5" r="2" fill="currentColor"/><path d="M7.5 15.2c.5-1.3 1.4-2 2.5-2s2 .7 2.5 2M14.5 10h2M14.5 13h2M8 17.8h8.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/>',
  send: '<path d="M4.5 12 19.5 4.5 15 19.5l-3.2-6.3L4.5 12Z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="m11.8 13.2 3.7-3.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  list: '<path d="M4 6.5h10M4 11.5h10M4 16.5h6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M17 9.5v8.2a2 2 0 1 1-1.5-1.94" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M17 9.5 20 8.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.2" fill="currentColor"/>',
  spark: '<path d="M12 3.5c.5 4.2 2.3 6 6.5 6.5-4.2.5-6 2.3-6.5 6.5-.5-4.2-2.3-6-6.5-6.5 4.2-.5 6-2.3 6.5-6.5Z" fill="currentColor"/><path d="M18.5 15.5c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5Z" fill="currentColor"/>',
  cap:'<path d="M12 4 2 9l10 5 10-5-10-5Z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M6 11v4.5c0 1.4 2.7 3 6 3s6-1.6 6-3V11M22 9v5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  camera:'<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.1l1.3-2h6.2l1.3 2h2.1A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><circle cx="12" cy="12.8" r="3.3" stroke="currentColor" stroke-width="2" fill="none"/>',
  target:'<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  chevron:'<path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  down: '<path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  github: '<path fill="currentColor" d="M12 2.5a9.5 9.5 0 0 0-3 18.52c.48.09.65-.2.65-.46v-1.6c-2.64.57-3.2-1.27-3.2-1.27-.43-1.1-1.06-1.39-1.06-1.39-.86-.59.07-.58.07-.58.95.07 1.46.98 1.46.98.85 1.45 2.22 1.03 2.76.79.09-.62.33-1.04.6-1.28-2.1-.24-4.32-1.05-4.32-4.69 0-1.04.37-1.88.98-2.55-.1-.24-.43-1.21.09-2.52 0 0 .8-.26 2.62.97a9.1 9.1 0 0 1 4.77 0c1.82-1.23 2.62-.97 2.62-.97.52 1.31.19 2.28.1 2.52.6.67.97 1.51.97 2.55 0 3.65-2.22 4.45-4.34 4.68.34.3.65.88.65 1.78v2.64c0 .26.17.56.66.46A9.5 9.5 0 0 0 12 2.5Z"/>',
  linkedin: '<path fill="currentColor" d="M5.4 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM3.8 9h3.3v11.5H3.8V9Zm5.4 0h3.2v1.6h.04c.45-.84 1.53-1.73 3.15-1.73 3.37 0 4 2.22 4 5.1v6.53h-3.3v-5.8c0-1.38-.03-3.16-1.93-3.16-1.93 0-2.22 1.5-2.22 3.06v5.9H9.2V9Z"/>',
  medium: '<path fill="currentColor" d="M13.5 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm6.6 0c0 3.1-1.34 5.6-3 5.6s-3-2.5-3-5.6 1.34-5.6 3-5.6 3 2.5 3 5.6ZM23 12c0 2.78-.47 5.04-1.06 5.04-.58 0-1.05-2.26-1.05-5.04s.47-5.04 1.05-5.04C22.53 6.96 23 9.22 23 12Z"/>'
}
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true" focusable="false" v-html="paths[name]" />
</template>
