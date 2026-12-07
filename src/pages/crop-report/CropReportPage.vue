<script setup>
import { BaseIcon, BaseNotice } from '@/components/base'
import { useI18n } from '@/composables'
import { LOYALTY_RULES } from '@/constants'
import CropReportFormSection from './sections/CropReportFormSection.vue'
import CropReportHistorySection from './sections/CropReportHistorySection.vue'

const { isVi, t } = useI18n()
</script>

<template>
  <div class="page">
    <!-- Plant Doctor Triage Hero -->
    <section class="cr-hero stagger-in" style="--i: 0">
      <div class="cr-orb" aria-hidden="true"></div>
      <div class="cr-top">
        <span class="cr-ico"><BaseIcon name="camera" :size="22" /></span>
        <span class="cr-bonus">+{{ LOYALTY_RULES.cropReportPoints }} {{ t('common.pointsUnit') }}</span>
      </div>
      <p class="cr-eyebrow">{{ t('cropReport.eyebrow') }}</p>
      <h1>{{ t('cropReport.title') }}</h1>
      <p class="cr-sub">{{ t('cropReport.subtitle') }}</p>

      <div class="cr-steps" aria-hidden="true">
        <span><b>1</b> {{ isVi ? 'Chọn cây' : 'Crop' }}</span>
        <span><b>2</b> {{ isVi ? 'Triệu chứng' : 'Symptoms' }}</span>
        <span><b>3</b> {{ isVi ? 'Gửi ảnh' : 'Photos' }}</span>
      </div>
    </section>

    <BaseNotice tone="warn" icon="alert" class="section">{{ t('cropReport.disclaimer') }}</BaseNotice>
    <CropReportFormSection />
    <CropReportHistorySection />
  </div>
</template>

<style scoped>
.cr-hero {
  position: relative;
  overflow: hidden;
  border-radius: 1.8571rem;
  padding: 1.2857rem;
  color: var(--c-white);
  background:
    radial-gradient(90% 95% at 100% 0%, var(--c-rose-a44-4) 0%, transparent 56%),
    radial-gradient(80% 90% at 0% 100%, var(--c-gold-a34-3) 0%, transparent 55%),
    linear-gradient(135deg, var(--c-emerald-2) 0%, var(--c-teal-1) 58%, var(--c-forest-1) 100%);
  box-shadow: 0 1.4286rem 2.8571rem -0.5714rem var(--c-emerald-a38-18), inset 0 0.0714rem 0 var(--c-white-a26);
  display: grid;
  gap: 0.4286rem;
}
.cr-orb {
  position: absolute;
  inline-size: 13.5714rem;
  block-size: 13.5714rem;
  inset-inline-end: -3.2143rem;
  inset-block-start: -3.9286rem;
  border-radius: 50%;
  background: radial-gradient(circle, var(--c-rose-a34-5), transparent 68%);
  filter: blur(0.5714rem);
  pointer-events: none;
}
.cr-top {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-block-end: 0.2857rem;
}
.cr-ico {
  inline-size: 3.2857rem;
  block-size: 3.2857rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: radial-gradient(120% 120% at 25% 18%, var(--c-white-a26), var(--c-rose-a24-6) 58%, var(--c-white-a6) 100%);
  border: 0.0714rem solid var(--c-white-a26);
  backdrop-filter: blur(0.8571rem);
  color: var(--c-rose-6);
  box-shadow: inset 0 0.0714rem 0.0714rem var(--c-white-a35), 0 0.5714rem 1.2857rem var(--c-black-a24);
}
.cr-bonus {
  padding: 0.3571rem 0.7857rem;
  border-radius: 71.3571rem;
  background: var(--c-gold-a18-4);
  border: 0.0714rem solid var(--c-gold-a34-5);
  color: var(--c-gold-3);
  font-size: 0.8457rem;
  font-weight: 800;
}
.cr-eyebrow {
  position: relative;
  z-index: 1;
  margin: 0;
  font-size: 0.7543rem;
  font-weight: 750;
  letter-spacing: .09em;
  text-transform: uppercase;
  color: var(--leaf);
}
.cr-hero h1 { position: relative; z-index: 1; font-size: 1.6457rem; font-weight: 850; color: var(--c-white); }
.cr-sub { position: relative; z-index: 1; margin: 0; font-size: 0.9143rem; color: var(--c-white-a78); line-height: 1.45; }

.cr-steps {
  position: relative;
  z-index: 1;
  margin-block-start: 0.5714rem;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.4286rem;
}
.cr-steps span {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.2857rem;
  min-inline-size: 0;
  padding: 0.4643rem 0.3571rem;
  border-radius: 0.8571rem;
  background: var(--c-white-a11);
  border: 0.0714rem solid var(--c-white-a14);
  font-size: 0.7857rem;
  font-weight: 680;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cr-steps b {
  inline-size: 1.2143rem;
  block-size: 1.2143rem;
  border-radius: 50%;
  background: var(--leaf);
  color: var(--c-forest-3);
  display: grid;
  place-items: center;
  font-size: 0.7429rem;
  font-weight: 850;
}
</style>
