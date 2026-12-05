<script setup>
import { computed, ref } from 'vue'
import { BaseIcon, BasePageHeader, BaseTabs } from '@/components/base'
import { useI18n } from '@/composables'
import { EVENT_TABS, LOYALTY_RULES } from '@/constants'
import { eventService } from '@/services'
import EventsListSection from './sections/EventsListSection.vue'

const { t } = useI18n()
const tab = ref(EVENT_TABS.UPCOMING)

const tabs = computed(() => [
  { value: EVENT_TABS.UPCOMING, label: t('events.tabUpcoming') },
  { value: EVENT_TABS.MINE, label: t('events.tabMine') },
  { value: EVENT_TABS.PAST, label: t('events.tabPast') },
])

const events = computed(() => {
  if (tab.value === EVENT_TABS.PAST) return eventService.getPast()
  if (tab.value === EVENT_TABS.MINE) return eventService.getRegistered()
  return eventService.getUpcoming()
})
</script>

<template>
  <div class="page">
    <BasePageHeader :eyebrow="t('events.eyebrow')" :title="t('events.title')" />

    <div class="bonus-banner stagger-in" style="--i: 0">
      <span class="lg-ico lg-sm lg-amber"><BaseIcon name="sparkle" :size="18" /></span>
      <p>{{ t('events.subtitle', { reg: LOYALTY_RULES.eventRegisterPoints, done: LOYALTY_RULES.eventCompletePoints }) }}</p>
    </div>

    <BaseTabs v-model="tab" :items="tabs" :label="t('events.title')" class="section" />
    <EventsListSection :events="events" />
  </div>
</template>

<style scoped>
.bonus-banner {
  margin-block-start: 0.8571rem;
  display: flex;
  align-items: center;
  gap: 0.7857rem;
  padding: 0.8571rem 1rem;
  border-radius: 1.2857rem;
  background: linear-gradient(135deg, var(--green-50) 0%, var(--sand) 100%);
  border: 0.0714rem solid var(--line);
}
.bonus-banner p {
  margin: 0;
  font-size: 0.9029rem;
  font-weight: 600;
  color: var(--ink-2);
  line-height: 1.4;
}
</style>
