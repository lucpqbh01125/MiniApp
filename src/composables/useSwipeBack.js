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

  function onTouchStart(e) {
    if (e.touches.length !== 1) return
    startGesture(e.touches[0].clientX, e.touches[0].clientY)
  }

  function onTouchMove(e) {
    if (e.touches.length !== 1) return
    moveGesture(e.touches[0].clientX, e.touches[0].clientY)
  }

  function onMouseDown(e) {
    if (e.button !== 0) return
    startGesture(e.clientX, e.clientY)
  }

  function onMouseMove(e) {
    if (!active) return
    moveGesture(e.clientX, e.clientY)
  }

  onMounted(() => {
    const el = containerRef.value || window
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    el.addEventListener('touchend', endGesture, { passive: true })
    el.addEventListener('mousedown', onMouseDown, { passive: true })
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseup', endGesture, { passive: true })
  })

  onBeforeUnmount(() => {
    const el = containerRef.value || window
    el.removeEventListener('touchstart', onTouchStart)
    el.removeEventListener('touchmove', onTouchMove)
    el.removeEventListener('touchend', endGesture)
    el.removeEventListener('mousedown', onMouseDown)
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', endGesture)
  })

  return { swipeProgress }
}
