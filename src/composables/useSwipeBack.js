import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Cử chỉ vuốt mép trái sang phải để quay lại trang trước chuẩn iOS
 * (hỗ trợ cả cảm ứng điện thoại lẫn kéo chuột mép trái khung màn hình trên PC/Laptop).
 */
export function useSwipeBack(containerRef, { canGoBack, onBack }) {
  const swipeProgress = ref(0)
  let startX = 0
  let startY = 0
  let active = false

  function getEdgeLeft() {
    const el = containerRef.value
    if (!el || typeof el.getBoundingClientRect !== 'function') return 0
    return el.getBoundingClientRect().left
  }

  function startGesture(clientX, clientY) {
    if (!canGoBack()) return
    const localX = clientX - getEdgeLeft()
    if (localX >= 0 && localX <= 36) {
      startX = clientX
      startY = clientY
      active = true
    }
  }

  function moveGesture(clientX, clientY) {
    if (!active) return
    const dx = clientX - startX
    const dy = Math.abs(clientY - startY)
    if (dy > 48 && dx < 32) {
      active = false
      swipeProgress.value = 0
      return
    }
    if (dx > 0) {
      swipeProgress.value = Math.min(1, dx / 110)
    }
  }

  function endGesture() {
    if (!active) return
    active = false
    if (swipeProgress.value >= 0.55) {
      onBack?.()
    }
    swipeProgress.value = 0
  }

  function onTouchStart(touchEvent) {
    if (touchEvent.touches.length !== 1) return
    startGesture(touchEvent.touches[0].clientX, touchEvent.touches[0].clientY)
  }

  function onTouchMove(touchEvent) {
    if (touchEvent.touches.length !== 1) return
    moveGesture(touchEvent.touches[0].clientX, touchEvent.touches[0].clientY)
  }

  function onMouseDown(mouseEvent) {
    if (mouseEvent.button !== 0) return
    startGesture(mouseEvent.clientX, mouseEvent.clientY)
  }

  function onMouseMove(mouseEvent) {
    if (!active) return
    moveGesture(mouseEvent.clientX, mouseEvent.clientY)
  }

  function onTouchCancel() {
    active = false
    swipeProgress.value = 0
  }

  let boundEl = null

  onMounted(() => {
    boundEl = containerRef.value || window
    boundEl.addEventListener('touchstart', onTouchStart, { passive: true })
    boundEl.addEventListener('touchmove', onTouchMove, { passive: true })
    boundEl.addEventListener('touchend', endGesture, { passive: true })
    boundEl.addEventListener('touchcancel', onTouchCancel, { passive: true })
    boundEl.addEventListener('mousedown', onMouseDown, { passive: true })
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseup', endGesture, { passive: true })
  })

  onBeforeUnmount(() => {
    if (boundEl) {
      boundEl.removeEventListener('touchstart', onTouchStart)
      boundEl.removeEventListener('touchmove', onTouchMove)
      boundEl.removeEventListener('touchend', endGesture)
      boundEl.removeEventListener('touchcancel', onTouchCancel)
      boundEl.removeEventListener('mousedown', onMouseDown)
      boundEl = null
    }
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', endGesture)
  })

  return { swipeProgress }
}
