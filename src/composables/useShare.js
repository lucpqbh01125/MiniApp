import { useToast } from './useToast'

/**
 * Composable chia sẻ nội dung (Web Share API) kèm fallback sao chép clipboard dùng chung.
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
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url })
        return true
      }
      return await copyText(fallbackText || url || text || '', copiedMsg, errorMsg)
    } catch {
      // Người dùng hủy hộp thoại chia sẻ.
      return false
    }
  }

  return {
    copyText,
    shareContent,
  }
}
