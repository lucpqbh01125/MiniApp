import { REVIEW_SORT_KEYS, REVIEW_STATUS } from '@/constants'
import { MISSION_TYPES } from '@/mocks'
import { createReviewRepository } from '@/repositories'
import { memberState } from '@/stores'
import { missionService } from './mission.service'

/**
 * Factory tạo ReviewService với Dependency Injection (DIP).
 */
export function createReviewService(
  repository = createReviewRepository({
    onInteractContent: () => missionService.track(MISSION_TYPES.INTERACT_CONTENT, 1),
  }),
) {
  return {
    list({ mineOnly = false, star = 0, productId = '', sort = REVIEW_SORT_KEYS.NEWEST } = {}) {
      let list = memberState.reviews.filter((item) =>
        mineOnly ? item.mine : item.status === REVIEW_STATUS.APPROVED || item.mine,
      )
      if (star) list = list.filter((item) => Number(item.rating) === Number(star))
      if (productId) list = list.filter((item) => item.productId === productId)

      if (sort === REVIEW_SORT_KEYS.HELPFUL) return [...list].sort((first, second) => second.helpful - first.helpful)
      if (sort === REVIEW_SORT_KEYS.HIGH) return [...list].sort((first, second) => second.rating - first.rating)
      return [...list].sort((first, second) => second.date.localeCompare(first.date))
    },

    listByProduct(productId) {
      return memberState.reviews.filter(
        (item) => item.productId === productId && (item.status === REVIEW_STATUS.APPROVED || item.mine),
      )
    },

    submitReview(payload) {
      return repository.submitReview(payload)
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
}

export const reviewService = createReviewService()
