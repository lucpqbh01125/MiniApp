<script setup>
import { useI18n } from '@/composables'
import BaseIcon from './BaseIcon.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  to: { type: [String, Object], default: null },
  actionLabel: { type: String, default: '' },
})

const { t } = useI18n()
</script>

<template>
  <div class="section-head">
    <div>
      <h2>{{ title }}</h2>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
    <slot name="action">
      <RouterLink v-if="to" :to="to" class="link-btn">
        {{ actionLabel || t('common.viewAll') }}
        <BaseIcon name="chevron" :size="16" />
      </RouterLink>
    </slot>
  </div>
</template>
