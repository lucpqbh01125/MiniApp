import { LOCALE_TAGS, LOCALES } from '@/constants'

const MISSING_VALUE_TEXT = '—'

function parseFiniteNumber(value) {
  if (value === null || value === undefined || typeof value === 'boolean' || typeof value === 'object') {
    return null
  }
  if (typeof value === 'string' && value.trim() === '') {
    return null
  }
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return null
  return Object.is(numericValue, -0) ? 0 : numericValue
}

export function formatNumber(value, locale = LOCALES.VI) {
  const parsed = parseFiniteNumber(value)
  if (parsed === null) return MISSING_VALUE_TEXT
  const tag = LOCALE_TAGS[locale] || LOCALE_TAGS[LOCALES.VI]
  return new Intl.NumberFormat(tag).format(parsed)
}

export function formatCurrency(value, locale = LOCALES.VI, currencyCode = 'VND') {
  const parsed = parseFiniteNumber(value)
  if (parsed === null) return MISSING_VALUE_TEXT
  const formattedNumber = formatNumber(parsed, locale)
  const code = typeof currencyCode === 'string' && currencyCode.trim() ? currencyCode.trim().toUpperCase() : 'VND'
  return `${formattedNumber} ${code}`
}

export function formatDate(
  isoDate,
  options = { day: '2-digit', month: '2-digit', year: 'numeric' },
  locale = LOCALES.VI,
) {
  if (!isoDate) return ''
  const raw = String(isoDate).trim()
  const normalized = raw.includes('T')
    ? raw
    : /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(raw)
      ? raw.replace(/\s+/, 'T')
      : `${raw}T00:00:00`
  const parsedDate = new Date(normalized)
  if (Number.isNaN(parsedDate.getTime())) return ''
  const tag = LOCALE_TAGS[locale] || LOCALE_TAGS[LOCALES.VI]
  return new Intl.DateTimeFormat(tag, options).format(parsedDate)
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
  return String(text ?? '')
    .trim()
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}
