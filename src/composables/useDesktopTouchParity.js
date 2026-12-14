import { onBeforeUnmount, onMounted } from 'vue'

const INTERACTIVE_SKIP_SELECTOR =
  'input, textarea, select, [contenteditable="true"], .chat-fab, .zoom-stage, [data-no-drag-scroll]'

function isHorizontallyScrollable(el) {
  if (!el || el === document.body || el === document.documentElement) return false
  if (el.scrollWidth <= el.clientWidth + 2) return false
  const style = window.getComputedStyle(el)
  const ox = style.overflowX
  return ox === 'auto' || ox === 'scroll'
}

function findHorizontalScroller(target) {
  let node = target instanceof Element ? target : target?.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    if (isHorizontallyScrollable(node)) return node
    node = node.parentElement
  }
  return null
}

/**
 * Đồng bộ trải nghiệm cảm ứng mobile lên trình duyệt PC / Laptop:
 * - Giữ chuột kéo trái/phải mọi thanh cuộn ngang (bộ lọc .chips, carousel .cards-scroll, gợi ý chat .qp-bar...)
 *   kèm quán tính mượt kiểu iOS và tự chặn click nhầm sau khi kéo.
 * - Cuộn con lăn chuột qua thanh bộ lọc ngang (.chips, .qp-bar) hoặc Shift + Wheel để lướt ngang mượt mà,
 *   không kẹt cuộn dọc khi chạm đầu/cuối.
 */
export function useDesktopTouchParity() {
  let activeEl = null
  let startX = 0
  let startY = 0
  let startScrollLeft = 0
  let dragging = false
  let lastX = 0
  let lastTime = 0
  let velocity = 0
  let inertiaRaf = 0
  let savedSnap = ''
  let suppressClickUntil = 0

  function stopInertia() {
    if (inertiaRaf) {
      cancelAnimationFrame(inertiaRaf)
      inertiaRaf = 0
    }
  }

  function restoreSnap(el, snapVal) {
    if (!el) return
    el.style.scrollSnapType = snapVal
  }

  function onMouseDown(mouseEvent) {
    if (mouseEvent.button !== 0) return
    if (mouseEvent.target instanceof Element && mouseEvent.target.closest(INTERACTIVE_SKIP_SELECTOR)) return

    const scroller = findHorizontalScroller(mouseEvent.target)
    if (!scroller) return

    stopInertia()
    activeEl = scroller
    startX = mouseEvent.clientX
    startY = mouseEvent.clientY
    lastX = mouseEvent.clientX
    lastTime = performance.now()
    startScrollLeft = scroller.scrollLeft
    velocity = 0
    dragging = false
    savedSnap = scroller.style.scrollSnapType || ''
  }

  function onMouseMove(mouseEvent) {
    if (!activeEl) return
    const deltaX = mouseEvent.clientX - startX
    const deltaY = mouseEvent.clientY - startY

    if (!dragging) {
      // Nếu người dùng đang kéo dọc rõ rệt, nhường cho hành vi cuộn dọc / kéo làm mới
      if (Math.abs(deltaY) > 8 && Math.abs(deltaY) > Math.abs(deltaX) * 1.25) {
        activeEl = null
        return
      }
      if (Math.abs(deltaX) < 5) return
      dragging = true
      activeEl.style.scrollSnapType = 'none'
      activeEl.classList.add('is-h-dragging')
      document.body.classList.add('is-touch-dragging')
    }

    mouseEvent.preventDefault()
    const now = performance.now()
    const elapsedMs = Math.max(1, now - lastTime)
    velocity = (mouseEvent.clientX - lastX) / elapsedMs
    lastX = mouseEvent.clientX
    lastTime = now

    activeEl.scrollLeft = startScrollLeft - deltaX
  }

  function onMouseUp() {
    if (!activeEl) return
    const el = activeEl
    const snapToRestore = savedSnap
    const wasDragging = dragging
    activeEl = null
    dragging = false

    el.classList.remove('is-h-dragging')
    document.body.classList.remove('is-touch-dragging')

    if (!wasDragging) return

    suppressClickUntil = performance.now() + 180

    // Quán tính lướt nhẹ chuẩn cảm ứng iOS
    let frameDelta = velocity * 16
    if (Math.abs(frameDelta) > 1.2) {
      inertiaEl = el
      inertiaSnap = snapToRestore
      const step = () => {
        el.scrollLeft -= frameDelta
        frameDelta *= 0.91
        if (Math.abs(frameDelta) > 0.45) {
          inertiaRaf = requestAnimationFrame(step)
        } else {
          inertiaRaf = 0
          inertiaEl = null
          inertiaSnap = ''
          restoreSnap(el, snapToRestore)
        }
      }
      inertiaRaf = requestAnimationFrame(step)
    } else {
      restoreSnap(el, snapToRestore)
    }
  }

  function onClickCapture(clickEvent) {
    if (performance.now() <= suppressClickUntil) {
      clickEvent.preventDefault()
      clickEvent.stopPropagation()
      suppressClickUntil = 0
    }
  }

  function onDragStart(dragEvent) {
    if (dragging) {
      dragEvent.preventDefault()
    }
  }

  function onWheel(wheelEvent) {
    if (wheelEvent.ctrlKey) return
    const scroller = findHorizontalScroller(wheelEvent.target)
    if (!scroller) return

    // Bỏ qua nếu thao tác đã có deltaX tự nhiên (trackpad vuốt ngang)
    if (Math.abs(wheelEvent.deltaX) > Math.abs(wheelEvent.deltaY)) return
    if (wheelEvent.deltaY === 0) return

    const isCompactStrip =
      scroller.classList.contains('chips') ||
      scroller.classList.contains('qp-bar') ||
      scroller.clientHeight <= 76

    if (!isCompactStrip && !wheelEvent.shiftKey) return

    const maxScroll = scroller.scrollWidth - scroller.clientWidth
    const atStart = scroller.scrollLeft <= 1
    const atEnd = scroller.scrollLeft >= maxScroll - 1

    if ((wheelEvent.deltaY < 0 && atStart) || (wheelEvent.deltaY > 0 && atEnd)) {
      return
    }

    wheelEvent.preventDefault()
    scroller.scrollLeft += wheelEvent.deltaY
  }

  onMounted(() => {
    document.addEventListener('mousedown', onMouseDown, { passive: true })
    window.addEventListener('mousemove', onMouseMove, { passive: false })
    window.addEventListener('mouseup', onMouseUp, { passive: true })
    window.addEventListener('blur', onMouseUp, { passive: true })
    document.addEventListener('click', onClickCapture, true)
    document.addEventListener('dragstart', onDragStart, true)
    document.addEventListener('wheel', onWheel, { passive: false })
  })

  let inertiaEl = null
  let inertiaSnap = ''

  function cleanupActiveDrag() {
    if (inertiaEl) {
      restoreSnap(inertiaEl, inertiaSnap)
      inertiaEl = null
      inertiaSnap = ''
    }
    if (activeEl) {
      activeEl.classList.remove('is-h-dragging')
      restoreSnap(activeEl, savedSnap)
      activeEl = null
      savedSnap = ''
    }
    dragging = false
    document.body.classList.remove('is-touch-dragging')
  }

  onBeforeUnmount(() => {
    stopInertia()
    cleanupActiveDrag()
    document.removeEventListener('mousedown', onMouseDown)
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
    window.removeEventListener('blur', onMouseUp)
    document.removeEventListener('click', onClickCapture, true)
    document.removeEventListener('dragstart', onDragStart, true)
    document.removeEventListener('wheel', onWheel)
  })
}
