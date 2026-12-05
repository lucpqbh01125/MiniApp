// Đồng bộ aria-invalid và liên kết thông báo lỗi với trạng thái :user-invalid của trình duyệt.
import { onMounted, onBeforeUnmount } from 'vue'

export function useFieldA11y(formRef) {
  const linkError = (el, shown) => {
    const errorId = el.dataset.error
    if (!errorId) return
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId)
    if (shown) ids.push(errorId)
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '))
    else el.removeAttribute('aria-describedby')
  }
  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports('selector(:user-invalid)')
  const touched = new WeakSet()
  const isInvalid = (el) => (supportsUserInvalid ? el.matches(':user-invalid') : touched.has(el) && !el.validity.valid)
  const sync = (el) => {
    if (!el.matches?.('input, select, textarea')) return
    const invalid = isInvalid(el)
    if (!supportsUserInvalid) el.classList.toggle('user-invalid-fallback', invalid)
    el.setAttribute('aria-invalid', invalid ? 'true' : 'false')
    linkError(el, invalid)
  }
  const onBlur = (e) => { touched.add(e.target); sync(e.target) }
  const onInput = (e) => sync(e.target)
  const onInvalid = (e) => { touched.add(e.target); sync(e.target) }
  const onReset = () => {
    const f = formRef.value
    if (!f) return
    f.querySelectorAll('input, select, textarea').forEach((el) => {
      el.classList.remove('user-invalid-fallback')
      el.setAttribute('aria-invalid', 'false')
      linkError(el, false)
    })
  }

  onMounted(() => {
    const f = formRef.value
    if (!f) return
    f.querySelectorAll('input, select, textarea').forEach((el) => el.setAttribute('aria-invalid', 'false'))
    f.addEventListener('blur', onBlur, true)
    f.addEventListener('input', onInput)
    f.addEventListener('change', onBlur, true)
    f.addEventListener('invalid', onInvalid, true)
    f.addEventListener('reset', onReset)
  })
  onBeforeUnmount(() => {
    const f = formRef.value
    if (!f) return
    f.removeEventListener('blur', onBlur, true)
    f.removeEventListener('input', onInput)
    f.removeEventListener('change', onBlur, true)
    f.removeEventListener('invalid', onInvalid, true)
    f.removeEventListener('reset', onReset)
  })
}
