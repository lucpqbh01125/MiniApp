import { APP_CONFIG } from '@/constants'
import { notificationState } from '@/stores'
import { request } from '@/services/http.client'
import { resolveAdapter, withMockDelay } from './dataSource.factory'

export function createMockNotificationRepository() {
  return {
    async syncLatest({ signal } = {}) {
      return withMockDelay(APP_CONFIG.mockDelayMs.fast, () => {
        if (signal?.aborted) {
          const err = new Error('Aborted')
          err.name = 'AbortError'
          throw err
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          throw new Error('NETWORK_OFFLINE')
        }
        return { ok: true, count: notificationState.items.length }
      })
    },
  }
}

export function createHttpNotificationRepository(httpClient = request) {
  return {
    async syncLatest({ signal } = {}) {
      const res = await httpClient('/notifications/poll', { signal })
      if (!res.ok) throw new Error(res.error?.message || 'POLL_HTTP_ERROR')
      return res
    },
  }
}

export function createNotificationRepository(useMock = APP_CONFIG.useMockApi) {
  return resolveAdapter(
    {
      mock: createMockNotificationRepository(),
      http: createHttpNotificationRepository(),
    },
    useMock,
  )
}
