import { reactive } from 'vue'
import { LOCALES } from '@/constants'
import vi from './vi'

export const MESSAGES = reactive({
  [LOCALES.VI]: vi,
})

const pendingLoads = new Map()

export function isLocaleLoaded(lang) {
  return Boolean(MESSAGES[lang])
}

export async function loadLocaleMessages(lang) {
  if (MESSAGES[lang]) return MESSAGES[lang]
  if (pendingLoads.has(lang)) return pendingLoads.get(lang)

  if (lang === LOCALES.EN) {
    const promise = import('./en')
      .then((mod) => {
        MESSAGES[LOCALES.EN] = mod.default
        return MESSAGES[LOCALES.EN]
      })
      .finally(() => {
        pendingLoads.delete(lang)
      })
    pendingLoads.set(lang, promise)
    return promise
  }

  return MESSAGES[LOCALES.VI]
}
