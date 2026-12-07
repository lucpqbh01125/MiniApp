<script setup>
import { useRouter } from 'vue-router'
import { BaseButton, BaseCard, BaseChipGroup, BaseEmptyState, BaseIcon } from '@/components/base'
import { NotificationItem, NotificationPrefsBar } from '@/components/domain'
import { useI18n, useNotificationControls } from '@/composables'
import { notificationService } from '@/services/notification.service'

const router = useRouter()
const { t } = useI18n()
const {
  category,
  filters,
  items,
  notificationState,
  unreadNotificationCount,
  soundEnabled,
  isBrowserNotifActive,
  onMarkAll,
  onToggleSound,
  onToggleBrowserNotif,
  onToggleSim,
  onResetSim,
  onDismiss,
} = useNotificationControls()

function onSelect(item) {
  notificationService.markRead(item.id)
  if (item.to) router.push(item.to)
}
</script>

<template>
  <section class="stack">
    <BaseCard padded class="n-summary stagger-in" style="--i: 0">
      <div class="n-sum-top">
        <span class="lg-ico lg-emerald"><BaseIcon name="bell" :size="20" /></span>
        <div class="grow">
          <strong>{{ t('notifications.title') }}</strong>
          <small class="muted">
            {{
              unreadNotificationCount > 0
                ? t('notifications.unreadCount', { count: unreadNotificationCount })
                : t('notifications.allRead')
            }}
          </small>
        </div>
        <BaseButton
          v-if="unreadNotificationCount > 0"
          variant="secondary"
          size="sm"
          icon="checkDouble"
          :icon-size="14"
          @click="onMarkAll"
        >
          {{ t('notifications.markAllBtn') }}
        </BaseButton>
      </div>

      <NotificationPrefsBar
        bordered
        :sound-enabled="soundEnabled"
        :browser-notif-active="isBrowserNotifActive"
        :sim-enabled="notificationState.sim.enabled"
        @toggle-sound="onToggleSound"
        @toggle-browser-notif="onToggleBrowserNotif"
        @toggle-sim="onToggleSim"
        @reset-sim="onResetSim"
      />
    </BaseCard>

    <BaseChipGroup v-model="category" :items="filters" :label="t('notifications.title')" />

    <TransitionGroup v-if="items.length" name="list-stagger" tag="div" class="stack">
      <NotificationItem
        v-for="(item, idx) in items"
        :key="item.id"
        :item="item"
        class="stagger-in"
        :style="{ '--i': Math.min(idx, 8) }"
        @select="onSelect"
        @dismiss="onDismiss"
      />
    </TransitionGroup>

    <BaseCard v-else padded>
      <BaseEmptyState icon="bell" :message="t('notifications.empty')" />
    </BaseCard>
  </section>
</template>

<style scoped>
.n-summary {
  display: grid;
  gap: 0.7143rem;
  border-radius: 1.5714rem;
}
.n-sum-top {
  display: flex;
  align-items: center;
  gap: 0.8571rem;
}
.n-summary .grow { flex: 1; min-inline-size: 0; }
.n-summary strong { display: block; font-size: 1.12rem; font-weight: 780; }
.n-summary small { display: block; font-size: 0.8686rem; }
</style>
