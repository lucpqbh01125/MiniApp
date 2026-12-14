import { onBeforeUnmount, onMounted } from 'vue'
import { UI_TIMING } from '@/constants'
import { liveNewsState, newsService } from '@/services/catalog.service'
import { useI18n } from './useI18n'
import { useToast } from './useToast'

/**
 * Tự động xuất bản bài viết mới kèm thông báo theo lộ trình tăng cấp độ:
 * Lần 1: sau 1 phút -> Lần 2: sau 2 phút -> Lần 3: sau 3 phút -> 4p -> 5p...
 * Dùng đúng 1 setTimeout sạch, bền vững qua LocalStorage và tự dừng khi hết kho bài.
 */
export function useNewsAutoPublisher() {
  const { isVi } = useI18n()
  const { notify } = useToast()
  let timerId = null

  function clearTimer() {
    if (timerId !== null) {
      clearTimeout(timerId)
      timerId = null
    }
  }

  function scheduleNext() {
    clearTimer()
    if (typeof document !== 'undefined' && document.hidden) return
    if (!newsService.hasMoreLiveArticles()) return

    const waitMinutes = Math.max(1, Number(liveNewsState.step) || 1)
    const delayMs = waitMinutes * UI_TIMING.newsAutoPublishUnitMs

    timerId = setTimeout(() => {
      timerId = null
      if (typeof document !== 'undefined' && document.hidden) return
      const article = newsService.publishNextLiveArticle()
      if (article) {
        notify(isVi.value ? `Bài viết mới: ${article.title}` : `New article: ${article.title}`)
      }
      scheduleNext()
    }, delayMs)
  }

  function onVisibilityChange() {
    if (document.hidden) clearTimer()
    else scheduleNext()
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibilityChange)
    scheduleNext()
  })

  onBeforeUnmount(() => {
    clearTimer()
    document.removeEventListener('visibilitychange', onVisibilityChange)
  })

  return {
    scheduleNext,
    clearTimer,
  }
}
