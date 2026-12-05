<script setup>
import { BaseCard, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'

defineProps({
  event: { type: Object, required: true },
  registeredCount: { type: Number, required: true },
  seatsLeft: { type: Number, required: true },
  isPast: Boolean,
  isFull: Boolean,
})

const { t } = useI18n()
const { fmtDate } = useFormat()
</script>

<template>
  <section class="section stack">
    <BaseCard padded>
      <ul class="list facts">
        <li class="list-row">
          <span class="ico-wrap"><BaseIcon name="calendar" /></span>
          <span class="grow">
            <strong>{{ fmtDate(event.date, { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }) }}</strong>
            <small>{{ event.time }}</small>
          </span>
        </li>
        <li class="list-row">
          <span class="ico-wrap"><BaseIcon name="pin" /></span>
          <span class="grow"><strong>{{ event.place }}</strong><small>{{ t('events.samplePlace') }}</small></span>
        </li>
        <li class="list-row">
          <span class="ico-wrap"><BaseIcon name="users" /></span>
          <span class="grow">
            <strong>{{ t('events.registeredSeats', { current: registeredCount, cap: event.capacity }) }}</strong>
            <small>{{ isPast ? t('events.ended') : isFull ? t('events.statusFull') : t('events.seatsLeft', { seats: seatsLeft }) }}</small>
          </span>
        </li>
      </ul>
    </BaseCard>

    <BaseCard padded>
      <h2 class="h2">{{ t('events.contentTitle') }}</h2>
      <p class="small">{{ event.summary }}</p>
      <ol class="agenda small">
        <li v-for="item in event.agenda" :key="item">{{ item }}</li>
      </ol>
    </BaseCard>
  </section>
</template>

<style scoped>
.facts { list-style: none; margin: 0; padding: 0; }
.h2 { font-size: 1.1657rem; margin-block-end: 0.4286rem; }
.agenda { padding-inline-start: 1.4286rem; margin: 0.5714rem 0 0; }
</style>
