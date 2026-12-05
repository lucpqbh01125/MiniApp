<script setup>
import { computed } from 'vue'
import { BaseSectionHeader } from '@/components/base'
import { EventCard } from '@/components/domain'
import { useI18n } from '@/composables'
import { ROUTE_PATHS } from '@/constants'
import { eventService } from '@/services'

const { t } = useI18n()
const upcomingEvents = computed(() => eventService.getUpcoming(2))
</script>

<template>
  <section class="section">
    <BaseSectionHeader
      :title="t('home.upcomingEvents')"
      :subtitle="t('home.upcomingEventsSub')"
      :to="ROUTE_PATHS.EVENTS"
      :action-label="t('home.eventSchedule')"
    />
    <div class="grid-auto">
      <EventCard v-for="item in upcomingEvents" :key="item.id" :event="item" />
    </div>
  </section>
</template>
