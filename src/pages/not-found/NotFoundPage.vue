<script setup>
import { BaseButton, BaseEmptyState } from '@/components/base'
import { useI18n } from '@/composables'
import { ROUTE_PATHS } from '@/constants'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <BaseEmptyState icon="alert" :message="t('notFound.desc')">
      <h1 class="page-title">{{ t('notFound.title') }}</h1>
      <BaseButton :to="ROUTE_PATHS.HOME" class="back-home">{{ t('notFound.backHome') }}</BaseButton>
    </BaseEmptyState>
  </div>
</template>

<style scoped>
.back-home { margin-block-start: 1rem; }
</style>
