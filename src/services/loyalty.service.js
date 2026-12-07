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
  resolveCurrentTier,
} from '@/utils'
import { fail, ok, request, runWithMockAdapter } from './http.client'

const inFlightKeys = new Set()

export const loyaltyService = {
  getRewards() {
    return REWARDS_MOCK
  },

  getEarnWays() {
    return EARN_WAYS
  },

  getRewardStock(rewardId) {
    return memberState.stock[rewardId] ?? 0
  },

  filterLedger(filter = 'all') {
    const sorted = [...memberState.ledger].reverse()
    if (filter === 'earn') return sorted.filter((l) => l.bucket === POINT_BUCKETS.AVAILABLE && l.points > 0)
    if (filter === 'spend') return sorted.filter((l) => l.bucket === POINT_BUCKETS.AVAILABLE && l.points < 0)
    if (filter === 'pending') return sorted.filter((l) => l.bucket === POINT_BUCKETS.PENDING)
    return sorted
  },

  /**
   * Ghi nhận 1 hóa đơn mua hàng: 10.000 VNĐ = 1 điểm cơ bản (tính trên tổng 1 hóa đơn / 1 lần mua),
   * tự động nhân hệ số hạng hội viên và cập nhật chi tiêu xét hạng.
   */
  recordInvoicePurchase(invoiceAmount, invoiceCode = '') {
    const tierBefore = currentTier.value
    const calc = calcInvoicePoints(invoiceAmount, tierBefore)
    if (calc.amount < calc.unit || calc.totalPoints <= 0) {
      return fail(
        `Hóa đơn tối thiểu ${calc.unit.toLocaleString('vi-VN')}đ để tích từ 1 điểm.`,
        'MIN_INVOICE_NOT_MET',
      )
    }

    const now = new Date()
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    const seq = String(Math.floor(100 + Math.random() * 899))
    const code = String(invoiceCode || '').trim() || `HĐ ${mm}${dd}-${seq}`
    const amountText = `${calc.amount.toLocaleString('vi-VN')}đ`

    const parts = [code, `Tổng ${amountText}`, `10.000đ = 1đ`, `Cơ bản +${calc.basePoints}`]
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

  /**
   * Đổi ưu đãi nguyên tử: chỉ sử dụng điểm khả dụng, kiểm tra tồn kho và chặn gửi trùng qua idempotencyKey.
   */
  async redeemReward(reward, idempotencyKey) {
    if (inFlightKeys.has(idempotencyKey)) {
      return fail('Yêu cầu đang được xử lý.', 'DUPLICATE_REQUEST')
    }
    inFlightKeys.add(idempotencyKey)

    try {
      return await runWithMockAdapter(
        () => {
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
        },
        () =>
          request('/loyalty/redeem', {
            method: 'POST',
            headers: { 'Idempotency-Key': idempotencyKey },
            body: { rewardId: reward.id },
          }),
        APP_CONFIG.mockDelayMs.redeem,
      )
    } finally {
      inFlightKeys.delete(idempotencyKey)
    }
  },
}
