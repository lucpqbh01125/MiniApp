import { onBeforeUnmount, onMounted } from 'vue'
import { UI_TIMING } from '@/constants'
import { liveNewsState, newsService } from '@/services/catalog.service'
import { useToast } from './useToast'

/**
 * Tự động xuất bản bài viết mới kèm thông báo theo lộ trình tăng cấp độ:
 * Lần 1: sau 1 phút -> Lần 2: sau 2 phút -> Lần 3: sau 3 phút -> 4p -> 5p...
 * Dùng đúng 1 setTimeout sạch, bền vững qua LocalStorage và tự dừng khi hết kho bài.
 */
export function useNewsAutoPublisher() {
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
    if (!newsService.hasMoreLiveArticles()) return

    const waitMinutes = Math.max(1, Number(liveNewsState.step) || 1)
    const delayMs = waitMinutes * UI_TIMING.newsAutoPublishUnitMs

    timerId = setTimeout(() => {
      timerId = null
      const article = newsService.publishNextLiveArticle()
      if (article) {
        notify(`Bài viết mới: ${article.title}`)
      }
      scheduleNext()
    }, delayMs)
  }

  onMounted(() => {
    scheduleNext()
  })

  onBeforeUnmount(() => {
    clearTimer()
  })

  return {
    scheduleNext,
    clearTimer,
  }
}
