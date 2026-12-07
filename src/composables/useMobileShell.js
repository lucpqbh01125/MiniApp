import { onMounted, ref } from 'vue'

/**
 * Checks whether `.mobile-shell` is present in the DOM for safe `<Teleport>` usage.
 */
export function useMobileShell() {
  const mountedShell = ref(false)

  onMounted(() => {
    mountedShell.value = Boolean(document.querySelector('.mobile-shell'))
  })

  return { mountedShell }
}
