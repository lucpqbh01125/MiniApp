<script setup>
import { computed } from 'vue'
import { BaseBadge, BaseCard, BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { CARE_MILESTONES } from '@/constants'
import { memberState } from '@/stores'

const { t } = useI18n()
const careDoneCount = computed(() => CARE_MILESTONES.filter((milestone) => milestone.done).length)
</script>

<template>
  <BaseCard as="section" padded class="section care">
    <div class="row-between">
      <div>
        <h2 class="h2">{{ t('farm.careTitle', { crop: String(memberState.farm.crop || '').toLowerCase() }) }}</h2>
        <p class="small muted">{{ t('farm.careSub') }}</p>
      </div>
      <BaseBadge>{{ careDoneCount }}/{{ CARE_MILESTONES.length }}</BaseBadge>
    </div>

    <ol class="steps">
      <li v-for="(step, idx) in CARE_MILESTONES" :key="step.id" :class="{ done: step.done }">
        <span class="dot" aria-hidden="true">
          <BaseIcon v-if="step.done" name="check" :size="14" />
          <template v-else>{{ idx + 1 }}</template>
        </span>
        <span class="small">
          {{ t(step.titleKey) }}
          <span class="visually-hidden">{{ step.done ? t('farm.doneSr') : t('farm.todoSr') }}</span>
        </span>
      </li>
    </ol>
  </BaseCard>
</template>

<style scoped>
.h2 { font-size: 1.1429rem; }
.care p { margin: 0.2857rem 0 0; }
.steps { list-style: none; margin: 0.8571rem 0 0; padding: 0; display: grid; gap: 0.6429rem; }
.steps li { display: flex; gap: 0.7143rem; align-items: center; color: var(--ink-2); }
.steps li.done { color: var(--ink); font-weight: 600; }
.dot { inline-size: 1.8571rem; block-size: 1.8571rem; border-radius: 50%; display: grid; place-items: center; border: 0.1429rem solid var(--line); font-size: 0.8914rem; font-weight: 700; flex: none; }
.done .dot { background: var(--green-700); border-color: var(--green-700); color: var(--c-white); }
</style>
