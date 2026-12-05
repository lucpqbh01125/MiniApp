import { APP_CONFIG, NOTIFICATION_CATEGORIES } from '@/constants'
import {
  markAllNotificationsRead,
  markNotificationRead,
  notificationState,
  removeNotification,
  resetNotifications,
} from '@/stores'
import { request, wait } from './http.client'

export const notificationService = {
  list(category = NOTIFICATION_CATEGORIES.ALL) {
    if (category === NOTIFICATION_CATEGORIES.ALL) return notificationState.items
    return notificationState.items.filter((item) => item.category === category)
  },

  async syncLatest({ signal } = {}) {
    if (!APP_CONFIG.useMockApi) {
      const res = await request('/notifications/poll', { signal })
      if (!res.ok) throw new Error(res.error?.message || 'POLL_HTTP_ERROR')
      return res
    }
    await wait(APP_CONFIG.mockDelayMs.fast)
    if (signal?.aborted) {
      const err = new Error('Aborted')
      err.name = 'AbortError'
      throw err
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('NETWORK_OFFLINE')
    }
    return { ok: true, count: notificationState.items.length }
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
