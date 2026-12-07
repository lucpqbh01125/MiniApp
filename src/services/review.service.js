import {
  APP_CONFIG,
  LEDGER_TYPES,
  LOYALTY_RULES,
  NOTIFICATION_CATEGORIES,
  POINT_BUCKETS,
  REVIEW_STATUS,
  ROUTE_PATHS,
} from '@/constants'
import { MISSION_TYPES } from '@/mocks'
import { appendLedgerEntry, logActivity, memberState, pushNotification } from '@/stores'
import { createId, getShortName, todayIso } from '@/utils'
import { ok, request, runWithMockAdapter } from './http.client'
import { missionService } from './mission.service'

export const reviewService = {
  list({ mineOnly = false, star = 0, productId = '', sort = 'newest' } = {}) {
    let list = memberState.reviews.filter((item) =>
      mineOnly ? item.mine : item.status === REVIEW_STATUS.APPROVED || item.mine,
    )
    if (star) list = list.filter((item) => item.rating === star)
    if (productId) list = list.filter((item) => item.productId === productId)

    if (sort === 'helpful') return [...list].sort((a, b) => b.helpful - a.helpful)
    if (sort === 'high') return [...list].sort((a, b) => b.rating - a.rating)
    return [...list].sort((a, b) => b.date.localeCompare(a.date))
  },

  listByProduct(productId) {
    return memberState.reviews.filter(
      (item) => item.productId === productId && (item.status === REVIEW_STATUS.APPROVED || item.mine),
    )
  },

  async submitReview({ productId, productName = '', rating, text, crop, usedDays, isNewProduct }) {
    return runWithMockAdapter(
      () => {
        const review = {
          id: createId('r'),
          productId,
          author: `${getShortName(memberState.user.name)} · Bạn`,
          crop,
          rating,
          date: todayIso(),
          text: text.trim(),
          helpful: 0,
          status: REVIEW_STATUS.APPROVED,
          mine: true,
          usedDays: Number(usedDays),
        }
        memberState.reviews.unshift(review)

        if (!Array.isArray(memberState.rewardedReviewProductIds)) {
          memberState.rewardedReviewProductIds = []
        }

        let awardedPoints = 0
        if (!memberState.rewardedReviewProductIds.includes(productId)) {
          awardedPoints = isNewProduct
            ? LOYALTY_RULES.newProductReviewPoints
            : LOYALTY_RULES.standardReviewPoints
          memberState.rewardedReviewProductIds.push(productId)
          appendLedgerEntry({
            type: LEDGER_TYPES.EARN,
            bucket: POINT_BUCKETS.AVAILABLE,
            points: awardedPoints,
            title: productName ? `Đánh giá: ${productName}` : 'Đánh giá sản phẩm',
            detail: isNewProduct
              ? `Sản phẩm mới · +${awardedPoints} điểm`
              : `Đánh giá thực tế ${rating}★ · +${awardedPoints} điểm`,
          })
          pushNotification({
            category: NOTIFICATION_CATEGORIES.POINTS,
            icon: 'star',
            tone: 'lg-gold',
            to: ROUTE_PATHS.REVIEWS,
            dedupeKey: `review-reward-${memberState.user.id}-${productId}`,
            title: {
              vi: `Nhận +${awardedPoints} điểm đánh giá sản phẩm`,
              en: `Earned +${awardedPoints} pts for product review`,
            },
            body: {
              vi: `Cảm ơn bạn đã chia sẻ đánh giá ${rating}★${productName ? ` cho "${productName}"` : ''}. Điểm đã cộng vào ví khả dụng.`,
              en: `Thanks for your ${rating}★ review! Points added to your available balance.`,
            },
            badge: { vi: `+${awardedPoints}đ`, en: `+${awardedPoints}` },
          })
        }

        logActivity(
          awardedPoints > 0
            ? `Đánh giá ${rating}★ sản phẩm (+${awardedPoints} điểm)`
            : `Gửi đánh giá ${rating}★ cho sản phẩm`,
        )
        missionService.track(MISSION_TYPES.INTERACT_CONTENT, 1)
        return ok({ review, rewardedPending: false, awardedPoints })
      },
      () =>
        request('/reviews', {
          method: 'POST',
          body: { productId, rating, text, crop, usedDays },
        }),
      APP_CONFIG.mockDelayMs.submit,
    )
  },

  voteHelpful(reviewId) {
    if (memberState.helpfulVoted.includes(reviewId)) return false
    const review = memberState.reviews.find((item) => item.id === reviewId)
    if (!review) return false
    review.helpful += 1
    memberState.helpfulVoted.push(reviewId)
    return true
  },
}
