<script setup>
import { computed, ref } from 'vue'
import { BaseButton, BaseDialog, BaseEmptyState, BaseQrCode } from '@/components/base'
import { useI18n, useNavigation, useToast } from '@/composables'
import { ROUTE_PATHS, UI_TIMING } from '@/constants'
import { eventService } from '@/services'
import { memberState } from '@/stores'
import { isUpcomingDate } from '@/utils'
import EventHeroSection from './sections/EventHeroSection.vue'
import EventInfoSection from './sections/EventInfoSection.vue'
import EventRewardSection from './sections/EventRewardSection.vue'

const { route } = useNavigation()
const { t } = useI18n()
const { notify } = useToast()

const eventItem = computed(() => eventService.getById(route.params.id))
const registration = computed(() => eventService.getRegistration(route.params.id))
const isPast = computed(() => Boolean(eventItem.value && !isUpcomingDate(eventItem.value.date)))
const registeredCount = computed(() => (eventItem.value ? eventService.getCurrentRegisteredCount(eventItem.value) : 0))
const seatsLeft = computed(() => (eventItem.value ? Math.max(0, eventItem.value.capacity - registeredCount.value) : 0))
const isFull = computed(() => seatsLeft.value <= 0 && !registration.value)

const statusBadge = computed(() => {
  if (isPast.value) return { label: t('events.statusPast'), tone: 'gray' }
  if (registration.value) return { label: t('events.statusMine'), tone: 'green' }
  if (isFull.value) return { label: t('events.statusFull'), tone: 'red' }
  return { label: t('events.statusOpen'), tone: 'blue' }
})

const confirmOpen = ref(false)
const ticketOpen = ref(false)
const cancelOpen = ref(false)

function doRegister() {
  confirmOpen.value = false
  if (!eventItem.value || isPast.value || isFull.value) return
  if (eventService.register(eventItem.value)) {
    notify(t('events.registerSuccess', { points: eventItem.value.points.register }))
    ticketOpen.value = true
  }
}

function doCancel() {
  cancelOpen.value = false
  if (eventItem.value && eventService.cancelRegistration(eventItem.value)) {
    notify(t('events.cancelSuccess'))
  }
}

function sanitizeIcsText(rawValue) {
  return String(rawValue || '').replace(/\r?\n/g, ' ').trim()
}

function addCalendar() {
  if (!eventItem.value) return
  const currentEvent = eventItem.value
  const formattedDate = String(currentEvent.date || '').replaceAll('-', '')
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `SUMMARY:${sanitizeIcsText(currentEvent.title)}`,
    `DTSTART;VALUE=DATE:${formattedDate}`,
    `LOCATION:${sanitizeIcsText(currentEvent.place)}`,
    `DESCRIPTION:${sanitizeIcsText(currentEvent.summary)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const objectUrl = URL.createObjectURL(new Blob([icsContent], { type: 'text/calendar' }))
  const downloadLink = Object.assign(document.createElement('a'), {
    href: objectUrl,
    download: `${currentEvent.id}.ics`,
  })
  downloadLink.click()
  setTimeout(() => URL.revokeObjectURL(objectUrl), UI_TIMING.objectUrlRevokeDelayMs)
}
</script>

<template>
  <div class="page">
    <template v-if="eventItem">
      <EventHeroSection :image="eventItem.image" :title="eventItem.title" :badge-label="statusBadge.label" :badge-tone="statusBadge.tone" />
      <EventInfoSection
        :event="eventItem"
        :registered-count="registeredCount"
        :seats-left="seatsLeft"
        :is-past="isPast"
        :is-full="isFull"
      />
      <EventRewardSection
        :event="eventItem"
        :registration="registration"
        :is-past="isPast"
        :is-full="isFull"
        @register="confirmOpen = true"
        @show-ticket="ticketOpen = true"
        @calendar="addCalendar"
        @cancel="cancelOpen = true"
      />

      <BaseDialog :open="confirmOpen" :title="t('events.confirmTitle')" @close="confirmOpen = false">
        <p>{{ t('events.confirmDesc', { title: eventItem.title, user: memberState.user.name }) }}</p>
        <p class="small muted">{{ t('events.confirmNote') }}</p>
        <template #actions>
          <BaseButton variant="ghost" @click="confirmOpen = false">{{ t('common.later') }}</BaseButton>
          <BaseButton @click="doRegister">{{ t('events.registerAction') }}</BaseButton>
        </template>
      </BaseDialog>

      <BaseDialog :open="ticketOpen && Boolean(registration)" :title="t('events.qrTitle')" @close="ticketOpen = false">
        <div v-if="registration" class="qr-wrap">
          <BaseQrCode :value="registration.code" :size="190" />
          <p class="code">{{ registration.code }}</p>
          <p class="small muted">{{ t('events.qrNote') }}</p>
        </div>
      </BaseDialog>

      <BaseDialog :open="cancelOpen" :title="t('events.cancelTitle')" @close="cancelOpen = false">
        <p>{{ t('events.cancelDesc', { points: eventItem.points.register }) }}</p>
        <template #actions>
          <BaseButton variant="ghost" @click="cancelOpen = false">{{ t('events.keepBtn') }}</BaseButton>
          <BaseButton variant="danger" @click="doCancel">{{ t('events.cancelBtn') }}</BaseButton>
        </template>
      </BaseDialog>
    </template>

    <BaseEmptyState v-else icon="calendar" :message="t('events.notFound')">
      <BaseButton :to="ROUTE_PATHS.EVENTS">{{ t('events.backEvents') }}</BaseButton>
    </BaseEmptyState>
  </div>
</template>

<style scoped>
.qr-wrap { display: grid; justify-items: center; gap: 0.5714rem; text-align: center; }
.code { font-family: ui-monospace, Consolas, monospace; font-size: 1.3143rem; font-weight: 800; margin: 0; }
</style>
