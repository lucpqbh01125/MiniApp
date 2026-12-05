<script setup>
import { computed, ref } from 'vue'
import { BasePageHeader } from '@/components/base'
import { useI18n } from '@/composables'
import { ALL_FILTER } from '@/constants'
import { newsService } from '@/services'
import NewsFeaturedSection from './sections/NewsFeaturedSection.vue'
import NewsFilterSection from './sections/NewsFilterSection.vue'
import NewsListSection from './sections/NewsListSection.vue'

const { t } = useI18n()
const category = ref(ALL_FILTER)
const query = ref('')

const articles = computed(() => newsService.filter({ category: category.value, query: query.value }))
const featured = computed(() =>
  category.value === ALL_FILTER && !query.value.trim() ? newsService.getFeatured() : null,
)
const restArticles = computed(() => articles.value.filter((item) => item.id !== featured.value?.id))
</script>

<template>
  <div class="page">
    <BasePageHeader :eyebrow="t('news.eyebrow')" :title="t('news.title')" :subtitle="t('news.subtitle')" />
    <NewsFilterSection v-model:query="query" v-model:category="category" />
    <NewsFeaturedSection v-if="featured" :article="featured" />
    <NewsListSection :articles="restArticles" :has-any="Boolean(articles.length)" />
  </div>
</template>
