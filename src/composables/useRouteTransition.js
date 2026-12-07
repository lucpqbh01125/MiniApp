import { onBeforeUnmount, ref } from 'vue'
import { BOTTOM_TABS } from '@/constants'

const DEFAULT_TAB_ORDER = Object.freeze(BOTTOM_TABS.map((tab) => tab.key))

/**
 * Xác định tên hiệu ứng chuyển trang tối ưu theo ngữ cảnh điều hướng:
 * - Chuyển giữa 5 tab đáy: trượt ngang theo đúng hướng dock (`tab-next` / `tab-prev`)
 * - Vào trang chi tiết / trang con: hiệu ứng iOS depth push (`ios-push`)
 * - Quay lại trang trước: hiệu ứng iOS depth pop (`ios-pop`)
 * - Chuyển giữa 2 trang con: dựa vào vị trí history stack (`position`) để trượt tiến hoặc lùi
 */
export function resolvePageTransition(
  to,
  from,
  { previousHistoryPos = 0, currentHistoryPos = 0, tabOrder = DEFAULT_TAB_ORDER } = {},
) {
  if (!from?.matched?.length) return 'page-fade'

  const toIsSubpage = Boolean(to?.meta?.back)
  const fromIsSubpage = Boolean(from?.meta?.back)

  if (!toIsSubpage && !fromIsSubpage) {
    const fromTabIndex = tabOrder.indexOf(from?.meta?.tab)
    const toTabIndex = tabOrder.indexOf(to?.meta?.tab)
    if (fromTabIndex >= 0 && toTabIndex >= 0 && fromTabIndex !== toTabIndex) {
      return toTabIndex > fromTabIndex ? 'tab-next' : 'tab-prev'
    }
    return 'page-fade'
  }

  if (toIsSubpage && !fromIsSubpage) return 'ios-push'
  if (!toIsSubpage && fromIsSubpage) return 'ios-pop'

  return currentHistoryPos < previousHistoryPos ? 'ios-pop' : 'ios-push'
}

function readHistoryPosition() {
  if (typeof window === 'undefined') return 0
  const position = Number(window.history.state?.position)
  return Number.isFinite(position) ? position : 0
}

function readContainerScrollTop(containerElement) {
  if (containerElement && containerElement.scrollHeight > containerElement.clientHeight) {
    return containerElement.scrollTop
  }
  return typeof window !== 'undefined' ? window.scrollY : 0
}

/**
 * Composable quản lý hiệu ứng chuyển trang GPU song song (zero blank frame)
 * kèm giữ nguyên vị trí cuộn của trang cũ trong suốt 220ms rời khỏi màn hình.
 */
export function useRouteTransition(router, screenElRef) {
  const transitionName = ref('page-fade')
  let previousHistoryPos = readHistoryPosition()
  let leavingScrollTop = 0

  const removeBeforeEach = router.beforeEach((to, from) => {
    leavingScrollTop = readContainerScrollTop(screenElRef.value)
    const currentHistoryPos = readHistoryPosition()
    transitionName.value = resolvePageTransition(to, from, {
      previousHistoryPos,
      currentHistoryPos,
    })
  })

  const removeAfterEach = router.afterEach(() => {
    previousHistoryPos = readHistoryPosition()
  })

  function onBeforeLeave(element) {
    if (leavingScrollTop > 0 && element) {
      element.style.marginBlockStart = `-${leavingScrollTop}px`
    }
  }

  function onAfterLeave(element) {
    if (element) {
      element.style.marginBlockStart = ''
    }
  }

  onBeforeUnmount(() => {
    removeBeforeEach()
    removeAfterEach()
  })

  return {
    transitionName,
    onBeforeLeave,
    onAfterLeave,
  }
}
