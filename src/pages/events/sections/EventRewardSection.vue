<script setup>
import { BaseButton, BaseCard } from '@/components/base'
import { useI18n } from '@/composables'

defineProps({
  event: { type: Object, required: true },
  registration: { type: Object, default: null },
  isPast: Boolean,
  isFull: Boolean,
})
const emit = defineEmits(['register', 'show-ticket', 'calendar', 'cancel'])

const { t } = useI18n()
</script>

<template>
  <BaseCard as="section" padded class="section side">
    <h2 class="h2">{{ t('events.rewardsTitle') }}</h2>
    <ul class="pts">
      <li><span>{{ t('events.registerPointsLabel') }}</span><b>+{{ event.points.register }}</b></li>
      <li><span>{{ t('events.completePointsLabel') }}</span><b>+{{ event.points.complete }}</b></li>
    </ul>
    <p class="small muted">{{ t('events.checkInRule') }}</p>

    <template v-if="!isPast">
      <template v-if="registration">
        <BaseButton block icon="qr" @click="emit('show-ticket')">{{ t('events.myQrBtn') }}</BaseButton>
        <BaseButton block variant="ghost" icon="calendar" @click="emit('calendar')">{{ t('events.addCalendarBtn') }}</BaseButton>
        <BaseButton block variant="danger" @click="emit('cancel')">{{ t('events.cancelBtn') }}</BaseButton>
      </template>
      <BaseButton v-else block :disabled="isFull" @click="emit('register')">
        {{ isFull ? t('events.statusFull') : t('events.registerBtn') }}
      </BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.h2 { font-size: 1.1657rem; }
.side { display: grid; gap: 0.7143rem; }
.pts { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.4286rem; }
.pts li { display: flex; justify-content: space-between; background: var(--green-50); padding: 0.6429rem 0.8571rem; border-radius: 0.7143rem; font-size: 1.0286rem; }
.pts b { color: var(--green-700); }
.side p { margin: 0; }
</style>
