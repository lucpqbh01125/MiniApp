import {
  APP_CONFIG,
  APP_LIMITS,
  LEDGER_TYPES,
  LOYALTY_RULES,
  NOTIFICATION_CATEGORIES,
  POINT_BUCKETS,
  ROUTE_PATHS,
} from '@/constants'
import { findDemoUserByCode, MISSION_TYPES } from '@/mocks'
import {
  appendLedgerEntry,
  logActivity,
  memberState,
  pushNotification,
  resetMemberState,
} from '@/stores'
import { calcSurveyPoints, createId, currentMonthIso, todayIso } from '@/utils'
import { fail, ok, request, runWithMockAdapter } from './http.client'
import { missionService } from './mission.service'

export const memberService = {
  updateProfile({ name, age, bio, avatar }) {
    const cleanName = String(name || '').trim()
    if (!cleanName) return fail('Vui lòng nhập tên hiển thị.', 'NAME_REQUIRED')

    const prevAvatar = memberState.user.avatar
    memberState.user.name = cleanName
    if (age !== undefined && age !== '') {
      const parsedAge = Number(age) || APP_LIMITS.profileAgeDefault
      memberState.user.age = Math.max(APP_LIMITS.profileAgeMin, Math.min(APP_LIMITS.profileAgeMax, parsedAge))
    }
    if (bio !== undefined) memberState.user.bio = String(bio).trim()
    if (avatar !== undefined) memberState.user.avatar = avatar

    logActivity('Cập nhật thông tin hồ sơ cá nhân')
    missionService.track(MISSION_TYPES.COMPLETE_PROFILE, 1)
    if (avatar && avatar !== prevAvatar) {
      logActivity('Cập nhật ảnh đại diện mới')
      missionService.track(MISSION_TYPES.UPDATE_AVATAR, 1)
    }
    return ok({ user: memberState.user })
  },

  /**
   * Simulates scanning / entering another user's QR referral code with strict anti-duplicate protection.
   */
  claimReferralCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase()
    if (!code) return fail('Vui lòng nhập hoặc quét mã giới thiệu.', 'EMPTY_CODE')

    if (code === String(memberState.referral?.code || '').toUpperCase()) {
      return fail('Không thể tự quét mã giới thiệu của chính mình.', 'SELF_REFERRAL')
    }

    const claimed = memberState.referral.claimedCodes || []
    if (claimed.includes(code)) {
      return fail('Mã giới thiệu này đã được xác nhận trước đó (không cộng trùng).', 'ALREADY_CLAIMED')
    }

    const matched = findDemoUserByCode(code)
    if (!matched) {
      return fail('Không tìm thấy mã thành viên hợp lệ (ví dụ: VNM-MAI419).', 'CODE_NOT_FOUND')
    }

    if (!memberState.referral.claimedCodes) memberState.referral.claimedCodes = []
    memberState.referral.claimedCodes.push(code)

    if (!memberState.user.referredBy) {
      memberState.user.referredBy = {
        id: matched.id,
        name: matched.user.name,
        code: matched.user.referralCode,
      }
    }

    const bonusPoints = LOYALTY_RULES.referralInviterPoints
    const existsInInvited = memberState.referral.invited.some((invitedMember) => invitedMember.name === matched.user.name)
    if (!existsInInvited) {
      memberState.referral.invited.unshift({
        name: matched.user.name,
        status: `Đã xác nhận qua QR (+${bonusPoints} điểm)`,
        date: todayIso(),
      })
    }

    appendLedgerEntry({
      type: LEDGER_TYPES.EARN,
      bucket: POINT_BUCKETS.AVAILABLE,
      points: bonusPoints,
      title: `Kết nối QR với ${matched.user.name}`,
      detail: `Mã ${code} · Xác nhận thành công +${bonusPoints} điểm`,
    })

    logActivity(`Quét mã QR giới thiệu của ${matched.user.name} (+${bonusPoints} điểm)`)

    pushNotification({
      category: NOTIFICATION_CATEGORIES.REFERRAL,
      icon: 'qr',
      tone: 'lg-indigo',
      to: ROUTE_PATHS.REFERRAL,
      dedupeKey: `qr-claim-${memberState.user.id}-${code}`,
      title: {
        vi: `Xác nhận mã giới thiệu thành công (+${bonusPoints}đ)`,
        en: `Referral code verified (+${bonusPoints} pts)`,
      },
      body: {
        vi: `Bạn đã kết nối với nhà vườn ${matched.user.name} (${code}) và nhận ngay +${bonusPoints} điểm.`,
        en: `Connected with grower ${matched.user.name} (${code}) and earned +${bonusPoints} points.`,
      },
      badge: { vi: `+${bonusPoints}đ`, en: `+${bonusPoints} pts` },
    })

    missionService.track(MISSION_TYPES.SCAN_QR, 1)
    missionService.track(MISSION_TYPES.REFER_FRIEND, 1)

    return ok({ targetUser: matched.user, points: bonusPoints })
  },

  async saveFarmSurvey(farmPayload, { includeSurveyReward = true } = {}) {
    return runWithMockAdapter(
      () => {
        const sanitizedPayload = {
          ...farmPayload,
          area: Number.isFinite(Number(farmPayload?.area)) ? Number(farmPayload.area) : memberState.farm.area,
        }
        Object.assign(memberState.farm, sanitizedPayload)

        // Chỉ thưởng điểm chênh lệch giữa mức khảo sát hiện tại và mức đã thưởng trước đó (chống bấm lưu lặp để farm điểm)
        const targetPoints = includeSurveyReward ? calcSurveyPoints(sanitizedPayload) : 0
        const alreadyAwarded = Number(memberState.surveyRewardedPoints) || 0
        const points = Math.max(0, targetPoints - alreadyAwarded)

        if (points > 0) {
          memberState.surveyRewardedPoints = alreadyAwarded + points
          appendLedgerEntry({
            type: LEDGER_TYPES.EARN,
            bucket: POINT_BUCKETS.PENDING,
            points,
            title: 'Khảo sát nhu cầu mùa vụ',
            detail: 'Chờ hết hạn đổi trả của hóa đơn gần nhất',
          })
          logActivity(`Lưu khảo sát vườn ${sanitizedPayload.crop} (+${points} điểm chờ)`)
        } else {
          logActivity(`Cập nhật thông tin vườn ${sanitizedPayload.crop}`)
        }
        return ok({ points, alreadyAwarded: points === 0 && alreadyAwarded > 0 })
      },
      () => request('/member/farm-survey', { method: 'PUT', body: farmPayload }),
      APP_CONFIG.mockDelayMs.fast,
    )
  },

  async submitCropReport(reportPayload) {
    return runWithMockAdapter(
      () => {
        const month = currentMonthIso()
        const rewardedThisMonth = memberState.cropReports.filter(
          (reportItem) => reportItem.date.startsWith(month) && reportItem.rewarded,
        ).length
        const rewarded = rewardedThisMonth < LOYALTY_RULES.cropReportMonthlyCap
        const report = {
          id: createId('cr'),
          date: todayIso(),
          status: 'Chờ kỹ thuật viên phản hồi',
          rewarded,
          ...reportPayload,
        }
        memberState.cropReports.unshift(report)

        if (rewarded) {
          appendLedgerEntry({
            type: LEDGER_TYPES.EARN,
            bucket: POINT_BUCKETS.PENDING,
            points: LOYALTY_RULES.cropReportPoints,
            title: 'Báo cáo tình trạng cây',
            detail: 'Chờ kỹ thuật viên duyệt',
          })
        }
        logActivity(`Gửi báo cáo tình trạng cây ${reportPayload.crop}`)
        missionService.track(MISSION_TYPES.INTERACT_CONTENT, 1)
        return ok({ report, rewarded })
      },
      () => request('/member/crop-reports', { method: 'POST', body: reportPayload }),
      APP_CONFIG.mockDelayMs.submit,
    )
  },

  addReferralInvite(name) {
    const cleanName = String(name || '').trim()
    if (!cleanName) return false
    memberState.referral.invited.unshift({
      name: cleanName,
      status: 'Đã gửi lời mời',
      date: todayIso(),
    })
    logActivity(`Gửi lời mời giới thiệu đến ${cleanName}`)
    missionService.track(MISSION_TYPES.REFER_FRIEND, 1)
    return true
  },

  toggleFavorite(productId) {
    const favoriteIndex = memberState.favorites.indexOf(productId)
    if (favoriteIndex >= 0) {
      memberState.favorites.splice(favoriteIndex, 1)
      return false
    }
    memberState.favorites.push(productId)
    return true
  },

  isFavorite(productId) {
    return memberState.favorites.includes(productId)
  },

  resetDemo() {
    resetMemberState()
  },
}
