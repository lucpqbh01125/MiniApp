import { zaloService } from '@/services'
import { useToast } from './useToast'

/**
 * Composable chia sẻ nội dung hỗ trợ đồng thời Zalo Mini App (openShareSheet),
 * Web Share API (mở bảng chia sẻ có Zalo trên iOS/Android) và sao chép clipboard.
 */
export function useShare() {
  const { notify } = useToast()

  async function copyText(text, successMsg, errorMsg) {
    try {
      await navigator.clipboard.writeText(text)
      if (successMsg) notify(successMsg)
      return true
    } catch {
      if (errorMsg) notify(errorMsg, 'error')
      return false
    }
  }

  async function shareContent({ title, text, url, fallbackText, copiedMsg, errorMsg }) {
    const res = await zaloService.shareViaZalo({
      title,
      text: text || fallbackText,
      url,
    })
    if (res.cancelled) return false
    if (res.ok) {
      if (res.method === 'clipboard' && copiedMsg) {
        notify(copiedMsg)
      }
      return true
    }
    if (errorMsg) notify(errorMsg, 'error')
    return false
  }

  return {
    copyText,
    shareContent,
  }
}
