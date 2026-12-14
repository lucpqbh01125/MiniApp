<script setup>
import { computed } from 'vue'
import { BaseBadge, BaseIcon, BaseStarRating } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { REVIEW_STATUS, ROUTE_PATHS } from '@/constants'
import { productService, reviewService } from '@/services'
import { memberState } from '@/stores'

const props = defineProps({
  review: { type: Object, required: true },
  showProduct: Boolean,
})

const { t } = useI18n()
const { fmtDate } = useFormat()

const product = computed(() => productService.getById(props.review.productId))
const voted = computed(() => memberState.helpfulVoted.includes(props.review.id))

const AV_TONES = ['av-1', 'av-2', 'av-3', 'av-4']
const avTone = computed(() => {
  const code = (props.review.author || 'A').charCodeAt(0)
  return AV_TONES[code % AV_TONES.length]
})
</script>

<template>
  <article class="review">
    <header class="row-between">
      <div class="row">
        <span class="av" :class="avTone" aria-hidden="true">{{ (review.author || '?').charAt(0) }}</span>
        <div>
          <strong>{{ review.author }}</strong>
          <small class="muted">
            {{ t('reviews.cropPrefix', { crop: String(review.crop ?? '').trim().toLowerCase() }) }} · {{ fmtDate(review.date) }}
          </small>
        </div>
      </div>
      <BaseBadge v-if="review.status === REVIEW_STATUS.PENDING" tone="sand">{{ t('reviews.pendingBadge') }}</BaseBadge>
      <BaseStarRating v-else :value="review.rating" small />
    </header>

    <RouterLink v-if="showProduct && product" :to="`${ROUTE_PATHS.PRODUCTS}/${product.id}`" class="prod-pill">
      <BaseIcon name="sprout" :size="13" />
      <span>{{ product.name }}</span>
      <BaseIcon name="chevron" :size="13" />
    </RouterLink>

    <BaseStarRating v-if="review.status === REVIEW_STATUS.PENDING" :value="review.rating" small />
    <p class="r-text">{{ review.text }}</p>

    <div v-if="review.status === REVIEW_STATUS.APPROVED" class="r-foot">
      <button
        type="button"
        class="help-pill"
        :class="{ voted }"
        :aria-pressed="voted"
        :disabled="voted"
        @click="reviewService.voteHelpful(review.id)"
      >
        <BaseIcon name="thumb" :size="14" />
        <span>{{ t('reviews.helpfulBtn', { count: review.helpful }) }}</span>
      </button>
    </div>
  </article>
</template>

<style scoped>
.review {
  display: grid;
  gap: 0.6429rem;
  padding-block: 1rem;
  border-block-end: 0.0714rem solid var(--line);
}
.review:first-child { padding-block-start: 0.1429rem; }
.review:last-child { border-block-end: 0; padding-block-end: 0.1429rem; }

.review strong { display: block; font-size: 1.0286rem; font-weight: 720; }
.review small { display: block; font-size: 0.8457rem; }

.av {
  inline-size: 2.7143rem;
  block-size: 2.7143rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--c-white);
  font-weight: 800;
  font-size: 1.0514rem;
  flex: none;
  box-shadow: 0 0.2857rem 0.7143rem var(--c-black-a12);
}
.av-1 { background: linear-gradient(145deg, var(--c-emerald-6), var(--c-emerald-7)); }
.av-2 { background: linear-gradient(145deg, var(--c-sky-1), var(--c-sky-2)); }
.av-3 { background: linear-gradient(145deg, var(--c-amber-5), var(--c-amber-6)); }
.av-4 { background: linear-gradient(145deg, var(--c-indigo-1), var(--c-indigo-2)); }

.prod-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  justify-self: start;
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--green-50);
  color: var(--green-700);
  text-decoration: none;
  font-weight: 680;
  font-size: 0.8571rem;
  min-block-size: auto;
  min-inline-size: auto;
}
.prod-pill span {
  max-inline-size: 17.1429rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.r-text {
  margin: 0;
  font-size: 1.0057rem;
  line-height: 1.52;
  color: var(--ink);
}

.r-foot { display: flex; }
.help-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4286rem;
  min-block-size: 2.4286rem;
  min-inline-size: auto;
  padding: 0.3571rem 0.8571rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--input-fill);
  color: var(--ink-2);
  font-size: 0.8686rem;
  font-weight: 680;
  transition: transform .16s var(--spring-bounce), background .18s, color .18s, border-color .18s;
}
.help-pill:active { transform: scale(.94); }
.help-pill.voted {
  background: var(--green-100);
  border-color: var(--green-600);
  color: var(--green-700);
}
</style>
