import { LOCALE_TAGS, LOCALES } from '@/constants'

export function formatNumber(value, locale = LOCALES.VI) {
  const tag = LOCALE_TAGS[locale] || LOCALE_TAGS[LOCALES.VI]
  return new Intl.NumberFormat(tag).format(Number(value) || 0)
}

export function formatCurrency(value, locale = LOCALES.VI) {
  const num = formatNumber(value, locale)
  return locale === LOCALES.EN ? `${num} VND` : `${num}đ`
}

export function formatDate(
  isoDate,
  options = { day: '2-digit', month: '2-digit', year: 'numeric' },
  locale = LOCALES.VI,
) {
  if (!isoDate) return ''
  const raw = String(isoDate)
  const d = new Date(raw.includes('T') ? raw : `${raw}T00:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  const tag = LOCALE_TAGS[locale] || LOCALE_TAGS[LOCALES.VI]
  return new Intl.DateTimeFormat(tag, options).format(d)
}

export function maskPhone(phone = '') {
  const digits = String(phone).replace(/\s+/g, '')
  if (digits.length < 6) return digits
  return `${digits.slice(0, 3)}••••${digits.slice(-3)}`
}

export function getShortName(fullName = '') {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean)
  return parts.length ? parts[parts.length - 1] : ''
}

export function getGreetingKeyByHour(date = new Date()) {
  const hour = date.getHours()
  if (hour < 11) return 'greeting.morning'
  if (hour < 14) return 'greeting.noon'
  if (hour < 18) return 'greeting.afternoon'
  return 'greeting.evening'
}

export function normalizeSearchText(text = '') {
  return String(text).trim().toLocaleLowerCase('vi')
}
