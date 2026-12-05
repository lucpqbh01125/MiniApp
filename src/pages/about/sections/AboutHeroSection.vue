<script setup>
import { BaseButton } from '@/components/base'
import { useI18n } from '@/composables'
import { IMAGE_ASSETS, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { resolvePublicImage } from '@/utils'

const emit = defineEmits(['contact'])
const { t } = useI18n()
</script>

<template>
  <section class="about-hero stagger-in" style="--i: 0">
    <img :src="resolvePublicImage(IMAGE_ASSETS.ABOUT_STORE)" :alt="t('about.title')" width="960" height="600" fetchpriority="high" />
    <div class="hero-scrim" aria-hidden="true"></div>

    <div class="hero-copy">
      <p class="hero-eyebrow">{{ t('about.eyebrow') }}</p>
      <h1>{{ t('about.title') }}</h1>
      <p class="hero-sub">{{ t('about.subtitle', { store: STORE_INFO.name }) }}</p>
      <div class="row wrap hero-actions">
        <BaseButton icon="chat" size="sm" class="btn-white" @click="emit('contact')">{{ t('about.contactBtn') }}</BaseButton>
        <BaseButton :to="ROUTE_PATHS.EVENTS" size="sm" class="btn-glass">{{ t('about.viewEvents') }}</BaseButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-hero {
  position: relative;
  border-radius: 1.8571rem;
  overflow: hidden;
  min-block-size: 20.7143rem;
  display: flex;
  align-items: flex-end;
  box-shadow: 0 1.2857rem 2.5714rem var(--c-forest-a22-7);
}
.about-hero img {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}
.hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--c-forest-a14-8) 0%, var(--c-forest-a58-9) 48%, var(--c-forest-a92-10) 100%);
}
.hero-copy {
  position: relative;
  z-index: 1;
  padding: 1.4286rem 1.2857rem 1.2857rem;
  color: var(--c-white);
  display: grid;
  gap: 0.4286rem;
}
.hero-eyebrow {
  margin: 0;
  font-size: 0.7543rem;
  font-weight: 800;
  letter-spacing: .09em;
  text-transform: uppercase;
  color: var(--leaf);
}
.hero-copy h1 { font-size: 1.7143rem; font-weight: 850; color: var(--c-white); line-height: 1.16; }
.hero-sub { margin: 0; font-size: 0.9371rem; color: var(--c-white-a84); line-height: 1.46; }
.hero-actions { margin-block-start: 0.4286rem; gap: 0.5714rem; }
.btn-white {
  background: var(--c-white) !important;
  color: var(--c-forest-3) !important;
  box-shadow: 0 0.4286rem 1rem var(--c-black-a20) !important;
}
.btn-glass {
  background: var(--c-white-a16) !important;
  color: var(--c-white) !important;
  border-color: var(--c-white-a26) !important;
  backdrop-filter: blur(0.8571rem);
  box-shadow: none !important;
}
</style>
