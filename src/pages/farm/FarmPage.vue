<script setup>
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { memberState } from '@/stores'
import FarmCareProgramSection from './sections/FarmCareProgramSection.vue'
import FarmSurveyFormSection from './sections/FarmSurveyFormSection.vue'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <!-- Vibrant Garden Dashboard Hero -->
    <section class="farm-hero stagger-in" style="--i: 0">
      <span class="f-orb f-orb-1" aria-hidden="true"></span>
      <span class="f-orb f-orb-2" aria-hidden="true"></span>

      <p class="f-eyebrow">{{ t('farm.eyebrow') }}</p>
      <h1>{{ t('farm.title') }}</h1>
      <p class="f-sub">{{ t('farm.subtitle') }}</p>

      <div class="farm-pills">
        <span class="fp"><BaseIcon name="sprout" :size="14" /> {{ memberState.farm.crop }}</span>
        <span class="fp"><BaseIcon name="sparkle" :size="14" /> {{ memberState.farm.area }} ha</span>
        <span class="fp"><BaseIcon name="pin" :size="14" /> {{ memberState.farm.province }}</span>
      </div>
    </section>

    <FarmCareProgramSection />
    <FarmSurveyFormSection />
  </div>
</template>

<style scoped>
.farm-hero {
  position: relative;
  overflow: hidden;
  border-radius: 2rem;
  padding: 1.4286rem 1.2857rem 1.2857rem;
  color: var(--c-white);
  background:
    radial-gradient(95% 95% at 100% 0%, var(--c-gold-a48-6) 0%, transparent 55%),
    radial-gradient(85% 90% at 0% 100%, var(--c-sky-a38-5) 0%, transparent 55%),
    linear-gradient(135deg, var(--c-emerald-2) 0%, var(--c-teal-1) 55%, var(--c-forest-1) 100%);
  box-shadow: 0 1.4286rem 3rem -0.5714rem var(--c-emerald-a38-18), inset 0 0.0714rem 0 var(--c-white-a28);
  display: grid;
  gap: 0.4286rem;
  isolation: isolate;
}
.f-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(1.8571rem);
  pointer-events: none;
  z-index: -1;
}
.f-orb-1 { inline-size: 11.4286rem; block-size: 11.4286rem; inset-inline-end: -2.5rem; inset-block-start: -3.2143rem; background: var(--c-gold-a44-7); }
.f-orb-2 { inline-size: 10rem; block-size: 10rem; inset-inline-start: -2.5rem; inset-block-end: -3.2143rem; background: var(--c-sky-a36-6); }

.f-eyebrow { margin: 0; font-size: 0.7771rem; font-weight: 800; letter-spacing: .09em; text-transform: uppercase; color: var(--c-gold-4); }
.farm-hero h1 { font-size: 1.6914rem; font-weight: 850; color: var(--c-white); line-height: 1.18; }
.f-sub { margin: 0; font-size: 0.9143rem; color: var(--c-white-a84); line-height: 1.44; }

.farm-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-block-start: 0.5714rem;
}
.fp {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.3571rem 0.7857rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a18);
  border: 0.0714rem solid var(--c-white-a26);
  backdrop-filter: blur(0.7143rem);
  font-size: 0.8457rem;
  font-weight: 740;
  color: var(--c-white);
}
</style>
