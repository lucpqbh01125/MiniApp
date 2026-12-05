import { LEDGER_TYPES, POINT_BUCKETS, REGISTRATION_STATUS } from '@/constants'
import { EVENTS_MOCK, MISSION_TYPES } from '@/mocks'
import { appendLedgerEntry, logActivity, memberState } from '@/stores'
import { createEventCode, isUpcomingDate, todayIso } from '@/utils'
import { missionService } from './mission.service'

export const eventService = {
  getAll() {
    return EVENTS_MOCK
  },

  getById(id) {
    return EVENTS_MOCK.find((item) => item.id === id) || null
  },

  getUpcoming(limit) {
    const list = EVENTS_MOCK.filter((item) => isUpcomingDate(item.date))
    return limit ? list.slice(0, limit) : list
  },

  getPast() {
    return EVENTS_MOCK.filter((item) => !isUpcomingDate(item.date))
  },

  getRegistered() {
    return EVENTS_MOCK.filter((item) => Boolean(memberState.registrations[item.id]))
  },

  getRegistration(eventId) {
    return memberState.registrations[eventId] || null
  },

  getCurrentRegisteredCount(ev) {
    return ev.registered + (memberState.registrations[ev.id] ? 1 : 0)
  },

  register(ev) {
    if (memberState.registrations[ev.id]) return null
    const reg = {
      status: REGISTRATION_STATUS.REGISTERED,
      at: todayIso(),
      code: createEventCode(ev.id),
    }
    memberState.registrations[ev.id] = reg
    appendLedgerEntry({
      type: LEDGER_TYPES.EARN,
      bucket: POINT_BUCKETS.PENDING,
      points: ev.points.register,
      title: `Đăng ký: ${ev.title}`,
      detail: 'Điểm chỉ khả dụng khi check-in tại sự kiện',
    })
    logActivity(`Đăng ký tham gia sự kiện "${ev.title}"`)
    missionService.track(MISSION_TYPES.JOIN_EVENT, 1)
    return reg
  },

  cancelRegistration(ev) {
    if (!memberState.registrations[ev.id]) return false
    delete memberState.registrations[ev.id]
    appendLedgerEntry({
      type: LEDGER_TYPES.CANCEL,
      bucket: POINT_BUCKETS.PENDING,
      points: -ev.points.register,
      title: `Hủy đăng ký: ${ev.title}`,
      detail: 'Điểm chờ được hủy',
    })
    return true
  },
}
