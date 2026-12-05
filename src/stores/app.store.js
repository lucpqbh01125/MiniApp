import { reactive } from 'vue'
import { APP_CONFIG } from '@/constants'

export const toastState = reactive({
  text: '',
  kind: 'info',
  id: 0,
})

let toastTimer

export function notify(text, kind = 'info') {
  toastState.text = text
  toastState.kind = kind
  toastState.id += 1
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastState.text = ''
  }, APP_CONFIG.toastDurationMs)
}

export function clearToast() {
  clearTimeout(toastTimer)
  toastState.text = ''
}
