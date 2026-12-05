<script setup>
import { computed } from 'vue'
import { BaseButton, BaseEmptyState } from '@/components/base'
import { useI18n, useNavigation } from '@/composables'
import { ROUTE_PATHS } from '@/constants'
import { newsService } from '@/services'
import NewsArticleSection from './sections/NewsArticleSection.vue'
import NewsRelatedSection from './sections/NewsRelatedSection.vue'

const { route } = useNavigation()
const { t } = useI18n()

const article = computed(() => newsService.getById(route.params.id))
const related = computed(() => newsService.getRelated(article.value, 3))
</script>

<template>
  <div class="page">
    <template v-if="article">
      <NewsArticleSection :article="article" />
      <NewsRelatedSection :articles="related" />
    </template>

    <BaseEmptyState v-else icon="book" :message="t('news.notFound')">
      <BaseButton :to="ROUTE_PATHS.NEWS">{{ t('news.backList') }}</BaseButton>
    </BaseEmptyState>
  </div>
</template>
