import { computed, ref, watch } from 'vue'
import {
  APP_CONFIG,
  BROWSER_NOTIFICATION_PERMISSION,
  IMAGE_ASSETS,
  LOCALES,
  STORAGE_KEYS,
} from '@/constants'
import { resolvePublicImage } from '@/utils/asset.util'
import { safeStorageGet, safeStorageSet } from '@/utils/storage.util'

/**
 * Tầng hạ tầng Web Notifications API: quản lý quyền trình duyệt và gửi thông báo desktop/mobile.
 */
export const isBrowserNotificationSupported =
  typeof window !== 'undefined' && typeof window.Notification === 'function'

function readCurrentPermission() {
  if (!isBrowserNotificationSupported) return BROWSER_NOTIFICATION_PERMISSION.UNSUPPORTED
  return window.Notification.permission || BROWSER_NOTIFICATION_PERMISSION.DEFAULT
}

export const browserNotifPermission = ref(readCurrentPermission())

const savedPref = safeStorageGet(STORAGE_KEYS.browserNotifEnabled)
export const browserNotifEnabled = ref(
  savedPref === null ? browserNotifPermission.value === BROWSER_NOTIFICATION_PERMISSION.GRANTED : Boolean(savedPref),
)

export const isBrowserNotifActive = computed(
  () =>
    isBrowserNotificationSupported &&
    browserNotifPermission.value === BROWSER_NOTIFICATION_PERMISSION.GRANTED &&
    browserNotifEnabled.value,
)

watch(browserNotifEnabled, (enabled) => {
  safeStorageSet(STORAGE_KEYS.browserNotifEnabled, Boolean(enabled))
})

function resolveLocalizedText(value) {
  if (!value) return ''
  if (typeof value === 'string') return value
  const lang =
    (typeof document !== 'undefined' && document.documentElement.lang) ||
    safeStorageGet(STORAGE_KEYS.locale, APP_CONFIG.defaultLocale) ||
    LOCALES.VI
  return value[lang] ?? value[LOCALES.VI] ?? ''
}

export async function toggleBrowserNotifications() {
  if (!isBrowserNotificationSupported) {
    browserNotifPermission.value = BROWSER_NOTIFICATION_PERMISSION.UNSUPPORTED
    return { ok: false, enabled: false, reason: BROWSER_NOTIFICATION_PERMISSION.UNSUPPORTED }
  }

  browserNotifPermission.value = readCurrentPermission()

  if (browserNotifPermission.value === BROWSER_NOTIFICATION_PERMISSION.DENIED) {
    browserNotifEnabled.value = false
    return { ok: false, enabled: false, reason: BROWSER_NOTIFICATION_PERMISSION.DENIED }
  }

  if (browserNotifPermission.value === BROWSER_NOTIFICATION_PERMISSION.GRANTED) {
    browserNotifEnabled.value = !browserNotifEnabled.value
    return { ok: true, enabled: browserNotifEnabled.value, reason: BROWSER_NOTIFICATION_PERMISSION.TOGGLED }
  }

  try {
    const permission = await window.Notification.requestPermission()
    browserNotifPermission.value = permission
    if (permission === BROWSER_NOTIFICATION_PERMISSION.GRANTED) {
      browserNotifEnabled.value = true
      return { ok: true, enabled: true, reason: BROWSER_NOTIFICATION_PERMISSION.GRANTED }
    }
    browserNotifEnabled.value = false
    return {
      ok: false,
      enabled: false,
      reason:
        permission === BROWSER_NOTIFICATION_PERMISSION.DENIED
          ? BROWSER_NOTIFICATION_PERMISSION.DENIED
          : BROWSER_NOTIFICATION_PERMISSION.DISMISSED,
    }
  } catch {
    return { ok: false, enabled: false, reason: BROWSER_NOTIFICATION_PERMISSION.ERROR }
  }
}

export function showBrowserNotification({ title, body, tag, to, icon } = {}) {
  if (!isBrowserNotificationSupported) return false
  browserNotifPermission.value = readCurrentPermission()
  if (browserNotifPermission.value !== BROWSER_NOTIFICATION_PERMISSION.GRANTED || !browserNotifEnabled.value) {
    return false
  }

  const resolvedTitle = resolveLocalizedText(title) || APP_CONFIG.brandName
  const resolvedBody = resolveLocalizedText(body)

  try {
    const notification = new window.Notification(resolvedTitle, {
      body: resolvedBody,
      icon: icon || resolvePublicImage(IMAGE_ASSETS.LOGO_HAI),
      badge: icon || resolvePublicImage(IMAGE_ASSETS.LOGO_HAI),
      tag: tag || undefined,
      silent: false,
    })

    notification.onclick = () => {
      window.focus()
      if (to && typeof to === 'string') {
        const cleanPath = to.startsWith('/') ? to : `/${to}`
        window.location.hash = `#${cleanPath}`
      }
      notification.close()
    }
    return true
  } catch {
    return false
  }
}
