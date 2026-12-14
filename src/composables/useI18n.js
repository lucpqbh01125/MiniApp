import { computed, ref, watch } from 'vue'
import { APP_CONFIG, LOCALES, STORAGE_KEYS } from '@/constants'
import { isLocaleLoaded, loadLocaleMessages, MESSAGES } from '@/locales'
import { safeStorageGet, safeStorageSet } from '@/utils'

export const LOCALE_OPTIONS = Object.freeze([
  { value: LOCALES.VI, label: 'Tiếng Việt' },
  { value: LOCALES.EN, label: 'English' },
])

function detectInitialLocale() {
  if (typeof window !== 'undefined') {
    const hashQuery = window.location.hash.split('?')[1] || ''
    const params = new URLSearchParams(hashQuery || window.location.search)
    const fromUrl = params.get('lang')
    if (Object.values(LOCALES).includes(fromUrl)) return fromUrl
  }
  const saved = safeStorageGet(STORAGE_KEYS.locale, APP_CONFIG.defaultLocale)
  return Object.values(LOCALES).includes(saved) ? saved : APP_CONFIG.defaultLocale
}

const currentLocale = ref(detectInitialLocale())

function syncHtmlLang(lang) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang
  }
}

syncHtmlLang(currentLocale.value)

watch(currentLocale, (lang) => {
  safeStorageSet(STORAGE_KEYS.locale, lang)
  syncHtmlLang(lang)
})

export function needsInitialLocaleLoad() {
  return !isLocaleLoaded(currentLocale.value)
}

export async function ensureInitialLocale() {
  if (!isLocaleLoaded(currentLocale.value)) {
    await loadLocaleMessages(currentLocale.value)
  }
}

function resolveKey(dict, path) {
  if (!dict || typeof path !== 'string') return undefined
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict)
}

function interpolate(template, params) {
  if (!params || typeof template !== 'string') return template
  return template.replace(/\{(\w+)\}/g, (_, key) => (params[key] !== undefined ? String(params[key]) : `{${key}}`))
}

export function translate(key, params = null, lang = currentLocale.value) {
  const primary = resolveKey(MESSAGES[lang], key)
  const fallback = primary ?? resolveKey(MESSAGES[LOCALES.VI], key) ?? key
  return interpolate(fallback, params)
}

export function useI18n() {
  const locale = computed(() => currentLocale.value)
  const isVi = computed(() => currentLocale.value === LOCALES.VI)
  const isEn = computed(() => currentLocale.value === LOCALES.EN)

  async function setLocale(lang) {
    if (!Object.values(LOCALES).includes(lang)) return false
    if (!isLocaleLoaded(lang)) {
      try {
        await loadLocaleMessages(lang)
      } catch {
        return false
      }
    }
    currentLocale.value = lang
    return true
  }

  function toggleLocale() {
    return setLocale(currentLocale.value === LOCALES.VI ? LOCALES.EN : LOCALES.VI)
  }

  const localeModel = computed({
    get: () => currentLocale.value,
    set: (nextLocale) => {
      setLocale(nextLocale).catch(() => {})
    },
  })

  function t(key, params) {
    return translate(key, params, currentLocale.value)
  }

  function pickLocale(localizedObj) {
    if (!localizedObj || typeof localizedObj !== 'object') return localizedObj ?? ''
    return localizedObj[currentLocale.value] ?? localizedObj[LOCALES.VI] ?? ''
  }

  return {
    locale,
    localeModel,
    localeOptions: LOCALE_OPTIONS,
    isVi,
    isEn,
    t,
    pickLocale,
    setLocale,
    toggleLocale,
  }
}
