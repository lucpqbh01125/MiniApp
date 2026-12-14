import { onBeforeUnmount, onMounted, ref } from 'vue'
import { UI_TIMING } from '@/constants'

/**
 * Cử chỉ kéo để làm mới (iOS Pull-to-Refresh) hoạt động cả cảm ứng và kéo chuột trên desktop.
 */
export function usePullToRefresh(
  containerRef,
  onRefresh,
  { threshold = UI_TIMING.pullToRefreshThresholdPx } = {},
) {
  const pullDistance = ref(0)
  const refreshing = ref(false)
  let startX = 0
  let startY = 0
  let tracking = false
  let mouseTracking = false

  function getScrollTop() {
    const containerElement = containerRef.value
    if (!containerElement) return window.scrollY
    return containerElement.scrollHeight > containerElement.clientHeight
      ? containerElement.scrollTop
      : window.scrollY
  }

  function isIgnoredTarget(target) {
    if (!(target instanceof Element)) return false
    return Boolean(
      target.closest('input, textarea, select, [contenteditable="true"], .chat-fab, .zoom-stage, .chips, .cards-scroll, .qp-bar'),
    )
  }

  function beginTrack(x, y, isMouse) {
    if (refreshing.value || getScrollTop() > 2) return
    startX = x
    startY = y
    tracking = true
    mouseTracking = isMouse
  }

  function moveTrack(clientX, clientY) {
    if (!tracking || refreshing.value) return
    const deltaX = Math.abs(clientX - startX)
    const deltaY = clientY - startY
    if (deltaY <= 0) {
      pullDistance.value = 0
      return
    }
    if (mouseTracking && deltaY < 14) return
    if (deltaX > deltaY * 0.85 && pullDistance.value === 0) {
      tracking = false
      mouseTracking = false
      return
    }
    // Rubber-band damping chuẩn iOS
    pullDistance.value = Math.min(92, Math.round(deltaY * 0.45))
  }

  async function endTrack() {
    if (!tracking) return
    tracking = false
    mouseTracking = false
    if (pullDistance.value >= threshold && !refreshing.value) {
      refreshing.value = true
      pullDistance.value = 52
      try {
        await onRefresh?.()
      } finally {
        refreshing.value = false
        pullDistance.value = 0
      }
    } else {
      pullDistance.value = 0
    }
  }

  function onTouchStart(touchEvent) {
    if (touchEvent.touches.length !== 1) return
    beginTrack(touchEvent.touches[0].clientX, touchEvent.touches[0].clientY, false)
  }

  function onTouchMove(touchEvent) {
    if (touchEvent.touches.length !== 1) return
    moveTrack(touchEvent.touches[0].clientX, touchEvent.touches[0].clientY)
  }

  function onMouseDown(mouseEvent) {
    if (mouseEvent.button !== 0 || isIgnoredTarget(mouseEvent.target)) return
    beginTrack(mouseEvent.clientX, mouseEvent.clientY, true)
  }

  function onMouseMove(mouseEvent) {
    if (!mouseTracking) return
    moveTrack(mouseEvent.clientX, mouseEvent.clientY)
  }

  function onTouchCancel() {
    tracking = false
    mouseTracking = false
    pullDistance.value = 0
  }

  let boundTarget = null

  onMounted(() => {
    boundTarget = containerRef.value || window
    boundTarget.addEventListener('touchstart', onTouchStart, { passive: true })
    boundTarget.addEventListener('touchmove', onTouchMove, { passive: true })
    boundTarget.addEventListener('touchend', endTrack, { passive: true })
    boundTarget.addEventListener('touchcancel', onTouchCancel, { passive: true })
    boundTarget.addEventListener('mousedown', onMouseDown, { passive: true })
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseup', endTrack, { passive: true })
  })

  onBeforeUnmount(() => {
    if (boundTarget) {
      boundTarget.removeEventListener('touchstart', onTouchStart)
      boundTarget.removeEventListener('touchmove', onTouchMove)
      boundTarget.removeEventListener('touchend', endTrack)
      boundTarget.removeEventListener('touchcancel', onTouchCancel)
      boundTarget.removeEventListener('mousedown', onMouseDown)
      boundTarget = null
    }
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', endTrack)
  })

  return {
    pullDistance,
    refreshing,
  }
}
