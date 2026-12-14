import {
  APP_CONFIG,
  LEDGER_TYPES,
  LOYALTY_RULES,
  POINT_BUCKETS,
} from '@/constants'
import { appendLedgerEntry, logActivity, memberState } from '@/stores'
import { calcSurveyPoints, createId, currentMonthIso, todayIso } from '@/utils'
import { ok, request } from '@/services/http.client'
import { resolveAdapter, withMockDelay } from './dataSource.factory'

export function createMockMemberRepository(missionTracker) {
  return {
    async saveFarmSurvey(farmPayload, { includeSurveyReward = true } = {}) {
      return withMockDelay(APP_CONFIG.mockDelayMs.fast, () => {
        const rawArea = farmPayload?.area
        const hasArea = rawArea !== undefined && rawArea !== null && String(rawArea).trim() !== ''
        const parsedArea = hasArea ? Number(rawArea) : Number.NaN
        const sanitizedPayload = {
          ...farmPayload,
          area: Number.isFinite(parsedArea) && parsedArea >= 0 ? parsedArea : memberState.farm.area,
        }
        Object.assign(memberState.farm, sanitizedPayload)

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
      })
    },

    async submitCropReport(reportPayload) {
      return withMockDelay(APP_CONFIG.mockDelayMs.submit, () => {
        const month = currentMonthIso()
        const rewardedThisMonth = memberState.cropReports.filter(
          (reportItem) => reportItem.date.startsWith(month) && reportItem.rewarded,
        ).length
        const rewarded = rewardedThisMonth < LOYALTY_RULES.cropReportMonthlyCap
        const report = {
          ...reportPayload,
          id: createId('cr'),
          date: todayIso(),
          status: 'Chờ kỹ thuật viên phản hồi',
          rewarded,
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
        missionTracker?.onInteractContent?.()
        return ok({ report, rewarded })
      })
    },
  }
}

export function createHttpMemberRepository(httpClient = request) {
  return {
    saveFarmSurvey(farmPayload) {
      return httpClient('/member/farm-survey', { method: 'PUT', body: farmPayload })
    },
    submitCropReport(reportPayload) {
      return httpClient('/member/crop-reports', { method: 'POST', body: reportPayload })
    },
  }
}

export function createMemberRepository(missionTracker, useMock = APP_CONFIG.useMockApi) {
  return resolveAdapter(
    {
      mock: createMockMemberRepository(missionTracker),
      http: createHttpMemberRepository(),
    },
    useMock,
  )
}
