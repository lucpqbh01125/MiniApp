<script setup>
import { computed } from 'vue'
import { BaseIcon } from '@/components/base'
import { useI18n, useNotificationsFacade } from '@/composables'
import { APP_LIMITS } from '@/constants'

defineProps({
  active: Boolean,
  embedded: Boolean,
})
const emit = defineEmits(['click'])

const { t } = useI18n()
const { unreadCount: unreadNotificationCount } = useNotificationsFacade()
const badgeText = computed(() => {
  const maxBadge = APP_LIMITS.maxUnreadBadgeDisplay
  return unreadNotificationCount.value > maxBadge
    ? `${maxBadge}+`
    : String(unreadNotificationCount.value)
})
</script>

<template>
  <button
    type="button"
    class="bell-btn"
    :class="{ 'has-unread': unreadNotificationCount > 0, active, embedded }"
    :aria-label="t('notifications.bellAria', { count: unreadNotificationCount })"
    :aria-expanded="active"
    @click="emit('click')"
  >
    <BaseIcon name="bell" :size="16" class="bell-ico" />
    <span v-if="unreadNotificationCount > 0" class="bell-badge" aria-hidden="true">
      {{ badgeText }}
    </span>
  </button>
</template>

<style scoped>
.bell-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 2.2857rem;
  block-size: 2.2857rem;
  min-inline-size: 2.2857rem;
  min-block-size: 2.2857rem;
  padding: 0;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--card);
  color: var(--ink);
  transition: transform .16s var(--spring-bounce), background .18s var(--spring), color .18s;
}
.bell-btn.embedded {
  border-color: transparent;
  background: transparent;
  color: var(--ink);
}
.bell-btn.embedded:hover {
  background: var(--c-forest-a5-39);
}
.bell-btn::after {
  content: "";
  position: absolute;
  inset: -0.3571rem;
}
.bell-btn:active { transform: scale(.88); }
.bell-btn.active {
  background: var(--green-100);
  border-color: var(--c-emerald-a22-16);
  color: var(--green-700);
}

.bell-badge {
  position: absolute;
  inset-block-start: -0.1429rem;
  inset-inline-end: -0.2143rem;
  min-inline-size: 1.2143rem;
  block-size: 1.2143rem;
  padding-inline: 0.3214rem;
  border-radius: 71.3571rem;
  background: linear-gradient(145deg, var(--c-rose-3), var(--c-rose-4));
  color: var(--c-white);
  font-size: 0.6857rem;
  font-weight: 850;
  line-height: 1;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0.1429rem solid var(--c-white);
  box-shadow: 0 0.1429rem 0.4286rem var(--c-rose-a40-3);
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: no-preference) {
  .bell-btn.has-unread .bell-ico {
    transform-origin: 50% 15%;
    animation: bell-ring 4.5s ease-in-out infinite;
  }
  @keyframes bell-ring {
    0%, 84%, 100% { transform: rotate(0deg); }
    88% { transform: rotate(13deg); }
    92% { transform: rotate(-11deg); }
    96% { transform: rotate(6deg); }
  }
}
</style>
