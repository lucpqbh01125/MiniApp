<script setup>
import { BasePageHeader } from '@/components/base'
import { useI18n } from '@/composables'
import ReviewFormSection from './sections/ReviewFormSection.vue'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <BasePageHeader
      :eyebrow="t('reviews.writeEyebrow')"
      :title="t('reviews.writeTitle')"
      :subtitle="t('reviews.writeSubtitle')"
    />
    <ReviewFormSection />
  </div>
</template>
