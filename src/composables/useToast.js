import { clearToast, notify, toastState } from '@/stores'

export function useToast() {
  return {
    toast: toastState,
    notify,
    clearToast,
  }
}
