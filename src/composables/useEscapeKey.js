import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Calls `onEscape` when the Escape key is pressed while `isActive()` is truthy.
 */
export function useEscapeKey(isActive, onEscape) {
  function handleKeydown(keyboardEvent) {
    if (keyboardEvent.key === 'Escape' && isActive()) {
      onEscape(keyboardEvent)
    }
  }

  onMounted(() => window.addEventListener('keydown', handleKeydown))
  onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
}
