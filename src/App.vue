<script setup>
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseIcon, BaseSkeleton, BaseToast } from '@/components/base'
import ChatbotWidget from '@/components/domain/ChatbotWidget.vue'
import AppBottomNav from '@/components/layout/AppBottomNav.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import {
  useChatbotProactive,
  useDesktopTouchParity,
  useI18n,
  useNavigation,
  useNewsAutoPublisher,
  useNotificationSimulator,
  usePullToRefresh,
  useSmartPolling,
  useSwipeBack,
  useToast,
} from '@/composables'
import { APP_CONFIG, APP_LIMITS, ROUTE_PATHS, UI_TIMING } from '@/constants'
import { wait } from '@/services/http.client'
import { notificationService } from '@/services/notification.service'
import { chatbotState, notificationState, unreadNotificationCount } from '@/stores'

const NotificationSheet = defineAsyncComponent(() => import('@/components/domain/NotificationSheet.vue'))
const AppDrawer = defineAsyncComponent(() => import('@/components/layout/AppDrawer.vue'))

const route = useRoute()
const router = useRouter()
const { goBack } = useNavigation()
const { toast, notify } = useToast()
const { locale, t } = useI18n()

const drawerOpen = ref(false)
const drawerMounted = ref(false)
const notifOpen = ref(false)
const notifMounted = ref(false)
const screenEl = ref(null)
const scrolled = ref(false)
const transitionName = ref('page-fade')

watch(drawerOpen, (val) => {
  if (val) drawerMounted.value = true
})

watch(notifOpen, (val) => {
  if (val) notifMounted.value = true
})

const removeBeforeEach = router.beforeEach((to, from) => {
  if (to.meta.back && !from.meta.back) transitionName.value = 'ios-push'
  else if (!to.meta.back && from.meta.back) transitionName.value = 'ios-pop'
  else transitionName.value = 'page-fade'
})

const notifSim = useNotificationSimulator()
useChatbotProactive()
useNewsAutoPublisher()
useDesktopTouchParity()

watch(notifOpen, (val) => {
  notificationState.sheetOpen = val
}, { immediate: true })

watch(
  () => route.path,
  (path) => {
    notificationState.onPage = path === ROUTE_PATHS.NOTIFICATIONS
  },
  { immediate: true },
)

const { pullDistance, refreshing } = usePullToRefresh(screenEl, async () => {
  await wait(UI_TIMING.pullToRefreshDelayMs)
  notify(t('common.refreshedToast'))
})

const notifPolling = useSmartPolling(
  ({ signal }) => notificationService.syncLatest({ signal }),
  {
    onStatusChange(event) {
      if (event === 'offline') notify(t('notifications.offlineToast'), 'error')
      else if (event === 'recovered') notify(t('notifications.recoveredToast'))
    },
  },
)

watch(
  () => [
    notifPolling.isOnline.value,
    notifPolling.phase.value,
    notifPolling.nextRetryInSec.value,
    notifPolling.inFlight.value,
    notifPolling.lastSuccessAt.value,
  ],
  ([online, phase, retrySec, inFlight, lastSuccess]) => {
    Object.assign(notificationState.sync, {
      isOnline: online,
      phase,
      nextRetryInSec: retrySec,
      inFlight,
      lastSuccessAt: lastSuccess,
    })
  },
  { immediate: true },
)

const { swipeProgress } = useSwipeBack(screenEl, {
  canGoBack: () => Boolean(route.meta.back),
  onBack: () => goBack(),
})

function onScroll() {
  const screenElement = screenEl.value
  const scrollTop =
    screenElement && screenElement.scrollHeight > screenElement.clientHeight
      ? screenElement.scrollTop
      : window.scrollY
  scrolled.value = scrollTop > UI_TIMING.scrollHeaderThresholdPx
}

onMounted(() => {
  screenEl.value?.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  removeBeforeEach()
  screenEl.value?.removeEventListener('scroll', onScroll)
  window.removeEventListener('scroll', onScroll)
})

watch(
  () => route.path,
  () => {
    drawerOpen.value = false
    scrolled.value = false
    screenEl.value?.scrollTo({ top: 0, behavior: 'instant' })
  },
  { immediate: true },
)

watch(
  () => [route.query.notif, route.query.chat],
  ([notifQuery, chatQuery]) => {
    if (notifQuery === '1') notifOpen.value = true
    if (chatQuery === '1') chatbotState.open = true
  },
  { immediate: true },
)

