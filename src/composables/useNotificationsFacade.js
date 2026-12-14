import { computed } from 'vue'
import { NOTIFICATION_CATEGORIES } from '@/constants'
import { notificationService } from '@/services'
import { notificationState, unreadNotificationCount } from '@/stores'

/**
 * Facade tách UI khỏi global `notificationState` (ISP + DIP).
 */
export function useNotificationsFacade() {
  const items = computed(() => notificationState.items)
  const syncStatus = computed(() => notificationState.sync)
  const simulator = computed(() => notificationState.sim)

  return {
    items,
    unreadCount: unreadNotificationCount,
    syncStatus,
    simulator,
    listByCategory: (category = NOTIFICATION_CATEGORIES.ALL) => notificationService.list(category),
    markRead: (id) => notificationService.markRead(id),
    markAllRead: () => notificationService.markAllRead(),
    remove: (id) => notificationService.remove(id),
    reset: () => notificationService.reset(),
  }
}
