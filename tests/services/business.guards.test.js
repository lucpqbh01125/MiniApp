import { beforeEach, describe, expect, it } from 'vitest'
import { LEDGER_TYPES, LOYALTY_RULES, POINT_BUCKETS } from '@/constants'
import { loyaltyService } from '@/services/loyalty.service'
import { memberService } from '@/services/member.service'
import { missionService } from '@/services/mission.service'
import {
  activeUserId,
  allDemoUsers,
  appendLedgerEntry,
  availablePoints,
  chatbotState,
  memberState,
  resetMemberState,
  switchDemoUser,
} from '@/stores'
import { getShortName } from '@/utils'

describe('Business guards & store consistency', () => {
  beforeEach(() => {
    resetMemberState()
  })

  it('prevents farming pending points on repeated farm survey submissions', async () => {
    const basicPayload = {
      crop: 'Sầu riêng',
      area: '3.5',
      province: 'Đắk Lắk',
      stage: 'Kiến thiết',
      nextPurchase: '',
      needs: ['Phân hữu cơ'],
      agreePhoto: false,
    }

    const first = await memberService.saveFarmSurvey(basicPayload)
    expect(first.ok).toBe(true)
    expect(first.data.points).toBe(LOYALTY_RULES.surveyBasicPoints)
    expect(typeof memberState.farm.area).toBe('number')

    // Gửi lại mức cơ bản -> không cộng trùng điểm
    const repeatBasic = await memberService.saveFarmSurvey(basicPayload)
    expect(repeatBasic.data.points).toBe(0)

    // Nâng cấp lên khảo sát đầy đủ -> chỉ cộng đúng phần chênh lệch (30 - 15 = 15)
    const upgradeFull = await memberService.saveFarmSurvey({
      ...basicPayload,
      needs: ['Phân hữu cơ', 'Vi lượng', 'Sinh học'],
      nextPurchase: '2026-12',
      agreePhoto: true,
    })
    expect(upgradeFull.data.points).toBe(LOYALTY_RULES.surveyFullPoints - LOYALTY_RULES.surveyBasicPoints)

    // Gửi lại sau khi đã full -> 0 điểm
    const repeatFull = await memberService.saveFarmSurvey({
      ...basicPayload,
      needs: ['Phân hữu cơ', 'Vi lượng', 'Sinh học'],
      nextPurchase: '2026-12',
      agreePhoto: true,
    })
    expect(repeatFull.data.points).toBe(0)
  })

  it('blocks duplicate daily check-in on the same day', () => {
    const first = missionService.dailyCheckin()
    expect(first.ok).toBe(true)
    const second = missionService.dailyCheckin()
    expect(second.ok).toBe(false)
    expect(second.already).toBe(true)
  })

  it('prevents double-redeem with identical idempotencyKey', async () => {
    const reward = loyaltyService.getRewards()[0]
    memberState.stock[reward.id] = 5
    if (availablePoints.value < reward.points) {
      appendLedgerEntry({
        type: LEDGER_TYPES.EARN,
        bucket: POINT_BUCKETS.AVAILABLE,
        points: reward.points - availablePoints.value + 50,
        title: 'Test top-up',
        detail: 'Ensure deterministic balance',
      })
    }
    const [r1, r2] = await Promise.all([
      loyaltyService.redeemReward(reward, 'idem-fixed-key'),
      loyaltyService.redeemReward(reward, 'idem-fixed-key'),
    ])
    expect([r1.ok, r2.ok].filter(Boolean)).toHaveLength(1)
    const rejected = r1.ok ? r2 : r1
    expect(rejected.error.code).toBe('DUPLICATE_REQUEST')
  })

  it('hydrates new demo user name before generating chatbot welcome message', () => {
    const otherUser = allDemoUsers.find((u) => u.id !== activeUserId.value)
    expect(otherUser).toBeTruthy()
    switchDemoUser(otherUser.id)

    const expectedShortName = getShortName(otherUser.user.name)
    const welcomeText = chatbotState.messages[0]?.text?.vi || ''
    expect(welcomeText).toContain(expectedShortName)
  })
})
