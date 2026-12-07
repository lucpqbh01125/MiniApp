export function toLocalIso(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayIso() {
  return toLocalIso(new Date())
}

export function addDaysIso(days, from = Date.now()) {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  return toLocalIso(d)
}

export function currentMonthIso() {
  return todayIso().slice(0, 7)
}

export function isUpcomingDate(isoDate) {
  if (!isoDate) return false
  const target = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(target.getTime())) return false
  const today = new Date(new Date().toDateString())
  return target >= today
}

export function getCalendarBadgeParts(isoDate) {
  if (!isoDate) return { day: '—', month: '—' }
  const d = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(d.getTime())) return { day: '—', month: '—' }
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: `TH ${d.getMonth() + 1}`,
  }
}
