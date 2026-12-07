import { describe, expect, it } from 'vitest'
import { LOYALTY_RULES, LOYALTY_TIERS, POINT_BUCKETS, REVIEW_STATUS } from '@/constants'
import {
  calcInvoicePoints,
  calcReviewStats,
  calcSurveyPoints,
  isFullSurvey,
  resolveCurrentTier,
  resolveNextTier,
  sumEarnedPoints,
  sumLedgerByBucket,
  sumSpentPoints,
} from '@/utils/loyalty.util'

describe('Loyalty calculation utilities', () => {
  it('converts invoice amount at 10,000 VND = 1 base point with floor & tier multiplier', () => {
    const standard = LOYALTY_TIERS[0]
    const silver = LOYALTY_TIERS[1]
    const gold = LOYALTY_TIERS[2]

    expect(calcInvoicePoints(9_999, standard).totalPoints).toBe(0)
    expect(calcInvoicePoints(10_000, standard).totalPoints).toBe(1)

    const resSilver = calcInvoicePoints(255_000, silver)
    expect(resSilver.basePoints).toBe(25)
    expect(resSilver.remainderVnd).toBe(5_000)
    expect(resSilver.totalPoints).toBe(Math.floor(25 * silver.multiplierValue))

    const resGold = calcInvoicePoints(1_000_000, gold)
    expect(resGold.basePoints).toBe(100)
    expect(resGold.totalPoints).toBe(120)
    expect(resGold.tierBonus).toBe(20)
  })

  it('resolves current and next tiers across threshold boundaries', () => {
    const [baseTier, silverTier, goldTier] = LOYALTY_TIERS
    expect(resolveCurrentTier(0).code).toBe(baseTier.code)
    expect(resolveNextTier(0).code).toBe(silverTier.code)

    expect(resolveCurrentTier(silverTier.min - 1).code).toBe(baseTier.code)
    expect(resolveCurrentTier(silverTier.min).code).toBe(silverTier.code)
    expect(resolveNextTier(silverTier.min).code).toBe(goldTier.code)

    expect(resolveCurrentTier(goldTier.min).code).toBe(goldTier.code)
    expect(resolveNextTier(goldTier.min)).toBeNull()
  })

  it('computes survey reward level accurately', () => {
    const basicFarm = { needs: ['Phân bón'], nextPurchase: '', agreePhoto: false }
    const fullFarm = { needs: ['A', 'B', 'C'], nextPurchase: '2026-12', agreePhoto: true }

    expect(isFullSurvey(basicFarm)).toBe(false)
    expect(calcSurveyPoints(basicFarm)).toBe(LOYALTY_RULES.surveyBasicPoints)
    expect(isFullSurvey(fullFarm)).toBe(true)
    expect(calcSurveyPoints(fullFarm)).toBe(LOYALTY_RULES.surveyFullPoints)
  })

  it('aggregates ledger buckets and review statistics safely', () => {
    const ledger = [
      { bucket: POINT_BUCKETS.AVAILABLE, points: 50 },
      { bucket: POINT_BUCKETS.AVAILABLE, points: -20 },
      { bucket: POINT_BUCKETS.PENDING, points: 30 },
    ]
    expect(sumLedgerByBucket(ledger, POINT_BUCKETS.AVAILABLE)).toBe(30)
    expect(sumEarnedPoints(ledger, POINT_BUCKETS.AVAILABLE)).toBe(50)
    expect(sumSpentPoints(ledger, POINT_BUCKETS.AVAILABLE)).toBe(20)
    expect(sumLedgerByBucket(ledger, POINT_BUCKETS.PENDING)).toBe(30)

    const stats = calcReviewStats([
      { productId: 'npk-16', status: REVIEW_STATUS.APPROVED, rating: 5 },
      { productId: 'npk-16', status: REVIEW_STATUS.APPROVED, rating: 4 },
      { productId: 'npk-16', status: REVIEW_STATUS.PENDING, rating: 1 },
    ], 'npk-16')
    expect(stats.count).toBe(2)
    expect(stats.avg).toBe(4.5)
  })
})