watch(
  [() => route.meta.titleKey, locale, unreadNotificationCount, () => chatbotState.unreadCount],
  ([titleKey, , notifUnread, chatUnread]) => {
    const pageTitle = titleKey ? t(titleKey) : APP_CONFIG.brandName
    const totalUnread = Math.max(0, (Number(notifUnread) || 0) + (Number(chatUnread) || 0))
    const maxBadge = APP_LIMITS.maxUnreadBadgeDisplay
    const prefix = totalUnread > 0 ? `(${totalUnread > maxBadge ? `${maxBadge}+` : totalUnread}) ` : ''
    document.title = `${prefix}${pageTitle} · ${APP_CONFIG.brandName}`
  },
  { immediate: true },
)
</script>

<template>
  <div class="iphone-stage">
    <div class="mobile-shell">
      <span class="iphone-side-btn vol-up" aria-hidden="true"></span>
      <span class="iphone-side-btn vol-down" aria-hidden="true"></span>
      <span class="iphone-side-btn power" aria-hidden="true"></span>

      <div ref="screenEl" class="iphone-screen">
        <a class="skip-link" href="#main">{{ t('common.skipToMain') }}</a>

        <div class="ios-statusbar" aria-hidden="true">
          <span>9:41</span>
          <span class="ios-island" :class="{ live: Boolean(toast.text), error: toast.kind === 'error' }">
            <template v-if="toast.text">
              <BaseIcon :name="toast.kind === 'error' ? 'alert' : 'check'" :size="13" />
              <span class="ios-island-text">{{ toast.text }}</span>
            </template>
          </span>
          <span class="ios-indicators">
            <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
              <rect x="0" y="7" width="2.5" height="4" rx="0.8" />
              <rect x="4" y="5" width="2.5" height="6" rx="0.8" />
              <rect x="8" y="2.5" width="2.5" height="8.5" rx="0.8" />
              <rect x="12" y="0" width="2.5" height="11" rx="0.8" />
            </svg>
            <svg width="22" height="11" viewBox="0 0 22 11" fill="none">
              <rect x="0.7" y="0.7" width="18" height="9.6" rx="2.6" stroke="currentColor" stroke-width="1.2" opacity=".45" />
              <rect x="2.3" y="2.3" width="14.2" height="6.4" rx="1.4" fill="currentColor" />
              <rect x="19.6" y="3.6" width="1.6" height="3.8" rx="0.8" fill="currentColor" opacity=".5" />
            </svg>
          </span>
        </div>

        <AppHeader
          :drawer-open="drawerOpen"
          :notif-open="notifOpen"
          :scrolled="scrolled"
          @open-drawer="drawerOpen = true"
          @open-notifications="notifOpen = true"
        />

        <div
          v-if="pullDistance > 0 || refreshing"
          class="ptr-indicator"
          :style="{ blockSize: `${(pullDistance / 14).toFixed(4)}rem` }"
          role="status"
          aria-live="polite"
        >
          <BaseIcon name="refresh" :size="16" :class="{ 'ptr-spin': refreshing }" />
          <span>{{ refreshing ? t('common.refreshing') : t('common.pullRefresh') }}</span>
        </div>

        <main id="main" tabindex="-1">
          <div v-if="refreshing" class="page stack">
            <BaseSkeleton height="13.5714rem" radius="1.7143rem" />
            <BaseSkeleton height="6rem" radius="1.4286rem" />
            <div class="sk-grid">
              <BaseSkeleton height="11.4286rem" radius="1.4286rem" />
              <BaseSkeleton height="11.4286rem" radius="1.4286rem" />
            </div>
          </div>

          <RouterView v-else v-slot="{ Component }">
            <Transition :name="transitionName" mode="out-in">
              <component :is="Component" :key="route.path" />
            </Transition>
          </RouterView>
        </main>

        <AppBottomNav />
      </div>

      <ChatbotWidget />
      <NotificationSheet v-if="notifMounted" :open="notifOpen" @close="notifOpen = false" @retry="notifPolling.retryNow()" />
      <AppDrawer v-if="drawerMounted" :open="drawerOpen" @close="drawerOpen = false" />
    </div>

    <div
      v-if="swipeProgress > 0.08"
      class="swipe-edge-pill"
      :style="{ opacity: swipeProgress, transform: `translateX(${((swipeProgress * 18) / 14).toFixed(4)}rem)` }"
      aria-hidden="true"
    >
      <BaseIcon name="back" :size="18" />
    </div>

    <BaseToast :text="toast.text" :kind="toast.kind" :toast-key="toast.id" />
  </div>
</template>

<style scoped>
.sk-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.7143rem;
}
</style>
