<script setup>
import { BasePageHeader } from '@/components/base'
import { useI18n } from '@/composables'
import NotificationsListSection from './sections/NotificationsListSection.vue'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <BasePageHeader :eyebrow="t('notifications.eyebrow')" :title="t('notifications.title')" class="head" />
    <NotificationsListSection />
  </div>
</template>

<style scoped>
.head { margin-block-end: 1rem; }
</style>
