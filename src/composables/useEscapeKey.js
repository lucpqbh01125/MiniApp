import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Calls `onEscape` when the Escape key is pressed while `isActive()` is truthy.
 */
export function useEscapeKey(isActive, onEscape) {
  function onKeydown(e) {
    if (e.key === 'Escape' && isActive()) {
      onEscape(e)
    }
  }

  onMounted(() => window.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
}
