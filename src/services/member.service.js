import {
  APP_LIMITS,
  LEDGER_TYPES,
  LOYALTY_RULES,
  NOTIFICATION_CATEGORIES,
  POINT_BUCKETS,
  ROUTE_PATHS,
} from '@/constants'
import { findDemoUserByCode, MISSION_TYPES } from '@/mocks'
import { createMemberRepository } from '@/repositories'
import {
  appendLedgerEntry,
  logActivity,
  memberState,
  pushNotification,
  resetMemberState,
} from '@/stores'
import { createId, todayIso } from '@/utils'
import { fail, ok } from './http.client'
import { missionService } from './mission.service'

/**
 * Factory tạo MemberService với Dependency Injection (DIP).
 */
export function createMemberService(
  repository = createMemberRepository({
    onInteractContent: () => missionService.track(MISSION_TYPES.INTERACT_CONTENT, 1),
  }),
) {
  return {
    updateProfile({ name, age, bio, avatar }) {
      const cleanName = String(name || '').trim()
      if (!cleanName) return fail('Vui lòng nhập tên hiển thị.', 'NAME_REQUIRED')

      const prevAvatar = memberState.user.avatar
      memberState.user.name = cleanName
      if (age !== undefined && age !== null && String(age).trim() !== '') {
        const parsedAge = Number(age)
        if (Number.isFinite(parsedAge)) {
          memberState.user.age = Math.max(
            APP_LIMITS.profileAgeMin,
            Math.min(APP_LIMITS.profileAgeMax, Math.round(parsedAge)),
          )
        }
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
      const existsInInvited = memberState.referral.invited.some(
        (invitedMember) => invitedMember.name === matched.user.name,
      )
      if (!existsInInvited) {
        memberState.referral.invited.unshift({
          id: createId('inv'),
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

    saveFarmSurvey(farmPayload, options = {}) {
      return repository.saveFarmSurvey(farmPayload, options)
    },

    submitCropReport(reportPayload) {
      return repository.submitCropReport(reportPayload)
    },

    addReferralInvite(name) {
      const cleanName = String(name || '').trim()
      if (!cleanName) return false
      memberState.referral.invited.unshift({
        id: createId('inv'),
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
}

export const memberService = createMemberService()
