import { describe, expect, it, vi } from 'vitest'
import { POINT_BUCKETS } from '@/constants'
import { createLoyaltyService } from '@/services/loyalty.service'

describe('createLoyaltyService Dependency Injection (DIP/LSP)', () => {
  it('delegates data operations to an injected custom repository', async () => {
    const fakeRepo = {
      getRewards: vi.fn(() => [{ id: 'r1', title: 'Test Reward', points: 100 }]),
      getEarnWays: vi.fn(() => []),
      getRewardStock: vi.fn(() => 9),
      getLedger: vi.fn(() => [
        { id: '1', bucket: POINT_BUCKETS.AVAILABLE, points: 50 },
        { id: '2', bucket: POINT_BUCKETS.AVAILABLE, points: -20 },
        { id: '3', bucket: POINT_BUCKETS.PENDING, points: 30 },
      ]),
      recordInvoicePurchase: vi.fn(() => ({ ok: true, data: { totalPoints: 10 }, error: null })),
      redeemReward: vi.fn(async (reward, key) => ({
        ok: true,
        data: { code: `CODE-${reward.id}-${key}` },
        error: null,
      })),
    }

    const service = createLoyaltyService(fakeRepo)

    expect(service.getRewards()).toHaveLength(1)
    expect(service.getRewardStock('r1')).toBe(9)
    expect(service.filterLedger('earn')).toHaveLength(1)
    expect(service.filterLedger('spend')).toHaveLength(1)
    expect(service.filterLedger('pending')).toHaveLength(1)

    const res = await service.redeemReward({ id: 'r1' }, 'idem-1')
    expect(res.ok).toBe(true)
    expect(res.data.code).toBe('CODE-r1-idem-1')
    expect(fakeRepo.redeemReward).toHaveBeenCalledTimes(1)
  })

  it('enforces in-flight idempotency regardless of repository implementation', async () => {
    let release
    const slowRepo = {
      getRewards: () => [],
      getEarnWays: () => [],
      getRewardStock: () => 1,
      getLedger: () => [],
      recordInvoicePurchase: () => ({ ok: true }),
      redeemReward: vi.fn(
        () =>
          new Promise((resolve) => {
            release = () => resolve({ ok: true, data: { code: 'OK' }, error: null })
          }),
      ),
    }

    const service = createLoyaltyService(slowRepo)
    const p1 = service.redeemReward({ id: 'r1' }, 'same-key')
    const p2 = service.redeemReward({ id: 'r1' }, 'same-key')

    const r2 = await p2
    expect(r2.ok).toBe(false)
    expect(r2.error.code).toBe('DUPLICATE_REQUEST')

    release()
    const r1 = await p1
    expect(r1.ok).toBe(true)
    expect(slowRepo.redeemReward).toHaveBeenCalledTimes(1)
  })
})
