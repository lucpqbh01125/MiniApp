import { computed, ref } from 'vue'
import { APP_LIMITS } from '@/constants'
import { pxToRem } from '@/utils'

function touchDist(firstTouch, secondTouch) {
  return Math.hypot(firstTouch.clientX - secondTouch.clientX, firstTouch.clientY - secondTouch.clientY)
}

/**
 * Composable quản lý thao tác phóng to / kéo / chụm 2 ngón / vuốt chuyển ảnh (SRP).
 */
export function useImageZoomGesture({ getItemCount, onStep }) {
  const scale = ref(1)
  const pan = ref({ x: 0, y: 0 })
  const dragging = ref(false)

  let dragOrigin = null
  let swipeStartX = null
  let swipeStartY = null
  let touchPinchDist = 0
  let touchPinchScale = 1
  let lastTapAt = 0

  const imgTransform = computed(() => ({
    transform: `translate3d(${pxToRem(pan.value.x)}, ${pxToRem(pan.value.y)}, 0) scale(${scale.value})`,
  }))

  function clampPan(nextX, nextY, zoomScale = scale.value) {
    const maxOffset = Math.max(0, (zoomScale - APP_LIMITS.imageZoomMinScale) * 190)
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, nextX)),
      y: Math.max(-maxOffset, Math.min(maxOffset, nextY)),
    }
  }

  function setZoom(nextScale) {
    const clamped = Math.max(
      APP_LIMITS.imageZoomMinScale,
      Math.min(APP_LIMITS.imageZoomMaxScale, Number(nextScale.toFixed(2))),
    )
    scale.value = clamped
    pan.value =
      clamped <= APP_LIMITS.imageZoomMinScale
        ? { x: 0, y: 0 }
        : clampPan(pan.value.x, pan.value.y, clamped)
  }

  function resetView() {
    scale.value = 1
    pan.value = { x: 0, y: 0 }
  }

  function onWheel(wheelEvent) {
    const delta = wheelEvent.deltaY < 0 ? APP_LIMITS.imageZoomWheelStep : -APP_LIMITS.imageZoomWheelStep
    setZoom(scale.value + delta)
  }

  function onTouchStart(touchEvent) {
    if (touchEvent.touches.length === 2) {
      touchPinchDist = touchDist(touchEvent.touches[0], touchEvent.touches[1])
      touchPinchScale = scale.value
      dragging.value = true
      dragOrigin = null
      return
    }
    if (touchEvent.touches.length === 1) {
      const now = Date.now()
      if (now - lastTapAt < 280) {
        if (scale.value > 1.2) resetView()
        else setZoom(APP_LIMITS.imageZoomDoubleTapScale)
        lastTapAt = 0
        return
      }
      lastTapAt = now
      if (scale.value > 1) {
        dragging.value = true
        dragOrigin = {
          px: touchEvent.touches[0].clientX,
          py: touchEvent.touches[0].clientY,
          x: pan.value.x,
          y: pan.value.y,
        }
        swipeStartX = null
      } else if (getItemCount() > 1) {
        swipeStartX = touchEvent.touches[0].clientX
        swipeStartY = touchEvent.touches[0].clientY
      }
    }
  }

  function onTouchMove(touchEvent) {
    if (touchEvent.touches.length === 2 && touchPinchDist > 0) {
      const dist = touchDist(touchEvent.touches[0], touchEvent.touches[1])
      setZoom(touchPinchScale * (dist / touchPinchDist))
      return
    }
    if (touchEvent.touches.length === 1 && dragging.value && dragOrigin && scale.value > 1) {
      const nextX = dragOrigin.x + (touchEvent.touches[0].clientX - dragOrigin.px)
      const nextY = dragOrigin.y + (touchEvent.touches[0].clientY - dragOrigin.py)
      pan.value = clampPan(nextX, nextY)
    }
  }

  function onTouchEnd(touchEvent) {
    if (touchEvent.touches.length < 2) touchPinchDist = 0
    if (touchEvent.touches.length === 0) {
      if (swipeStartX !== null && scale.value <= 1 && touchEvent.changedTouches?.[0]) {
        const deltaX = touchEvent.changedTouches[0].clientX - swipeStartX
        const deltaY = Math.abs(touchEvent.changedTouches[0].clientY - swipeStartY)
        if (Math.abs(deltaX) >= 42 && Math.abs(deltaX) > deltaY * 1.1) {
          onStep?.(deltaX < 0 ? 1 : -1)
        }
      }
      swipeStartX = null
      swipeStartY = null
      dragging.value = false
      dragOrigin = null
    }
  }

  function onMouseDown(mouseEvent) {
    if (mouseEvent.button !== 0) return
    if (scale.value > 1) {
      dragging.value = true
      dragOrigin = { px: mouseEvent.clientX, py: mouseEvent.clientY, x: pan.value.x, y: pan.value.y }
      swipeStartX = null
    } else if (getItemCount() > 1) {
      swipeStartX = mouseEvent.clientX
      swipeStartY = mouseEvent.clientY
    }
  }

  function onMouseMove(mouseEvent) {
    if (!dragging.value || !dragOrigin || scale.value <= 1) return
    pan.value = clampPan(dragOrigin.x + (mouseEvent.clientX - dragOrigin.px), dragOrigin.y + (mouseEvent.clientY - dragOrigin.py))
  }

  function onMouseUp(mouseEvent) {
    if (swipeStartX !== null && scale.value <= 1 && mouseEvent && typeof mouseEvent.clientX === 'number') {
      const deltaX = mouseEvent.clientX - swipeStartX
      const deltaY = Math.abs(mouseEvent.clientY - swipeStartY)
      if (Math.abs(deltaX) >= 42 && Math.abs(deltaX) > deltaY * 1.1) {
        onStep?.(deltaX < 0 ? 1 : -1)
      }
    }
    swipeStartX = null
    swipeStartY = null
    dragging.value = false
    dragOrigin = null
  }

  function onMouseLeave() {
    swipeStartX = null
    swipeStartY = null
    dragging.value = false
    dragOrigin = null
  }

  function onDblClick() {
    if (scale.value > 1.2) resetView()
    else setZoom(APP_LIMITS.imageZoomDoubleTapScale)
  }

  return {
    scale,
    dragging,
    imgTransform,
    setZoom,
    resetView,
    onWheel,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onMouseLeave,
    onDblClick,
  }
}
