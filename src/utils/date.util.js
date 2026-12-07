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

export function isUpcomingDate(isoDate) {
  if (!isoDate) return false
  const targetDate = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(targetDate.getTime())) return false
  const todayStart = new Date(new Date().toDateString())
  return targetDate >= todayStart
}

export function getCalendarBadgeParts(isoDate) {
  if (!isoDate) return { day: '—', month: '—' }
  const parsedDate = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsedDate.getTime())) return { day: '—', month: '—' }
  return {
    day: String(parsedDate.getDate()).padStart(2, '0'),
    month: `TH ${parsedDate.getMonth() + 1}`,
  }
}
