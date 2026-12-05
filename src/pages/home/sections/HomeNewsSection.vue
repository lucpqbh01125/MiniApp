<script setup>
import { BaseSectionHeader } from '@/components/base'
import { NewsCard } from '@/components/domain'
import { useI18n } from '@/composables'
import { ROUTE_PATHS } from '@/constants'
import { newsService } from '@/services'

const { t } = useI18n()
const latestArticles = newsService.getLatest(3)
</script>

<template>
  <section class="section">
    <BaseSectionHeader
      :title="t('home.gardenNews')"
      :subtitle="t('home.gardenNewsSub')"
      :to="ROUTE_PATHS.NEWS"
    />
    <div class="stack">
      <NewsCard
        v-for="(item, idx) in latestArticles"
        :key="item.id"
        :article="item"
        :horizontal="idx > 0"
      />
    </div>
  </section>
</template>
