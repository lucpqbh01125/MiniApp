<script setup>
import { IMAGE_ASSETS } from '@/constants'
import { resolvePublicImage } from '@/utils'

defineProps({
  image: { type: String, default: IMAGE_ASSETS.PRODUCTS.NPK },
  tint: { type: String, default: 'green' },
  label: { type: String, default: '' },
  eager: Boolean,
  ratio: { type: String, default: '1 / 1' },
  flush: Boolean,
  contain: Boolean,
})
</script>

<template>
  <div class="art" :class="[`t-${tint}`, { flush, contain }]" :style="{ aspectRatio: ratio }">
    <img
      :src="resolvePublicImage(image)"
      :alt="label"
      :loading="eager ? undefined : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
    />
  </div>
</template>

<style scoped>
.art {
  position: relative;
  overflow: hidden;
  border-radius: 1.2857rem;
  background: var(--art-bg-studio, var(--c-forest-2));
  transition: background .25s var(--spring);
}
.art.flush { border-radius: 0; }
.art img {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  max-inline-size: none;
  object-fit: cover;
  object-position: center;
  transition: transform .32s var(--spring);
}
.art.contain img {
  object-fit: contain;
  padding: 0.4286rem;
}
.t-green { background: var(--art-bg-green); }
.t-brown, .t-sand, .t-gold { background: var(--art-bg-warm); }
.t-blue { background: var(--art-bg-blue); }
.t-teal { background: var(--art-bg-teal); }
</style>
