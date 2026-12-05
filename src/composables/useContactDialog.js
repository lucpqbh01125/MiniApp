import { ref } from 'vue'
import { zaloService } from '@/services'
import { useToast } from './useToast'

/**
 * Composable quản lý hộp thoại liên hệ Zalo OA dùng chung giữa Giới thiệu & Chi tiết sản phẩm.
 * Hỗ trợ mở trực tiếp Zalo Mini App SDK (openChat) và deep-link zalo.me trên trình duyệt / điện thoại.
 */
export function useContactDialog() {
  const open = ref(false)
  const { notify } = useToast()

  function show() {
    open.value = true
  }

  function hide() {
    open.value = false
  }

  async function openZaloChat({ message = '', productName = '', toastMessage = '' } = {}) {
    open.value = false
    const res = await zaloService.openOAChat({ message, productName })
    if (toastMessage) {
      notify(toastMessage)
    } else if (res.data?.copied) {
      notify('Đã sao chép lời nhắn & mở cuộc trò chuyện Zalo OA!')
    } else {
      notify('Đang mở cuộc trò chuyện Zalo OA...')
    }
    return res
  }

  function callHotline(phone) {
    open.value = false
    return zaloService.makePhoneCall(phone)
  }

  return {
    open,
    show,
    hide,
    openZaloChat,
    callHotline,
  }
}
