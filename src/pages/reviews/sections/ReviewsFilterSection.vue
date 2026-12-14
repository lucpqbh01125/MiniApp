<script setup>
import { computed } from 'vue'
import { BaseChipGroup, BaseSelect } from '@/components/base'
import { useI18n } from '@/composables'
import { REVIEW_SORT_OPTIONS } from '@/constants'

const star = defineModel('star', { type: Number, default: 0 })
const productId = defineModel('productId', { type: String, default: '' })
const sort = defineModel('sort', { type: String, required: true })

const props = defineProps({
  products: { type: Array, required: true },
})

const { t } = useI18n()

const starChips = computed(() => [
  { value: 0, label: t('reviews.allStars') },
  ...[5, 4, 3, 2, 1].map((starCount) => ({ value: starCount, label: `${starCount} ★` })),
])

const productOptions = computed(() => [
  { value: '', label: t('reviews.allProducts') },
  ...props.products.map((item) => ({ value: item.id, label: item.name })),
])

const sortOptions = computed(() =>
  REVIEW_SORT_OPTIONS.map((option) => ({ value: option.value, label: t(option.labelKey) })),
)
</script>

<template>
  <section class="filters section">
    <BaseChipGroup v-model="star" :items="starChips" :label="t('reviews.allStars')" />

    <div class="sel">
      <BaseSelect v-model="productId" :options="productOptions" :aria-label="t('reviews.productField')" />
      <BaseSelect v-model="sort" :options="sortOptions" :aria-label="t('products.sortLabel')" align="end" />
    </div>
  </section>
</template>

<style scoped>
.filters { display: grid; gap: 0.7143rem; margin-block-start: 0.8571rem; }
.sel { display: grid; grid-template-columns: 1.35fr 1fr; gap: 0.5714rem; }
</style>
