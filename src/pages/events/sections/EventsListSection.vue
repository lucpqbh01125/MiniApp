<script setup>
import { BaseEmptyState } from '@/components/base'
import { EventCard } from '@/components/domain'
import { useI18n } from '@/composables'

defineProps({
  events: { type: Array, required: true },
})

const { t } = useI18n()
</script>

<template>
  <section class="section">
    <TransitionGroup v-if="events.length" name="list-stagger" tag="div" class="stack">
      <EventCard
        v-for="(item, idx) in events"
        :key="item.id"
        :event="item"
        class="stagger-in"
        :style="{ '--i': Math.min(idx, 6) }"
      />
    </TransitionGroup>
    <BaseEmptyState v-else icon="calendar" :message="t('events.empty')" />
  </section>
</template>
