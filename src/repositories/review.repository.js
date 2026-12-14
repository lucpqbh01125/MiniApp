import {
  APP_CONFIG,
  LEDGER_TYPES,
  LOYALTY_RULES,
  NOTIFICATION_CATEGORIES,
  POINT_BUCKETS,
  REVIEW_STATUS,
  ROUTE_PATHS,
} from '@/constants'
import { appendLedgerEntry, logActivity, memberState, pushNotification } from '@/stores'
import { createId, getShortName, todayIso } from '@/utils'
import { ok, request } from '@/services/http.client'
import { resolveAdapter, withMockDelay } from './dataSource.factory'

export function createMockReviewRepository(missionTracker) {
  return {
    async submitReview({ productId, productName = '', rating, text, crop, usedDays, isNewProduct }) {
      return withMockDelay(APP_CONFIG.mockDelayMs.submit, () => {
        const review = {
          id: createId('r'),
          productId,
          author: `${getShortName(memberState.user.name)} · Bạn`,
          crop,
          rating,
          date: todayIso(),
          text: String(text ?? '').trim(),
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
            title: `Đánh giá sản phẩm${productName ? ` ${productName}` : ''}`,
            detail: isNewProduct
              ? 'Sản phẩm mới · Cộng điểm khả dụng'
              : 'Đánh giá thực tế · Cộng điểm khả dụng',
          })

          pushNotification({
            category: NOTIFICATION_CATEGORIES.POINTS,
            icon: 'star',
            tone: 'lg-gold',
            to: ROUTE_PATHS.POINTS,
            dedupeKey: `review-reward-${memberState.user.id}-${productId}`,
            title: {
              vi: `Cộng +${awardedPoints} điểm đánh giá sản phẩm`,
              en: `+${awardedPoints} pts for product review`,
            },
            body: {
              vi: `Cảm ơn bạn đã chia sẻ trải nghiệm thực tế${productName ? ` về ${productName}` : ''}. Điểm đã sẵn sàng dùng ngay!`,
              en: `Thank you for reviewing${productName ? ` ${productName}` : ''}. Points are ready to use!`,
            },
            badge: { vi: `+${awardedPoints}đ`, en: `+${awardedPoints} pts` },
          })
        }

        logActivity(
          `Gửi đánh giá ${rating}★${productName ? ` cho ${productName}` : ''}${awardedPoints ? ` (+${awardedPoints} điểm)` : ''}`,
        )
        missionTracker?.onInteractContent?.()
        return ok({ review, rewardedPending: false, awardedPoints })
      })
    },
  }
}

export function createHttpReviewRepository(httpClient = request) {
  return {
    submitReview({ productId, rating, text, crop, usedDays }) {
      return httpClient('/reviews', {
        method: 'POST',
        body: { productId, rating, text: String(text ?? '').trim(), crop, usedDays },
      })
    },
  }
}

export function createReviewRepository(missionTracker, useMock = APP_CONFIG.useMockApi) {
  return resolveAdapter(
    {
      mock: createMockReviewRepository(missionTracker),
      http: createHttpReviewRepository(),
    },
    useMock,
  )
}
