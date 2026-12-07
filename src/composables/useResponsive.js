import { computed, onBeforeUnmount, onMounted, reactive } from 'vue'
import { resolveViewportProfile } from '@/utils/responsive.util'

function readPositiveDimension(primary, fallback, defaultValue) {
  if (Number.isFinite(primary) && primary > 0) return primary
  if (Number.isFinite(fallback) && fallback > 0) return fallback
  return defaultValue
}

function readViewportSize() {
  if (typeof window === 'undefined') {
    return { width: 393, height: 852 }
  }
  const width = readPositiveDimension(window.visualViewport?.width, window.innerWidth, 393)
  const height = readPositiveDimension(window.visualViewport?.height, window.innerHeight, 852)
  return { width, height }
}

const viewportState = reactive(resolveViewportProfile(393, 852))

let activeSubscribers = 0
let rafHandle = null

function applyRootAttributes(profile) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.bp = profile.tier
  root.dataset.vh = profile.heightTier
  root.dataset.shell = profile.isDesktopShell ? 'desktop' : profile.isLandscapeMobile ? 'landscape' : 'mobile'
}

function syncViewportNow() {
  const { width, height } = readViewportSize()
  const nextProfile = resolveViewportProfile(width, height)
  Object.assign(viewportState, nextProfile)
  applyRootAttributes(nextProfile)
}

function scheduleViewportSync() {
  if (typeof window === 'undefined') return
  if (rafHandle !== null) return
  rafHandle = window.requestAnimationFrame(() => {
    rafHandle = null
    syncViewportNow()
  })
}

function bindGlobalListeners() {
  if (typeof window === 'undefined') return
  syncViewportNow()
  window.addEventListener('resize', scheduleViewportSync, { passive: true })
  window.addEventListener('orientationchange', scheduleViewportSync, { passive: true })
  window.visualViewport?.addEventListener('resize', scheduleViewportSync, { passive: true })
}

function unbindGlobalListeners() {
  if (typeof window === 'undefined') return
  if (rafHandle !== null) {
    window.cancelAnimationFrame(rafHandle)
    rafHandle = null
  }
  window.removeEventListener('resize', scheduleViewportSync)
  window.removeEventListener('orientationchange', scheduleViewportSync)
  window.visualViewport?.removeEventListener('resize', scheduleViewportSync)
}

/**
 * Base Responsive Composable: theo dõi CSS Viewport (width, height, orientation, tier, heightTier),
 * tự đồng bộ thuộc tính `data-bp`, `data-vh`, `data-shell` trên `<html>` và chia sẻ 1 listener toàn app.
 */
export function useResponsive() {
  onMounted(() => {
    if (activeSubscribers === 0) bindGlobalListeners()
    activeSubscribers += 1
  })

  onBeforeUnmount(() => {
    activeSubscribers = Math.max(0, activeSubscribers - 1)
    if (activeSubscribers === 0) unbindGlobalListeners()
  })

  return {
    viewport: viewportState,
    width: computed(() => viewportState.width),
    height: computed(() => viewportState.height),
    tier: computed(() => viewportState.tier),
    heightTier: computed(() => viewportState.heightTier),
    orientation: computed(() => viewportState.orientation),
    isDesktopShell: computed(() => viewportState.isDesktopShell),
    isCompactWidth: computed(() => viewportState.isCompactWidth),
    isLargePhone: computed(() => viewportState.isLargePhone),
    isShortHeight: computed(() => viewportState.isShortHeight),
    isLandscapeMobile: computed(() => viewportState.isLandscapeMobile),
    matchedGroup: computed(() => viewportState.matchedGroup),
  }
}
