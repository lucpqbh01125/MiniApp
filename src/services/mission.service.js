import { LEDGER_TYPES, LOYALTY_RULES, NOTIFICATION_CATEGORIES, POINT_BUCKETS, ROUTE_PATHS } from '@/constants'
import { MISSION_TYPES } from '@/mocks'
import { appendLedgerEntry, logActivity, memberState, pushNotification } from '@/stores'
import { todayIso } from '@/utils'

export const missionService = {
  getAll() {
    return memberState.missions || []
  },

  /**
   * Advances progress for all active missions of `type`.
   * Awards rewardPoints EXACTLY ONCE upon completion, pushes notification + plays sound.
   */
  track(type, step = 1) {
    const completedNow = []
    for (const mission of memberState.missions || []) {
      if (mission.type !== type || mission.completed) continue
      mission.progress = Math.min(mission.target, (mission.progress || 0) + step)

      if (mission.progress >= mission.target && !mission.rewarded) {
        mission.completed = true
        mission.rewarded = true
        mission.completedAt = todayIso()

        appendLedgerEntry({
          type: LEDGER_TYPES.EARN,
          bucket: POINT_BUCKETS.AVAILABLE,
          points: mission.rewardPoints,
          title: `Hoàn thành nhiệm vụ: ${mission.title.vi}`,
          detail: `${mission.condition.vi} · +${mission.rewardPoints} điểm`,
        })

        logActivity(`Hoàn thành nhiệm vụ "${mission.title.vi}" (+${mission.rewardPoints} điểm)`)

        pushNotification({
          category: NOTIFICATION_CATEGORIES.MISSION,
          icon: mission.icon || 'sparkle',
          tone: mission.tone || 'lg-emerald',
          to: ROUTE_PATHS.MISSIONS,
          dedupeKey: `mission-done-${memberState.user.id}-${mission.id}`,
          title: {
            vi: `Hoàn thành nhiệm vụ (+${mission.rewardPoints} điểm)`,
            en: `Mission completed (+${mission.rewardPoints} pts)`,
          },
          body: {
            vi: `Chúc mừng! Bạn đã hoàn tất "${mission.title.vi}" và nhận ngay +${mission.rewardPoints} điểm khả dụng.`,
            en: `Congrats! You completed "${mission.title.en}" and earned +${mission.rewardPoints} points.`,
          },
          badge: { vi: `+${mission.rewardPoints}đ`, en: `+${mission.rewardPoints} pts` },
        })

        completedNow.push(mission)
      }
    }
    return completedNow
  },

  dailyCheckin() {
    const today = todayIso()
    if (!Array.isArray(memberState.checkinDates)) {
      memberState.checkinDates = memberState.dailyCheckinDate ? [memberState.dailyCheckinDate] : []
    }
    if (memberState.dailyCheckinDate === today || memberState.checkinDates.includes(today)) {
      return { ok: false, already: true }
    }
    memberState.dailyCheckinDate = today
    if (!memberState.checkinDates.includes(today)) {
      memberState.checkinDates.push(today)
    }
    const checkinPoints = LOYALTY_RULES.dailyCheckinPoints
    const completedMissions = this.track(MISSION_TYPES.DAILY_CHECKIN, 1)
    if (!completedMissions.length) {
      appendLedgerEntry({
        type: LEDGER_TYPES.EARN,
        bucket: POINT_BUCKETS.AVAILABLE,
        points: checkinPoints,
        title: 'Điểm danh hằng ngày',
        detail: `Điểm danh ngày ${today}`,
      })
      logActivity(`Điểm danh hoạt động hằng ngày (+${checkinPoints} điểm)`)
    }
    return { ok: true, already: false, points: checkinPoints }
  },
}
