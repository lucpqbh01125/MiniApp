import { computed, ref } from 'vue'
import {
  BROWSER_NOTIFICATION_PERMISSION,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_FILTERS,
} from '@/constants'
import { notificationService } from '@/services/notification.service'
import {
  notificationState,
  resetNotificationSimulator,
  toggleNotificationSimulator,
  unreadNotificationCount,
} from '@/stores'
import {
  isBrowserNotifActive,
  showBrowserNotification,
  soundEnabled,
  toggleBrowserNotifications,
  toggleSound,
} from '@/infra'
import { useI18n } from './useI18n'
import { useToast } from './useToast'

/**
 * Shared notification filter, read-state, sound, browser push, and simulator controls
 * reused by NotificationSheet and NotificationsListSection.
 */
export function useNotificationControls() {
  const { t } = useI18n()
  const { notify } = useToast()

  const category = ref(NOTIFICATION_CATEGORIES.ALL)

  const filters = computed(() =>
    NOTIFICATION_FILTERS.map((filterOption) => {
      const unreadCount = notificationService
        .list(filterOption.value)
        .filter((notificationItem) => notificationItem.unread).length
      return {
        value: filterOption.value,
        label: t(filterOption.labelKey),
        badge: unreadCount,
      }
    }),
  )

  const items = computed(() => notificationService.list(category.value))

  function onMarkAll() {
    notificationService.markAllRead()
    notify(t('notifications.markAllToast'))
  }

  function onToggleSound() {
    const isSoundOn = toggleSound()
    notify(isSoundOn ? t('notifications.soundOnToast') : t('notifications.soundOffToast'))
  }

  async function onToggleBrowserNotif() {
    const toggleResult = await toggleBrowserNotifications()
    if (toggleResult.ok && toggleResult.enabled) {
      notify(t('notifications.browserNotifOnToast'))
      showBrowserNotification({
        title: t('notifications.title'),
        body: t('notifications.browserNotifOnToast'),
        tag: 'browser-notif-enabled',
      })
    } else if (toggleResult.ok && !toggleResult.enabled) {
      notify(t('notifications.browserNotifOffToast'))
    } else if (toggleResult.reason === BROWSER_NOTIFICATION_PERMISSION.DENIED) {
      notify(t('notifications.browserNotifDeniedToast'), 'error')
    } else if (toggleResult.reason === BROWSER_NOTIFICATION_PERMISSION.UNSUPPORTED) {
      notify(t('notifications.browserNotifUnsupportedToast'), 'error')
    }
  }

  function onToggleSim() {
    const isSimulatorOn = toggleNotificationSimulator()
    notify(isSimulatorOn ? t('notifications.simOnToast') : t('notifications.simOffToast'))
  }

  function onResetSim() {
    resetNotificationSimulator()
    notify(t('notifications.simResetToast'))
  }

  function onDismiss(notificationId) {
    notificationService.remove(notificationId)
  }

  return {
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
  }
}
