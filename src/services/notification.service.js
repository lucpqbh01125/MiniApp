import { NOTIFICATION_CATEGORIES } from '@/constants'
import { createNotificationRepository } from '@/repositories'
import {
  markAllNotificationsRead,
  markNotificationRead,
  notificationState,
  removeNotification,
  resetNotifications,
} from '@/stores'

/**
 * Factory tạo NotificationService với Dependency Injection (DIP).
 */
export function createNotificationService(repository = createNotificationRepository()) {
  return {
    list(category = NOTIFICATION_CATEGORIES.ALL) {
      if (category === NOTIFICATION_CATEGORIES.ALL) return notificationState.items
      return notificationState.items.filter((item) => item.category === category)
    },

    syncLatest({ signal } = {}) {
      return repository.syncLatest({ signal })
    },

    markRead(id) {
      markNotificationRead(id)
    },

    markAllRead() {
      markAllNotificationsRead()
    },

    remove(id) {
      removeNotification(id)
    },

    reset() {
      resetNotifications()
    },
  }
}

export const notificationService = createNotificationService()
