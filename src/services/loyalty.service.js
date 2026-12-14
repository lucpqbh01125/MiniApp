import { LEDGER_FILTER_KEYS, POINT_BUCKETS } from '@/constants'
import { createLoyaltyRepository } from '@/repositories'
import { fail } from './http.client'

/**
 * Factory tạo LoyaltyService với Dependency Injection (DIP).
 * Service chỉ quản lý nghiệp vụ điều phối (idempotency guard, filter ledger)
 * và ủy quyền truy xuất dữ liệu/transport cho repository.
 */
export function createLoyaltyService(repository = createLoyaltyRepository()) {
  const inFlightKeys = new Set()

  return {
    getRewards() {
      return repository.getRewards()
    },

    getEarnWays() {
      return repository.getEarnWays()
    },

    getRewardStock(rewardId) {
      return repository.getRewardStock(rewardId)
    },

    filterLedger(filter = LEDGER_FILTER_KEYS.ALL) {
      const sorted = [...repository.getLedger()].reverse()
      if (filter === LEDGER_FILTER_KEYS.EARN) {
        return sorted.filter((entry) => entry.bucket === POINT_BUCKETS.AVAILABLE && entry.points > 0)
      }
      if (filter === LEDGER_FILTER_KEYS.SPEND) {
        return sorted.filter((entry) => entry.bucket === POINT_BUCKETS.AVAILABLE && entry.points < 0)
      }
      if (filter === LEDGER_FILTER_KEYS.PENDING) {
        return sorted.filter((entry) => entry.bucket === POINT_BUCKETS.PENDING)
      }
      return sorted
    },

    recordInvoicePurchase(invoiceAmount, invoiceCode = '') {
      return repository.recordInvoicePurchase(invoiceAmount, invoiceCode)
    },

    async redeemReward(reward, idempotencyKey) {
      if (inFlightKeys.has(idempotencyKey)) {
        return fail('Yêu cầu đang được xử lý.', 'DUPLICATE_REQUEST')
      }
      inFlightKeys.add(idempotencyKey)

      try {
        return await repository.redeemReward(reward, idempotencyKey)
      } finally {
        inFlightKeys.delete(idempotencyKey)
      }
    },
  }
}

export const loyaltyService = createLoyaltyService()
