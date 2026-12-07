import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

/**
 * Đếm số mượt kiểu easeOutExpo (tôn trọng prefers-reduced-motion).
 */
export function useCountUp(sourceGetter, duration = 680) {
  const display = ref(0)
  let rafId = 0

  function animateTo(target) {
    cancelAnimationFrame(rafId)
    const end = Number(target) || 0
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce || duration <= 0) {
      display.value = end
      return
    }
    const startVal = display.value
    const startTime = performance.now()

    function step(now) {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      display.value = Math.round(startVal + (end - startVal) * eased)
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      }
    }
    rafId = requestAnimationFrame(step)
  }

  onMounted(() => animateTo(sourceGetter()))
  watch(sourceGetter, (val) => animateTo(val))
  onBeforeUnmount(() => cancelAnimationFrame(rafId))

  return display
}
