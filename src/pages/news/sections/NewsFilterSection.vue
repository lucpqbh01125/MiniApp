<script setup>
import { computed } from 'vue'
import { BaseChipGroup, BaseSearchInput } from '@/components/base'
import { useI18n } from '@/composables'
import { NEWS_CATEGORIES, NEWS_CATEGORY_KEYS } from '@/constants'

const query = defineModel('query', { type: String, default: '' })
const category = defineModel('category', { type: String, required: true })

const { t } = useI18n()

const categoryItems = computed(() =>
  NEWS_CATEGORIES.map((val) => ({
    value: val,
    label: NEWS_CATEGORY_KEYS[val] ? t(NEWS_CATEGORY_KEYS[val]) : val,
  })),
)
</script>

<template>
  <section class="section stack">
    <BaseSearchInput
      v-model="query"
      :label="t('news.searchLabel')"
      :placeholder="t('news.searchPlaceholder')"
    />
    <BaseChipGroup v-model="category" :items="categoryItems" :label="t('news.groupAria')" />
  </section>
</template>
