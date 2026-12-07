<script setup>
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'

defineProps({
  soundEnabled: Boolean,
  browserNotifActive: Boolean,
  simEnabled: Boolean,
  bordered: Boolean,
})

const emit = defineEmits(['toggle-sound', 'toggle-browser-notif', 'toggle-sim', 'reset-sim'])
const { t } = useI18n()
</script>

<template>
  <div class="n-prefs" :class="{ bordered }">
    <button type="button" class="pref-pill" :class="{ active: soundEnabled }" @click="emit('toggle-sound')">
      <BaseIcon :name="soundEnabled ? 'volume' : 'volumeOff'" :size="13" />
      {{ soundEnabled ? t('notifications.soundOn') : t('notifications.soundOff') }}
    </button>
    <button type="button" class="pref-pill" :class="{ active: browserNotifActive }" @click="emit('toggle-browser-notif')">
      <BaseIcon name="bell" :size="13" />
      {{ browserNotifActive ? t('notifications.browserNotifOn') : t('notifications.browserNotifOff') }}
    </button>
    <button type="button" class="pref-pill" :class="{ active: simEnabled }" @click="emit('toggle-sim')">
      <BaseIcon name="sparkle" :size="13" />
      {{ simEnabled ? t('notifications.simOn') : t('notifications.simOff') }}
    </button>
    <button type="button" class="pref-pill" @click="emit('reset-sim')">
      <BaseIcon name="refresh" :size="12" />
      {{ t('notifications.simReset') }}
    </button>
  </div>
</template>

<style scoped>
.n-prefs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4286rem;
}
.n-prefs.bordered {
  padding-block-start: 0.5714rem;
  border-block-start: 0.0714rem solid var(--line);
}
.pref-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  min-inline-size: auto;
  min-block-size: 2.2857rem;
  padding: 0.3214rem 0.75rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line);
  background: var(--card);
  color: var(--ink-3);
  font-size: 0.8114rem;
  font-weight: 700;
  cursor: pointer;
}
.pref-pill.active {
  background: var(--c-emerald-5);
  border-color: var(--c-emerald-a35-9);
  color: var(--c-forest-1);
}
</style>
