<script setup>
import { BaseBadge } from '@/components/base'
import { IMAGE_ASSETS } from '@/constants'
import { resolvePublicImage } from '@/utils'

defineProps({
  image: { type: String, required: true },
  title: { type: String, required: true },
  badgeLabel: { type: String, required: true },
  badgeTone: { type: String, default: 'blue' },
})
</script>

<template>
  <section class="ev-hero">
    <img :src="resolvePublicImage(image)" :alt="title" width="960" height="540" fetchpriority="high" />
    <div class="ev-copy">
      <BaseBadge :tone="badgeTone">{{ badgeLabel }}</BaseBadge>
      <h1>{{ title }}</h1>
    </div>
  </section>
</template>

<style scoped>
.ev-hero { position: relative; border-radius: 1.2857rem; overflow: hidden; color: var(--c-white); min-block-size: 13.2143rem; display: grid; isolation: isolate; }
.ev-hero img { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; z-index: -2; }
.ev-hero::before { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, var(--c-forest-a25-19), var(--c-forest-a82-20)); }
.ev-copy { align-self: end; padding: 1.2857rem; display: grid; gap: 0.5714rem; }
.ev-copy .badge { justify-self: start; }
.ev-copy h1 { font-size: 1.5429rem; }
</style>
