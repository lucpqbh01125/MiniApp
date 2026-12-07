<script setup>
import { computed, ref, watch } from 'vue'
import { BaseNotice } from '@/components/base'
import { useI18n, useNavigation } from '@/composables'
import { ALL_FILTER, PRODUCT_CATEGORIES, PRODUCT_SORT_KEYS } from '@/constants'
import { productService } from '@/services'
import ProductsFilterSection from './sections/ProductsFilterSection.vue'
import ProductsGridSection from './sections/ProductsGridSection.vue'
import ProductsShowcaseSection from './sections/ProductsShowcaseSection.vue'

const { route, replaceQuery } = useNavigation()
const { t } = useI18n()

const category = ref(PRODUCT_CATEGORIES.includes(route.query.cat) ? route.query.cat : ALL_FILTER)
const crop = ref('')
const query = ref(route.query.q || '')
const sort = ref(PRODUCT_SORT_KEYS.POPULAR)

watch(
  () => [route.query.cat, route.query.q],
  ([nextCat, nextQuery]) => {
    const resolvedCategory = PRODUCT_CATEGORIES.includes(nextCat) ? nextCat : ALL_FILTER
    if (category.value !== resolvedCategory) category.value = resolvedCategory
    const resolvedQuery = typeof nextQuery === 'string' ? nextQuery : ''
    if (nextQuery !== undefined && query.value !== resolvedQuery) query.value = resolvedQuery
  },
)

watch(category, (nextCategory) => {
  const targetCategory = nextCategory === ALL_FILTER ? undefined : nextCategory
  if (route.query.cat !== targetCategory) {
    replaceQuery({ cat: targetCategory })
  }
})

const products = computed(() =>
  productService.filter({
    category: category.value,
    crop: crop.value,
    query: query.value,
    sort: sort.value,
  }),
)
</script>

<template>
  <div class="page">
    <ProductsShowcaseSection />
    <ProductsFilterSection
      v-model:query="query"
      v-model:category="category"
      v-model:crop="crop"
      v-model:sort="sort"
    />
    <ProductsGridSection :products="products" />
    <BaseNotice tone="info" class="section">{{ t('products.pesticideInfo') }}</BaseNotice>
  </div>
</template>
