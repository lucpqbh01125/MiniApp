<script setup>
import { BaseEmptyState } from '@/components/base'
import { NewsCard } from '@/components/domain'
import { useI18n } from '@/composables'

defineProps({
  articles: { type: Array, required: true },
  hasAny: Boolean,
})

const { t } = useI18n()
</script>

<template>
  <section class="section">
    <TransitionGroup v-if="articles.length" name="list-stagger" tag="div" class="stack">
      <NewsCard
        v-for="(item, idx) in articles"
        :key="item.id"
        :article="item"
        horizontal
        class="stagger-in"
        :style="{ '--i': Math.min(idx + 1, 8) }"
      />
    </TransitionGroup>
    <BaseEmptyState v-if="!hasAny" icon="book" :message="t('news.empty')" />
  </section>
</template>
