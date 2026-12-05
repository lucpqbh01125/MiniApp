import { ref } from 'vue'
import { useToast } from './useToast'

/**
 * Composable quản lý hộp thoại liên hệ Zalo OA dùng chung giữa Giới thiệu & Chi tiết sản phẩm.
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

  function openZaloDemo(message) {
    open.value = false
    notify(message)
  }

  return {
    open,
    show,
    hide,
    openZaloDemo,
  }
}
