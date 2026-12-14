// Đồng bộ aria-invalid và liên kết thông báo lỗi với trạng thái :user-invalid của trình duyệt.
import { onMounted, onBeforeUnmount } from 'vue'

export function useFieldA11y(formRef) {
  const linkError = (fieldElement, shown) => {
    const errorId = fieldElement.dataset.error
    if (!errorId) return
    const ids = (fieldElement.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId)
    if (shown) ids.push(errorId)
    if (ids.length) fieldElement.setAttribute('aria-describedby', ids.join(' '))
    else fieldElement.removeAttribute('aria-describedby')
  }
  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports('selector(:user-invalid)')
  const touched = new WeakSet()
  const isInvalid = (fieldElement) =>
    supportsUserInvalid ? fieldElement.matches(':user-invalid') : touched.has(fieldElement) && !fieldElement.validity.valid
  const sync = (fieldElement) => {
    if (!fieldElement.matches?.('input, select, textarea')) return
    const invalid = isInvalid(fieldElement)
    if (!supportsUserInvalid) fieldElement.classList.toggle('user-invalid-fallback', invalid)
    fieldElement.setAttribute('aria-invalid', invalid ? 'true' : 'false')
    linkError(fieldElement, invalid)
  }
  const onBlur = (event) => {
    touched.add(event.target)
    sync(event.target)
  }
  const onInput = (event) => sync(event.target)
  const onInvalid = (event) => {
    touched.add(event.target)
    sync(event.target)
  }
  const onReset = () => {
    const formElement = formRef.value
    if (!formElement) return
    formElement.querySelectorAll('input, select, textarea').forEach((field) => {
      field.classList.remove('user-invalid-fallback')
      field.setAttribute('aria-invalid', 'false')
      linkError(field, false)
    })
  }

  let boundForm = null

  onMounted(() => {
    const formElement = formRef.value
    if (!formElement) return
    boundForm = formElement
    formElement.querySelectorAll('input, select, textarea').forEach((field) => field.setAttribute('aria-invalid', 'false'))
    formElement.addEventListener('blur', onBlur, true)
    formElement.addEventListener('input', onInput)
    formElement.addEventListener('change', onBlur, true)
    formElement.addEventListener('invalid', onInvalid, true)
    formElement.addEventListener('reset', onReset)
  })
  onBeforeUnmount(() => {
    const formElement = boundForm
    if (!formElement) return
    boundForm = null
    formElement.removeEventListener('blur', onBlur, true)
    formElement.removeEventListener('input', onInput)
    formElement.removeEventListener('change', onBlur, true)
    formElement.removeEventListener('invalid', onInvalid, true)
    formElement.removeEventListener('reset', onReset)
  })
}
