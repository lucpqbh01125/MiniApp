import {
  APP_CONFIG,
  EARN_WAYS,
  LEDGER_TYPES,
  LOYALTY_RULES,
  POINT_BUCKETS,
  VOUCHER_SOURCE,
  VOUCHER_STATUS,
} from '@/constants'
import { REWARDS_MOCK } from '@/mocks'
import {
  appendLedgerEntry,
  availablePoints,
  currentTier,
  logActivity,
  memberState,
} from '@/stores'
import {
  addDaysIso,
  calcInvoicePoints,
  createId,
  createVoucherCode,
  formatCurrency,
  resolveCurrentTier,
} from '@/utils'
import { fail, ok, request } from '@/services/http.client'
import { resolveAdapter, withMockDelay } from './dataSource.factory'

/**
 * Contract Repository cho Loyalty (Rewards, Stock, Ledger, Invoice, Redeem).
 * Cả Mock và HTTP implementation đều tuân thủ cùng interface (LSP).
 */
export function createMockLoyaltyRepository() {
  return {
    getRewards() {
      return REWARDS_MOCK
    },

    getEarnWays() {
      return EARN_WAYS
    },

    getRewardStock(rewardId) {
      return memberState.stock[rewardId] ?? 0
    },

    getLedger() {
      return [...memberState.ledger]
    },

    recordInvoicePurchase(invoiceAmount, invoiceCode = '') {
      const tierBefore = currentTier.value
      const calc = calcInvoicePoints(invoiceAmount, tierBefore)
      if (calc.amount < calc.unit || calc.totalPoints <= 0) {
        return fail(
          `Hóa đơn tối thiểu ${formatCurrency(calc.unit)} để tích từ 1 điểm.`,
          'MIN_INVOICE_NOT_MET',
        )
      }

      const now = new Date()
      const monthPadded = String(now.getMonth() + 1).padStart(2, '0')
      const dayPadded = String(now.getDate()).padStart(2, '0')
      const randomSequence = String(Math.floor(100 + Math.random() * 899))
      const code = String(invoiceCode || '').trim() || `HĐ ${monthPadded}${dayPadded}-${randomSequence}`
      const amountText = formatCurrency(calc.amount)

      const parts = [
        code,
        `Tổng ${amountText}`,
        `${formatCurrency(calc.unit)} = 1 điểm`,
        `Cơ bản +${calc.basePoints}`,
      ]
      if (calc.tierBonus > 0) {
        parts.push(`Hệ số ${tierBefore.multiplier} (+${calc.tierBonus})`)
      }

      appendLedgerEntry({
        type: LEDGER_TYPES.EARN,
        bucket: POINT_BUCKETS.AVAILABLE,
        points: calc.totalPoints,
        title: 'Mua hàng tại cửa hàng',
        detail: parts.join(' · '),
      })

      memberState.user.qualifyingSpend = (memberState.user.qualifyingSpend || 0) + calc.amount
      const tierAfter = resolveCurrentTier(memberState.user.qualifyingSpend)
      let upgradeBonus = 0

      if (tierBefore.code !== 'gold' && tierAfter.code === 'gold') {
        upgradeBonus = LOYALTY_RULES.tierUpgradeGoldBonus
        appendLedgerEntry({
          type: LEDGER_TYPES.EARN,
          bucket: POINT_BUCKETS.AVAILABLE,
          points: upgradeBonus,
          title: 'Thưởng lên hạng Vàng',
          detail: `Đạt mốc 10 triệu chi tiêu 3 tháng · +${upgradeBonus} điểm`,
        })
      }

      logActivity(`Tích +${calc.totalPoints} điểm từ hóa đơn ${code} (${amountText})`)

      return ok({
        code,
        ...calc,
        upgradeBonus,
        upgradedTier: tierAfter.code !== tierBefore.code ? tierAfter : null,
      })
    },

    async redeemReward(reward, _idempotencyKey) {
      return withMockDelay(APP_CONFIG.mockDelayMs.redeem, () => {
        const remaining = memberState.stock[reward.id] ?? 0
        if (remaining <= 0) {
          return fail('Ưu đãi đã hết lượt trong đợt này.', 'OUT_OF_STOCK')
        }
        if (availablePoints.value < reward.points) {
          return fail(
            `Bạn cần thêm ${reward.points - availablePoints.value} điểm khả dụng.`,
            'INSUFFICIENT_POINTS',
          )
        }

        const code = createVoucherCode(reward.id)
        const expires = addDaysIso(reward.validDays)

        appendLedgerEntry({
          type: LEDGER_TYPES.REDEEM,
          bucket: POINT_BUCKETS.AVAILABLE,
          points: -reward.points,
          title: `Đổi ${String(reward?.title || '').toLowerCase()}`,
          detail: `Mã ${code}`,
        })

        const voucher = {
          id: createId('cv'),
          title: reward.title,
          source: VOUCHER_SOURCE.REDEEM,
          code,
          status: VOUCHER_STATUS.AVAILABLE,
          expires,
          desc: reward.desc,
          points: reward.points,
        }

        memberState.myVouchers.unshift(voucher)
        memberState.stock[reward.id] = remaining - 1

        return ok({ code, voucher })
      })
    },
  }
}

export function createHttpLoyaltyRepository(httpClient = request) {
  const mockFallback = createMockLoyaltyRepository()
  return {
    getRewards: () => mockFallback.getRewards(),
    getEarnWays: () => mockFallback.getEarnWays(),
    getRewardStock: (rewardId) => mockFallback.getRewardStock(rewardId),
    getLedger: () => mockFallback.getLedger(),
    recordInvoicePurchase: (amount, code) => mockFallback.recordInvoicePurchase(amount, code),
    redeemReward(reward, idempotencyKey) {
      return httpClient('/loyalty/redeem', {
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body: { rewardId: reward.id },
      })
    },
  }
}

export function createLoyaltyRepository(useMock = APP_CONFIG.useMockApi) {
  return resolveAdapter(
    {
      mock: createMockLoyaltyRepository(),
      http: createHttpLoyaltyRepository(),
    },
    useMock,
  )
}
