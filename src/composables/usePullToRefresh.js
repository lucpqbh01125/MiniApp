import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Cử chỉ kéo để làm mới (iOS Pull-to-Refresh) hoạt động cả cảm ứng và kéo chuột trên desktop.
 */
export function usePullToRefresh(containerRef, onRefresh, { threshold = 64 } = {}) {
  const pullDistance = ref(0)
  const refreshing = ref(false)
  let startX = 0
  let startY = 0
  let tracking = false
  let mouseTracking = false

  function getScrollTop() {
    const el = containerRef.value
    if (!el) return window.scrollY
    return el.scrollHeight > el.clientHeight ? el.scrollTop : window.scrollY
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

  function moveTrack(x, y) {
    if (!tracking || refreshing.value) return
    const dx = Math.abs(x - startX)
    const dy = y - startY
    if (dy <= 0) {
      pullDistance.value = 0
      return
    }
    if (mouseTracking && dy < 14) return
    if (dx > dy * 0.85 && pullDistance.value === 0) {
      tracking = false
      mouseTracking = false
      return
    }
    // Rubber-band damping chuẩn iOS
    pullDistance.value = Math.min(92, Math.round(dy * 0.45))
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

  function onTouchStart(e) {
    if (e.touches.length !== 1) return
    beginTrack(e.touches[0].clientX, e.touches[0].clientY, false)
  }

  function onTouchMove(e) {
    if (e.touches.length !== 1) return
    moveTrack(e.touches[0].clientX, e.touches[0].clientY)
  }

  function onMouseDown(e) {
    if (e.button !== 0 || isIgnoredTarget(e.target)) return
    beginTrack(e.clientX, e.clientY, true)
  }

  function onMouseMove(e) {
    if (!mouseTracking) return
    moveTrack(e.clientX, e.clientY)
  }

  onMounted(() => {
    const target = containerRef.value || window
    target.addEventListener('touchstart', onTouchStart, { passive: true })
    target.addEventListener('touchmove', onTouchMove, { passive: true })
    target.addEventListener('touchend', endTrack, { passive: true })
    target.addEventListener('mousedown', onMouseDown, { passive: true })
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseup', endTrack, { passive: true })
  })

  onBeforeUnmount(() => {
    const target = containerRef.value || window
    target.removeEventListener('touchstart', onTouchStart)
    target.removeEventListener('touchmove', onTouchMove)
    target.removeEventListener('touchend', endTrack)
    target.removeEventListener('mousedown', onMouseDown)
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', endTrack)
  })

  return {
    pullDistance,
    refreshing,
  }
}
