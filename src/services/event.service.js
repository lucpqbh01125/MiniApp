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

  getCurrentRegisteredCount(eventItem) {
    return eventItem.registered + (memberState.registrations[eventItem.id] ? 1 : 0)
  },

  register(eventItem) {
    if (memberState.registrations[eventItem.id]) return null
    const registration = {
      status: REGISTRATION_STATUS.REGISTERED,
      at: todayIso(),
      code: createEventCode(eventItem.id),
    }
    memberState.registrations[eventItem.id] = registration
    appendLedgerEntry({
      type: LEDGER_TYPES.EARN,
      bucket: POINT_BUCKETS.PENDING,
      points: eventItem.points.register,
      title: `Đăng ký: ${eventItem.title}`,
      detail: 'Điểm chỉ khả dụng khi check-in tại sự kiện',
    })
    logActivity(`Đăng ký tham gia sự kiện "${eventItem.title}"`)
    if (!Array.isArray(memberState.rewardedEventIds)) {
      memberState.rewardedEventIds = []
    }
    if (!memberState.rewardedEventIds.includes(eventItem.id)) {
      memberState.rewardedEventIds.push(eventItem.id)
      missionService.track(MISSION_TYPES.JOIN_EVENT, 1)
    }
    return registration
  },

  cancelRegistration(eventItem) {
    if (!memberState.registrations[eventItem.id]) return false
    delete memberState.registrations[eventItem.id]
    appendLedgerEntry({
      type: LEDGER_TYPES.CANCEL,
      bucket: POINT_BUCKETS.PENDING,
      points: -eventItem.points.register,
      title: `Hủy đăng ký: ${eventItem.title}`,
      detail: 'Điểm chờ được hủy',
    })
    return true
  },
}
