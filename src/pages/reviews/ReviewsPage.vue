<script setup>
import { computed, ref } from 'vue'
import { BaseTabs } from '@/components/base'
import { useI18n } from '@/composables'
import { REVIEW_SORT_KEYS, REVIEW_TABS } from '@/constants'
import { productService, reviewService } from '@/services'
import { memberState } from '@/stores'
import { calcReviewStats } from '@/utils'
import ReviewsFilterSection from './sections/ReviewsFilterSection.vue'
import ReviewsListSection from './sections/ReviewsListSection.vue'
import ReviewsSummarySection from './sections/ReviewsSummarySection.vue'

const { t } = useI18n()
const tab = ref(REVIEW_TABS.ALL)
const star = ref(0)
const productId = ref('')
const sort = ref(REVIEW_SORT_KEYS.NEWEST)

const products = productService.getAll()
const firstNewProduct = products.find((product) => product.badges.includes('Sản phẩm mới'))
const stats = computed(() => calcReviewStats(memberState.reviews))
const myReviewCount = computed(() => memberState.reviews.filter((review) => review.mine).length)

const tabs = computed(() => [
  { value: REVIEW_TABS.ALL, label: t('reviews.tabAll') },
  { value: REVIEW_TABS.MINE, label: t('reviews.tabMine', { count: myReviewCount.value }) },
])

const reviews = computed(() =>
  reviewService.list({
    mineOnly: tab.value === REVIEW_TABS.MINE,
    star: star.value,
    productId: productId.value,
    sort: sort.value,
  }),
)
</script>

<template>
  <div class="page">
    <ReviewsSummarySection :stats="stats" :new-product-id="firstNewProduct?.id || ''" />
    <BaseTabs v-model="tab" :items="tabs" :label="t('reviews.title')" class="section" />
    <ReviewsFilterSection v-model:star="star" v-model:product-id="productId" v-model:sort="sort" :products="products" />
    <ReviewsListSection :reviews="reviews" :mine-only="tab === REVIEW_TABS.MINE" />
  </div>
</template>
