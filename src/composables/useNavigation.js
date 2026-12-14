import { useRoute, useRouter } from 'vue-router'
import { ROUTE_PATHS } from '@/constants'

/**
 * Composable điều hướng dùng chung cho web giả mobile (quay lại, đồng bộ query param).
 */
export function useNavigation() {
  const route = useRoute()
  const router = useRouter()

  function goBack(fallbackPath = ROUTE_PATHS.HOME) {
    const target = typeof fallbackPath === 'string' && fallbackPath ? fallbackPath : ROUTE_PATHS.HOME
    if (typeof window !== 'undefined' && window.history.state?.back) router.back()
    else router.push(target)
  }

  function replaceQuery(patch) {
    router.replace({ query: { ...route.query, ...patch } })
  }

  return {
    route,
    router,
    goBack,
    replaceQuery,
  }
}
