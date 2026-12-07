<script setup>
import { computed, ref } from 'vue'
import { BaseButton, BaseDialog, BaseEmptyState, BaseQrCode } from '@/components/base'
import { useI18n, useNavigation, useToast } from '@/composables'
import { ROUTE_PATHS } from '@/constants'
import { eventService } from '@/services'
import { memberState } from '@/stores'
import { isUpcomingDate } from '@/utils'
import EventHeroSection from './sections/EventHeroSection.vue'
import EventInfoSection from './sections/EventInfoSection.vue'
import EventRewardSection from './sections/EventRewardSection.vue'

const { route } = useNavigation()
const { t } = useI18n()
const { notify } = useToast()

const ev = computed(() => eventService.getById(route.params.id))
const reg = computed(() => eventService.getRegistration(route.params.id))
const isPast = computed(() => Boolean(ev.value && !isUpcomingDate(ev.value.date)))
const registeredCount = computed(() => (ev.value ? eventService.getCurrentRegisteredCount(ev.value) : 0))
const seatsLeft = computed(() => (ev.value ? ev.value.capacity - registeredCount.value : 0))
const isFull = computed(() => seatsLeft.value <= 0 && !reg.value)

const statusBadge = computed(() => {
  if (isPast.value) return { label: t('events.statusPast'), tone: 'gray' }
  if (reg.value) return { label: t('events.statusMine'), tone: 'green' }
  if (isFull.value) return { label: t('events.statusFull'), tone: 'red' }
  return { label: t('events.statusOpen'), tone: 'blue' }
})

const confirmOpen = ref(false)
const ticketOpen = ref(false)
const cancelOpen = ref(false)

function doRegister() {
  confirmOpen.value = false
  if (!ev.value || isPast.value || isFull.value) return
  if (eventService.register(ev.value)) {
    notify(t('events.registerSuccess', { points: ev.value.points.register }))
    ticketOpen.value = true
  }
}

function doCancel() {
  cancelOpen.value = false
  if (ev.value && eventService.cancelRegistration(ev.value)) {
    notify(t('events.cancelSuccess'))
  }
}

function sanitizeIcsText(val) {
  return String(val || '').replace(/\r?\n/g, ' ').trim()
}

function addCalendar() {
  if (!ev.value) return
  const e = ev.value
  const dt = String(e.date || '').replaceAll('-', '')
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `SUMMARY:${sanitizeIcsText(e.title)}`,
    `DTSTART;VALUE=DATE:${dt}`,
    `LOCATION:${sanitizeIcsText(e.place)}`,
    `DESCRIPTION:${sanitizeIcsText(e.summary)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: `${e.id}.ics` })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>

<template>
  <div class="page">
    <template v-if="ev">
      <EventHeroSection :image="ev.image" :title="ev.title" :badge-label="statusBadge.label" :badge-tone="statusBadge.tone" />
      <EventInfoSection
        :event="ev"
        :registered-count="registeredCount"
        :seats-left="seatsLeft"
        :is-past="isPast"
        :is-full="isFull"
      />
      <EventRewardSection
        :event="ev"
        :registration="reg"
        :is-past="isPast"
        :is-full="isFull"
        @register="confirmOpen = true"
        @show-ticket="ticketOpen = true"
        @calendar="addCalendar"
        @cancel="cancelOpen = true"
      />

      <BaseDialog :open="confirmOpen" :title="t('events.confirmTitle')" @close="confirmOpen = false">
        <p>{{ t('events.confirmDesc', { title: ev.title, user: memberState.user.name }) }}</p>
        <p class="small muted">{{ t('events.confirmNote') }}</p>
        <template #actions>
          <BaseButton variant="ghost" @click="confirmOpen = false">{{ t('common.later') }}</BaseButton>
          <BaseButton @click="doRegister">{{ t('events.registerAction') }}</BaseButton>
        </template>
      </BaseDialog>

      <BaseDialog :open="ticketOpen && Boolean(reg)" :title="t('events.qrTitle')" @close="ticketOpen = false">
        <div v-if="reg" class="qr-wrap">
          <BaseQrCode :value="reg.code" :size="190" />
          <p class="code">{{ reg.code }}</p>
          <p class="small muted">{{ t('events.qrNote') }}</p>
        </div>
      </BaseDialog>

      <BaseDialog :open="cancelOpen" :title="t('events.cancelTitle')" @close="cancelOpen = false">
        <p>{{ t('events.cancelDesc', { points: ev.points.register }) }}</p>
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
