<script setup>
import { computed } from 'vue'
import { BaseButton } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { IMAGE_ASSETS, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { memberState } from '@/stores'
import { getShortName, resolvePublicImage } from '@/utils'

const { t, pickLocale } = useI18n()
const { fmtGreeting } = useFormat()

const shortName = computed(() => getShortName(memberState.user.name))
</script>

<template>
  <section class="hero">
    <img
      :src="resolvePublicImage(IMAGE_ASSETS.HERO_HOME)"
      :alt="pickLocale(STORE_INFO.slogan)"
      width="960"
      height="540"
      fetchpriority="high"
    />
    <div class="hero-copy">
      <p class="eyebrow">{{ fmtGreeting() }}, {{ shortName }}</p>
      <h1>{{ pickLocale(STORE_INFO.slogan) }}</h1>
      <p class="hero-sub">{{ t('home.heroSub') }}</p>
      <div class="row wrap hero-cta">
        <BaseButton :to="ROUTE_PATHS.PRODUCTS" size="sm" class="cta-solid">{{ t('home.exploreProducts') }}</BaseButton>
        <BaseButton :to="ROUTE_PATHS.ABOUT" variant="ghost" size="sm" class="cta-glass">{{ t('home.aboutStore') }}</BaseButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  border-radius: 1.7143rem;
  overflow: hidden;
  min-block-size: var(--hero-min-h);
  display: grid;
  color: var(--c-white);
  isolation: isolate;
  box-shadow: var(--shadow);
}
.hero img { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; z-index: -2; }
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, var(--c-forest-a38-21) 0%, var(--c-forest-a82-22) 100%);
}
.hero-copy { align-self: end; padding: 1.4286rem 1.2857rem 3rem; display: grid; gap: 0.4286rem; }
.hero .eyebrow { color: var(--leaf); font-size: var(--fs-xs); }
.hero h1 { font-size: var(--fs-h1); font-weight: 840; letter-spacing: -.028em; max-inline-size: 18ch; }
.hero-sub { margin: 0; font-size: var(--fs-sm); color: var(--c-white-a88); }
.hero-cta { margin-block-start: 0.4286rem; }
.cta-solid { background: var(--c-white); color: var(--green-900); border-radius: 71.3571rem; }
.cta-solid:hover { background: var(--green-50); }
.cta-glass {
  background: var(--c-white-a16);
  color: var(--c-white);
  border-color: var(--c-white-a34);
  border-radius: 71.3571rem;
  backdrop-filter: blur(0.5714rem);
}
.cta-glass:hover { background: var(--c-white-a24); }

@media (max-width: 22.499rem) {
  .hero-copy {
    padding: 1.1429rem 1rem 2.7143rem;
  }
  .hero-cta {
    gap: 0.4286rem;
  }
}
</style>
