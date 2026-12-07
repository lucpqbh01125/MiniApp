import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const DESKTOP_SHELL_BREAKPOINT = 520

/**
 * Draggable floating element clamped within `.mobile-shell` (desktop) or viewport (mobile).
 * Automatically distinguishes drag gestures from taps and re-clamps on viewport resize.
 */
export function useFloatingDrag({ threshold = 5, onTap } = {}) {
  const elRef = ref(null)
  const pos = ref({ x: null, y: null })
  const dragging = ref(false)

  let dragStart = null
  let dragMoved = false
  let lastWasDesktop = typeof window !== 'undefined' ? window.innerWidth >= DESKTOP_SHELL_BREAKPOINT : false

  const style = computed(() => {
    if (pos.value.x === null || pos.value.y === null) return {}
    return {
      insetInlineStart: `${(pos.value.x / 14).toFixed(4)}rem`,
      insetBlockStart: `${(pos.value.y / 14).toFixed(4)}rem`,
      insetInlineEnd: 'auto',
      insetBlockEnd: 'auto',
    }
  })

  function getBounds() {
    const isDesktopShell = window.innerWidth >= DESKTOP_SHELL_BREAKPOINT
    const shell = isDesktopShell ? document.querySelector('.mobile-shell') : null
    if (shell) {
      const r = shell.getBoundingClientRect()
      return {
        left: r.left + 14,
        top: r.top + 96,
        width: r.width - 28,
        height: r.height - 178,
        originX: r.left,
        originY: r.top,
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

  function clampPosition(x, y, w, h) {
    const bounds = getBounds()
    const minX = bounds.left - bounds.originX
    const maxX = Math.max(minX, minX + bounds.width - w)
    const minY = bounds.top - bounds.originY
    const maxY = Math.max(minY, minY + bounds.height - h)
    return {
      x: Math.max(minX, Math.min(maxX, x)),
      y: Math.max(minY, Math.min(maxY, y)),
    }
  }

  function onPointerDown(e) {
    if (e.button && e.button !== 0) return
    const el = elRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const bounds = getBounds()
    dragging.value = true
    dragMoved = false
    dragStart = {
      px: e.clientX,
      py: e.clientY,
      startX: rect.left - bounds.originX,
      startY: rect.top - bounds.originY,
      w: rect.width,
      h: rect.height,
    }
    el.setPointerCapture?.(e.pointerId)
  }

  function onPointerMove(e) {
    if (!dragging.value || !dragStart) return
    const dx = e.clientX - dragStart.px
    const dy = e.clientY - dragStart.py
    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) dragMoved = true
    if (!dragMoved) return

    pos.value = clampPosition(dragStart.startX + dx, dragStart.startY + dy, dragStart.w, dragStart.h)
  }

  function onPointerUp(e) {
    if (!dragging.value) return
    dragging.value = false
    elRef.value?.releasePointerCapture?.(e.pointerId)
    if (!dragMoved) onTap?.()
  }

  function onResize() {
    const isDesktop = window.innerWidth >= DESKTOP_SHELL_BREAKPOINT
    if (isDesktop !== lastWasDesktop) {
      lastWasDesktop = isDesktop
      pos.value = { x: null, y: null }
      return
    }
    if (pos.value.x !== null && pos.value.y !== null && elRef.value) {
      const rect = elRef.value.getBoundingClientRect()
      pos.value = clampPosition(pos.value.x, pos.value.y, rect.width || 56, rect.height || 56)
    }
  }

  onMounted(() => window.addEventListener('resize', onResize, { passive: true }))
  onBeforeUnmount(() => window.removeEventListener('resize', onResize))

  return {
    elRef,
    pos,
    dragging,
    style,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  }
}
