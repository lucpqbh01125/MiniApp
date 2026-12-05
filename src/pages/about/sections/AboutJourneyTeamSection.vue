<script setup>
import { BaseCard } from '@/components/base'
import { useI18n } from '@/composables'
import { ABOUT_CONTENT } from '@/constants'
import { getShortName } from '@/utils'

const { t } = useI18n()
const AV_TONES = ['av-1', 'av-2', 'av-3']
</script>

<template>
  <section class="section stack">
    <BaseCard padded class="b-card stagger-in" style="--i: 0">
      <h2>{{ t('about.journeyTitle') }}</h2>
      <ol class="timeline">
        <li v-for="step in ABOUT_CONTENT.timeline" :key="step.year">
          <span class="yr-pill">{{ step.year }}</span>
          <span class="small">{{ t(step.textKey) }}</span>
        </li>
      </ol>
    </BaseCard>

    <BaseCard padded class="b-card stagger-in" style="--i: 1">
      <h2>{{ t('about.teamTitle') }}</h2>
      <ul class="team">
        <li v-for="(member, idx) in ABOUT_CONTENT.team" :key="member.name">
          <span class="avatar" :class="AV_TONES[idx % AV_TONES.length]" aria-hidden="true">{{ getShortName(member.name)[0] }}</span>
          <span class="grow">
            <strong>{{ member.name }}</strong>
            <small>{{ t(member.roleKey) }}</small>
          </span>
        </li>
      </ul>
    </BaseCard>
  </section>
</template>

<style scoped>
.b-card { border-radius: 1.5714rem; }
h2 { font-size: 1.2rem; font-weight: 780; margin-block-end: 1rem; }

.timeline {
  list-style: none;
  margin: 0;
  padding: 0 0 0 1.2857rem;
  display: grid;
  gap: 1rem;
  border-inline-start: 0.1429rem solid var(--green-100);
}
.timeline li { display: grid; gap: 0.2857rem; position: relative; }
.timeline li::before {
  content: "";
  position: absolute;
  inset-inline-start: -1.7857rem;
  inset-block-start: 0.2857rem;
  inline-size: 0.8571rem;
  block-size: 0.8571rem;
  border-radius: 50%;
  background: var(--green-600);
  border: 0.1786rem solid var(--card);
  box-shadow: 0 0 0 0.1429rem var(--green-100);
}
.yr-pill {
  justify-self: start;
  font-size: 0.8229rem;
  font-weight: 800;
  color: var(--green-700);
  background: var(--green-50);
  padding: 0.1429rem 0.6429rem;
  border-radius: 71.3571rem;
  font-variant-numeric: tabular-nums;
}
.timeline .small { color: var(--ink-2); line-height: 1.45; }

.team { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.7143rem; }
.team li {
  display: flex;
  align-items: center;
  gap: 0.8571rem;
  padding: 0.7143rem 0.7857rem;
  border-radius: 1.0714rem;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
}
.team .grow { flex: 1; min-inline-size: 0; }
.team strong { display: block; font-size: 1.0286rem; font-weight: 740; }
.team small { display: block; color: var(--ink-3); font-size: 0.8686rem; margin-block-start: 0.1429rem; }
.avatar {
  inline-size: 3rem;
  block-size: 3rem;
  border-radius: 50%;
  flex: none;
  display: grid;
  place-items: center;
  color: var(--c-white);
  font-weight: 850;
  box-shadow: 0 0.3571rem 0.8571rem var(--c-black-a14);
}
.av-1 { background: linear-gradient(145deg, var(--c-emerald-6), var(--c-emerald-7)); }
.av-2 { background: linear-gradient(145deg, var(--c-sky-1), var(--c-sky-2)); }
.av-3 { background: linear-gradient(145deg, var(--c-amber-5), var(--c-amber-6)); }
</style>
