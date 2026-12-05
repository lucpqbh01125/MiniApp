<script setup>
import { BaseButton, BaseCard, BaseEmptyState } from '@/components/base'
import { ReviewItem } from '@/components/domain'
import { useI18n } from '@/composables'
import { ROUTE_PATHS } from '@/constants'

defineProps({
  reviews: { type: Array, required: true },
  mineOnly: Boolean,
})

const { t } = useI18n()
</script>

<template>
  <BaseCard as="section" padded class="list-card">
    <ReviewItem v-for="item in reviews" :key="item.id" :review="item" show-product />
    <BaseEmptyState
      v-if="!reviews.length"
      icon="star"
      :message="mineOnly ? t('reviews.emptyMine') : t('reviews.emptyFilter')"
    >
      <BaseButton :to="ROUTE_PATHS.REVIEW_WRITE" size="sm">{{ t('reviews.writeBtn') }}</BaseButton>
    </BaseEmptyState>
  </BaseCard>
</template>

<style scoped>
.list-card { margin-block-start: 0.7143rem; }
</style>
