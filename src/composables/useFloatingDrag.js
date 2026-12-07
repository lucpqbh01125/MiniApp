import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { UI_TIMING } from '@/constants'

const DESKTOP_SHELL_BREAKPOINT_PX = UI_TIMING.desktopShellBreakpointPx

/**
 * Draggable floating element clamped within `.mobile-shell` (desktop) or viewport (mobile).
 * Automatically distinguishes drag gestures from taps and re-clamps on viewport resize.
 */
export function useFloatingDrag({ threshold = UI_TIMING.floatingDragTapThresholdPx, onTap } = {}) {
  const elRef = ref(null)
  const position = ref({ x: null, y: null })
  const dragging = ref(false)

  let dragOrigin = null
  let hasMoved = false
  let lastWasDesktop = typeof window !== 'undefined' ? window.innerWidth >= DESKTOP_SHELL_BREAKPOINT_PX : false

  const style = computed(() => {
    if (position.value.x === null || position.value.y === null) return {}
    return {
      insetInlineStart: `${(position.value.x / 14).toFixed(4)}rem`,
      insetBlockStart: `${(position.value.y / 14).toFixed(4)}rem`,
      insetInlineEnd: 'auto',
      insetBlockEnd: 'auto',
    }
  })

  function getBounds() {
    const isDesktopShell = window.innerWidth >= DESKTOP_SHELL_BREAKPOINT_PX
    const shellElement = isDesktopShell ? document.querySelector('.mobile-shell') : null
    if (shellElement) {
      const shellRect = shellElement.getBoundingClientRect()
      return {
        left: shellRect.left + 14,
        top: shellRect.top + 96,
        width: shellRect.width - 28,
        height: shellRect.height - 178,
        originX: shellRect.left,
        originY: shellRect.top,
      }
    }
    return {
      left: 10,
      top: 66,
      width: window.innerWidth - 20,
      height: window.innerHeight - 150,
      originX: 0,
      originY: 0,
    }
  }

  function clampPosition(nextX, nextY, elementWidth, elementHeight) {
    const bounds = getBounds()
    const minX = bounds.left - bounds.originX
    const maxX = Math.max(minX, minX + bounds.width - elementWidth)
    const minY = bounds.top - bounds.originY
    const maxY = Math.max(minY, minY + bounds.height - elementHeight)
    return {
      x: Math.max(minX, Math.min(maxX, nextX)),
      y: Math.max(minY, Math.min(maxY, nextY)),
    }
  }

  function onPointerDown(pointerEvent) {
    if (pointerEvent.button && pointerEvent.button !== 0) return
    const targetElement = elRef.value
    if (!targetElement) return
    const rect = targetElement.getBoundingClientRect()
    const bounds = getBounds()
    dragging.value = true
    hasMoved = false
    dragOrigin = {
      pointerStartX: pointerEvent.clientX,
      pointerStartY: pointerEvent.clientY,
      startX: rect.left - bounds.originX,
      startY: rect.top - bounds.originY,
      width: rect.width,
      height: rect.height,
    }
    targetElement.setPointerCapture?.(pointerEvent.pointerId)
  }

  function onPointerMove(pointerEvent) {
    if (!dragging.value || !dragOrigin) return
    const deltaX = pointerEvent.clientX - dragOrigin.pointerStartX
    const deltaY = pointerEvent.clientY - dragOrigin.pointerStartY
    if (Math.abs(deltaX) > threshold || Math.abs(deltaY) > threshold) hasMoved = true
    if (!hasMoved) return

    position.value = clampPosition(
      dragOrigin.startX + deltaX,
      dragOrigin.startY + deltaY,
      dragOrigin.width,
      dragOrigin.height,
    )
  }

  function onPointerUp(pointerEvent) {
    if (!dragging.value) return
    dragging.value = false
    elRef.value?.releasePointerCapture?.(pointerEvent.pointerId)
    if (!hasMoved) onTap?.()
  }

  function onResize() {
    const isDesktop = window.innerWidth >= DESKTOP_SHELL_BREAKPOINT_PX
    if (isDesktop !== lastWasDesktop) {
      lastWasDesktop = isDesktop
      position.value = { x: null, y: null }
      return
    }
    if (position.value.x !== null && position.value.y !== null && elRef.value) {
      const rect = elRef.value.getBoundingClientRect()
      position.value = clampPosition(position.value.x, position.value.y, rect.width || 56, rect.height || 56)
    }
  }

  onMounted(() => window.addEventListener('resize', onResize, { passive: true }))
  onBeforeUnmount(() => window.removeEventListener('resize', onResize))

  return {
    elRef,
    pos: position,
    dragging,
    style,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  }
}
