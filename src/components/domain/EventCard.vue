<script setup>
import { computed } from 'vue'
import { BaseBadge, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { ROUTE_PATHS } from '@/constants'
import { eventService } from '@/services'
import { getCalendarBadgeParts, isUpcomingDate, resolvePublicImage } from '@/utils'

const props = defineProps({
  event: { type: Object, required: true },
})

const { t } = useI18n()
const { fmtDate } = useFormat()

const calendar = computed(() => getCalendarBadgeParts(props.event.date))
const isPast = computed(() => !isUpcomingDate(props.event.date))
const registration = computed(() => eventService.getRegistration(props.event.id))
const registeredCount = computed(() => eventService.getCurrentRegisteredCount(props.event))
const isFull = computed(() => registeredCount.value >= props.event.capacity && !registration.value)
const fillPct = computed(() => Math.min(100, Math.round((registeredCount.value / Math.max(1, props.event.capacity)) * 100)))

const status = computed(() => {
  if (isPast.value) return { label: t('events.statusPast'), tone: 'gray' }
  if (registration.value) return { label: t('events.statusMine'), tone: 'green' }
  if (isFull.value) return { label: t('events.statusFull'), tone: 'red' }
  return { label: t('events.statusOpen'), tone: 'blue' }
})
</script>

<template>
  <RouterLink :to="`${ROUTE_PATHS.EVENTS}/${event.id}`" class="ecard card">
    <div class="ecover">
      <img :src="resolvePublicImage(event.image)" :alt="event.title" width="960" height="540" loading="lazy" decoding="async" />
      <div class="egrad" aria-hidden="true"></div>

      <div class="edate" aria-hidden="true">
        <b>{{ calendar.day }}</b>
        <small>{{ calendar.month }}</small>
      </div>

      <BaseBadge :tone="status.tone" class="estatus">{{ status.label }}</BaseBadge>

      <div class="eseat-pill" aria-hidden="true">
        <BaseIcon name="users" :size="12" />
        <span>{{ registeredCount }}/{{ event.capacity }}</span>
        <span class="sbar"><i :style="{ width: `${fillPct}%` }"></i></span>
      </div>
    </div>

    <div class="ebody">
      <div class="ehead">
        <h3>{{ event.title }}</h3>
        <span class="earrow" aria-hidden="true"><BaseIcon name="chevron" :size="15" /></span>
      </div>
      <div class="emeta">
        <p class="row"><BaseIcon name="clock" :size="14" /> {{ event.time }} · {{ fmtDate(event.date) }}</p>
        <p class="row"><BaseIcon name="pin" :size="14" /> {{ event.place }}</p>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.ecard {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  border-radius: 1.7143rem;
  transition: transform .18s var(--spring-bounce), box-shadow .18s;
}
.ecard:hover { transform: translateY(-0.1429rem); box-shadow: var(--shadow-md); }
.ecard:active { transform: scale(.98); }

.ecover {
  position: relative;
  aspect-ratio: 16 / 10;
  background: var(--green-100);
  overflow: hidden;
}
.ecover img {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  transition: transform .5s var(--spring);
}
.ecard:hover .ecover img { transform: scale(1.05); }

.egrad {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--c-black-a10) 0%, transparent 45%, var(--c-forest-a68-3) 100%);
  pointer-events: none;
}

.edate {
  position: absolute;
  inset-inline-start: 0.8571rem;
  inset-block-start: 0.8571rem;
  inline-size: 3.4286rem;
  block-size: 3.5714rem;
  border-radius: 1rem;
  background: var(--glass-tab);
  color: var(--ink);
  display: grid;
  place-content: center;
  text-align: center;
  box-shadow: 0 0.4286rem 1.1429rem var(--c-black-a18);
  backdrop-filter: saturate(180%) blur(1rem);
}
.edate b { font-size: 1.3143rem; line-height: 1; font-weight: 850; font-variant-numeric: tabular-nums; }
.edate small { font-size: 0.6629rem; font-weight: 800; color: var(--green-700); letter-spacing: .05em; text-transform: uppercase; margin-block-start: 0.1429rem; }

.estatus {
  position: absolute;
  inset-inline-end: 0.8571rem;
  inset-block-start: 0.8571rem;
  box-shadow: 0 0.2857rem 0.8571rem var(--c-black-a16);
}

.eseat-pill {
  position: absolute;
  inset-inline-start: 0.8571rem;
  inset-block-end: 0.7143rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4286rem;
  padding: 0.3571rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--c-forest-a68-4);
  border: 0.0714rem solid var(--c-white-a18);
  backdrop-filter: blur(0.7143rem);
  color: var(--c-white);
  font-size: 0.8rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.sbar {
  inline-size: 2.8571rem;
  block-size: 0.2857rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a26);
  overflow: hidden;
  display: inline-block;
}
.sbar i {
  display: block;
  block-size: 100%;
  border-radius: 71.3571rem;
  background: var(--leaf);
}

.ebody {
  padding: 1rem 1.0714rem 1.0714rem;
  display: grid;
  gap: 0.5714rem;
  min-inline-size: 0;
}
.ehead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5714rem;
}
h3 { font-size: 1.1429rem; font-weight: 780; line-height: 1.28; }
.earrow {
  inline-size: 2rem;
  block-size: 2rem;
  border-radius: 71.3571rem;
  flex: none;
  background: var(--green-50);
  color: var(--green-700);
  display: grid;
  place-items: center;
}
.emeta { display: grid; gap: 0.2857rem; }
.emeta p {
  margin: 0;
  gap: 0.5rem;
  font-size: 0.8914rem;
  color: var(--ink-2);
}
</style>
