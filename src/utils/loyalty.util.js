import { LOYALTY_RULES, LOYALTY_TIERS, REVIEW_STATUS } from '@/constants'

export function sumLedgerByBucket(ledger, bucket) {
  if (!Array.isArray(ledger)) return 0
  return ledger
    .filter((entry) => entry?.bucket === bucket)
    .reduce((total, entry) => total + (Number(entry.points) || 0), 0)
}

export function sumEarnedPoints(ledger, bucket) {
  if (!Array.isArray(ledger)) return 0
  return ledger
    .filter((entry) => entry?.bucket === bucket && Number(entry.points) > 0)
    .reduce((total, entry) => total + Number(entry.points), 0)
}

export function sumSpentPoints(ledger, bucket) {
  if (!Array.isArray(ledger)) return 0
  return ledger
    .filter((entry) => entry?.bucket === bucket && Number(entry.points) < 0)
    .reduce((total, entry) => total + Math.abs(Number(entry.points)), 0)
}

export function resolveCurrentTier(qualifyingSpend) {
  const spend = Math.max(0, Number(qualifyingSpend) || 0)
  return [...LOYALTY_TIERS].reverse().find((tier) => spend >= tier.min) || LOYALTY_TIERS[0]
}

export function resolveNextTier(qualifyingSpend) {
  const spend = Math.max(0, Number(qualifyingSpend) || 0)
  return LOYALTY_TIERS.find((tier) => tier.min > spend) || null
}

export function calcTierProgressPercent(qualifyingSpend) {
  const maxTier = LOYALTY_TIERS[LOYALTY_TIERS.length - 1]
  if (!maxTier?.min) return 100
  const spend = Math.max(0, Number(qualifyingSpend) || 0)
  return Math.min(100, Math.round((spend / maxTier.min) * 100))
}

/**
 * Quy đổi điểm theo tổng giá trị 1 hóa đơn / 1 lần mua:
 * Cứ mỗi 10.000 VNĐ = 1 điểm cơ bản (làm tròn xuống theo từng hóa đơn, phần lẻ không cộng dồn),
 * sau đó nhân hệ số hạng hội viên hiện tại (×1,0 / ×1,1 / ×1,2).
 */
export function calcInvoicePoints(invoiceAmount, tier = LOYALTY_TIERS[0]) {
  const unit = LOYALTY_RULES.spendPerPoint || 10_000
  const rawNum = Number(invoiceAmount)
  const amount = Number.isFinite(rawNum) ? Math.max(0, Math.floor(rawNum)) : 0
  const basePoints = Math.floor(amount / unit)
  const multiplierValue = Number.isFinite(Number(tier?.multiplierValue)) && Number(tier?.multiplierValue) > 0
    ? Number(tier.multiplierValue)
    : 1
  const totalPoints = Math.floor(basePoints * multiplierValue)
  const tierBonus = Math.max(0, totalPoints - basePoints)
  const remainderVnd = amount % unit
  return {
    amount,
    unit,
    basePoints,
    tierBonus,
    totalPoints,
    multiplierValue,
    remainderVnd,
  }
}

export function isFullSurvey(farm) {
  return Boolean(
    (farm?.needs?.length || 0) >= LOYALTY_RULES.surveyMinNeedsForFull &&
    farm?.nextPurchase &&
    farm?.agreePhoto,
  )
}

export function calcSurveyPoints(farm) {
  return isFullSurvey(farm) ? LOYALTY_RULES.surveyFullPoints : LOYALTY_RULES.surveyBasicPoints
}

export function calcReviewStats(reviews, productId = null) {
  const reviewList = Array.isArray(reviews) ? reviews : []
  const approvedReviews = reviewList.filter(
    (review) => review?.status === REVIEW_STATUS.APPROVED && (!productId || review.productId === productId),
  )
  const count = approvedReviews.length
  const avg = count
    ? approvedReviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / count
    : 0
  const breakdown = [5, 4, 3, 2, 1].map((star) => {
    const matchedCount = approvedReviews.filter((review) => Number(review.rating) === star).length
    return { star, count: matchedCount, percent: count ? Math.round((matchedCount / count) * 100) : 0 }
  })
  return { count, avg, breakdown }
}
