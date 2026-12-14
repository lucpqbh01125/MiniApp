export function toLocalIso(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayIso() {
  return toLocalIso(new Date())
}

export function addDaysIso(days, fromTimestamp = Date.now()) {
  const targetDate = new Date(fromTimestamp)
  targetDate.setDate(targetDate.getDate() + days)
  return toLocalIso(targetDate)
}

export function currentMonthIso() {
  return todayIso().slice(0, 7)
}

function parseDateSafe(isoDate) {
  if (!isoDate) return null
  const raw = String(isoDate).trim()
  const normalized = raw.includes('T')
    ? raw
    : /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(raw)
      ? raw.replace(/\s+/, 'T')
      : `${raw}T00:00:00`
  const parsed = new Date(normalized)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function isUpcomingDate(isoDate) {
  const targetDate = parseDateSafe(isoDate)
  if (!targetDate) return false
  const todayStart = new Date(new Date().toDateString())
  return targetDate >= todayStart
}

export function getCalendarBadgeParts(isoDate, locale = 'vi') {
  const parsedDate = parseDateSafe(isoDate)
  if (!parsedDate) return { day: '—', month: '—' }
  const monthNum = parsedDate.getMonth() + 1
  const monthLabel =
    locale === 'en'
      ? parsedDate.toLocaleString('en-US', { month: 'short' }).toUpperCase()
      : `TH ${monthNum}`
  return {
    day: String(parsedDate.getDate()).padStart(2, '0'),
    month: monthLabel,
  }
}
