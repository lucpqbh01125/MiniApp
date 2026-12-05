<script setup>
import { BaseSectionHeader } from '@/components/base'
import { NewsCard } from '@/components/domain'
import { useI18n } from '@/composables'

defineProps({
  articles: { type: Array, required: true },
})

const { t } = useI18n()
</script>

<template>
  <section v-if="articles.length" class="section">
    <BaseSectionHeader :title="t('news.relatedTitle')" />
    <div class="grid-auto">
      <NewsCard v-for="item in articles" :key="item.id" :article="item" />
    </div>
  </section>
</template>
