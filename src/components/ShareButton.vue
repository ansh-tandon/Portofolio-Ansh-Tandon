<script setup>
import { useShare } from '../composables/useShare.js'
import Icon from './Icon.vue'

// `path` is a page from src/data/share.js, so the link shows its own preview card when posted.
defineProps({
  path: { type: String, required: true },
  title: { type: String, required: true },
  label: { type: String, default: 'Share' },
  icon: { type: Boolean, default: false } // a round icon button instead of a labelled one
})
const { copied, share } = useShare()
</script>

<template>
  <button type="button" :class="icon ? 'share-icon' : 'btn btn-outline'" :aria-label="icon ? (copied ? 'Link copied' : `Share ${title}`) : undefined"
    :title="icon ? (copied ? 'Link copied' : 'Copy share link') : undefined" @click="share(path, title)">
    <Icon :name="copied ? 'check' : 'link'" :size="icon ? 18 : 17" /><template v-if="!icon"> {{ copied ? 'Link copied' : label }}</template>
    <span class="visually-hidden" aria-live="polite">{{ copied ? 'Link copied' : '' }}</span>
  </button>
</template>

<style scoped>
.share-icon {
  width: 40px; height: 40px; flex: none; display: grid; place-items: center; border-radius: 50%; color: var(--muted);
  transition: color .2s, background-color .2s;
}
.share-icon:hover { color: var(--text); background: rgba(255, 255, 255, .06); }
</style>
