<script setup>
import { computed } from 'vue'
import { BaseChipGroup, BaseSearchInput, BaseSelect } from '@/components/base'
import { useI18n } from '@/composables'
import { CROPS, PRODUCT_CATEGORIES, PRODUCT_CATEGORY_KEYS, PRODUCT_SORT_OPTIONS } from '@/constants'

const query = defineModel('query', { type: String, default: '' })
const category = defineModel('category', { type: String, required: true })
const crop = defineModel('crop', { type: String, default: '' })
const sort = defineModel('sort', { type: String, required: true })

const { t } = useI18n()

const categoryItems = computed(() =>
  PRODUCT_CATEGORIES.map((val) => ({
    value: val,
    label: PRODUCT_CATEGORY_KEYS[val] ? t(PRODUCT_CATEGORY_KEYS[val]) : val,
  })),
)

const cropOptions = computed(() => [
  { value: '', label: t('products.allCrops') },
  ...CROPS.map((item) => ({ value: item, label: item })),
])

const sortOptions = computed(() =>
  PRODUCT_SORT_OPTIONS.map((opt) => ({ value: opt.value, label: t(opt.labelKey) })),
)
</script>

<template>
  <section class="section stack">
    <BaseSearchInput
      v-model="query"
      :label="t('products.searchLabel')"
      :placeholder="t('products.searchPlaceholder')"
    />
    <BaseChipGroup v-model="category" :items="categoryItems" :label="t('products.groupAria')" />

    <div class="filters">
      <div class="field">
        <span class="small muted">{{ t('products.cropLabel') }}</span>
        <BaseSelect v-model="crop" :options="cropOptions" :aria-label="t('products.cropLabel')" />
      </div>

      <div class="field">
        <span class="small muted">{{ t('products.sortLabel') }}</span>
        <BaseSelect v-model="sort" :options="sortOptions" :aria-label="t('products.sortLabel')" align="end" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7143rem; }
.filters .field { margin: 0; gap: 0.2857rem; min-inline-size: 0; }
</style>
