<script setup>
import { BaseButton, BaseCard, BaseNotice, BaseStarRating } from '@/components/base'
import { ReviewItem } from '@/components/domain'
import { useI18n } from '@/composables'
import { LOYALTY_RULES, ROUTE_PATHS } from '@/constants'

defineProps({
  product: { type: Object, required: true },
  reviews: { type: Array, required: true },
  stats: { type: Object, required: true },
  isNewProduct: Boolean,
})

const { isVi, t } = useI18n()
</script>

<template>
  <BaseCard id="danh-gia" as="section" padded class="section">
    <div class="row-between wrap">
      <h2 class="h2">{{ t('products.reviewsTitle') }}</h2>
      <BaseButton
        :to="{ path: ROUTE_PATHS.REVIEW_WRITE, query: { sp: product.id } }"
        variant="secondary"
        size="sm"
        icon="star"
        :icon-size="16"
      >
        {{ t('products.writeReview') }}
      </BaseButton>
    </div>

    <BaseNotice v-if="isNewProduct" icon="gift" class="new-note">
      {{ t('products.newProductNote', { points: LOYALTY_RULES.newProductReviewPoints }) }}
    </BaseNotice>

    <div v-if="stats.count" class="summary">
      <div class="big">
        <b>{{ isVi ? stats.avg.toFixed(1).replace('.', ',') : stats.avg.toFixed(1) }}</b>
        <BaseStarRating :value="stats.avg" small />
        <small class="muted">{{ t('products.reviewCount', { count: stats.count }) }}</small>
      </div>
      <ul class="bars" :aria-label="t('products.reviewsTitle')">
        <li v-for="row in stats.breakdown" :key="row.star">
          <span>{{ row.star }}★</span>
          <span class="bar"><span :style="{ width: `${row.percent}%` }"></span></span>
          <span>{{ row.count }}</span>
        </li>
      </ul>
    </div>

    <div class="stack reviews-list">
      <ReviewItem v-for="item in reviews" :key="item.id" :review="item" />
      <p v-if="!reviews.length" class="muted small">{{ t('products.noReviewsYet') }}</p>
    </div>
  </BaseCard>
</template>

<style scoped>
.h2 { font-size: 1.2rem; }
.new-note { margin-block-start: 0.7143rem; }
.summary { display: flex; gap: 1.1429rem; align-items: center; margin-block-start: 0.8571rem; flex-wrap: wrap; }
.big { display: grid; justify-items: center; gap: 0.1429rem; }
.big b { font-size: 2.4rem; line-height: 1; }
.bars { list-style: none; margin: 0; padding: 0; flex: 1; min-inline-size: 12.1429rem; display: grid; gap: 0.2857rem; font-size: 0.9143rem; }
.bars li { display: grid; grid-template-columns: 1.8571rem 1fr 1.2857rem; align-items: center; gap: 0.4286rem; }
.bar { block-size: 0.5rem; background: var(--c-emerald-20); border-radius: 71.3571rem; overflow: hidden; }
.bar span { display: block; block-size: 100%; background: var(--gold); }
.reviews-list { margin-block-start: 0.7143rem; }
</style>
