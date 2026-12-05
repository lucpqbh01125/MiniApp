import { ref } from 'vue'

/**
 * Bọc thao tác bất đồng bộ kèm trạng thái loading và chặn bấm đúp.
 */
export function useAsyncAction(action) {
  const loading = ref(false)
  const error = ref(null)

  async function execute(...args) {
    if (loading.value) return null
    loading.value = true
    error.value = null
    try {
      return await action(...args)
    } catch (err) {
      error.value = err
      throw err
    } finally {
      loading.value = false
    }
  }

  return { loading, error, execute }
}
