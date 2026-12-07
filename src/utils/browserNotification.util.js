import { computed, ref, watch } from 'vue'
import { APP_CONFIG, IMAGE_ASSETS, LOCALES, STORAGE_KEYS } from '@/constants'
import { resolvePublicImage } from './asset.util'
import { safeStorageGet, safeStorageSet } from './storage.util'

export const isBrowserNotificationSupported =
  typeof window !== 'undefined' && typeof window.Notification === 'function'

function readCurrentPermission() {
  if (!isBrowserNotificationSupported) return 'unsupported'
  return window.Notification.permission || 'default'
}

export const browserNotifPermission = ref(readCurrentPermission())

const savedPref = safeStorageGet(STORAGE_KEYS.browserNotifEnabled)
export const browserNotifEnabled = ref(
  savedPref === null ? browserNotifPermission.value === 'granted' : Boolean(savedPref),
)

export const isBrowserNotifActive = computed(
  () =>
    isBrowserNotificationSupported &&
    browserNotifPermission.value === 'granted' &&
    browserNotifEnabled.value,
)

watch(browserNotifEnabled, (val) => {
  safeStorageSet(STORAGE_KEYS.browserNotifEnabled, Boolean(val))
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
    browserNotifPermission.value = 'unsupported'
    return { ok: false, enabled: false, reason: 'unsupported' }
  }

  browserNotifPermission.value = readCurrentPermission()

  if (browserNotifPermission.value === 'denied') {
    browserNotifEnabled.value = false
    return { ok: false, enabled: false, reason: 'denied' }
  }

  if (browserNotifPermission.value === 'granted') {
    browserNotifEnabled.value = !browserNotifEnabled.value
    return { ok: true, enabled: browserNotifEnabled.value, reason: 'toggled' }
  }

  try {
    const permission = await window.Notification.requestPermission()
    browserNotifPermission.value = permission
    if (permission === 'granted') {
      browserNotifEnabled.value = true
      return { ok: true, enabled: true, reason: 'granted' }
    }
    browserNotifEnabled.value = false
    return { ok: false, enabled: false, reason: permission === 'denied' ? 'denied' : 'dismissed' }
  } catch {
    return { ok: false, enabled: false, reason: 'error' }
  }
}

export function showBrowserNotification({ title, body, tag, to, icon } = {}) {
  if (!isBrowserNotificationSupported) return false
  browserNotifPermission.value = readCurrentPermission()
  if (browserNotifPermission.value !== 'granted' || !browserNotifEnabled.value) return false

  const resolvedTitle = resolveLocalizedText(title) || APP_CONFIG.brandName
  const resolvedBody = resolveLocalizedText(body)

  try {
    const notif = new window.Notification(resolvedTitle, {
      body: resolvedBody,
      icon: icon || resolvePublicImage(IMAGE_ASSETS.LOGO_HAI),
      badge: icon || resolvePublicImage(IMAGE_ASSETS.LOGO_HAI),
      tag: tag || undefined,
      silent: false,
    })

    notif.onclick = () => {
      window.focus()
      if (to && typeof to === 'string') {
        const cleanPath = to.startsWith('/') ? to : `/${to}`
        window.location.hash = `#${cleanPath}`
      }
      notif.close()
    }
    return true
  } catch {
    return false
  }
}
