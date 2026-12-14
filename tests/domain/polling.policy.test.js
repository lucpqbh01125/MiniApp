import { describe, expect, it } from 'vitest'
import { POLLING_PHASES, POLLING_POLICY } from '@/constants'
import { applyJitter, computePollingSchedule } from '@/domain/polling.policy'

describe('polling.policy (pure domain state machine)', () => {
  it('pauses completely when tab is hidden', () => {
    const plan = computePollingSchedule({
      isVisible: false,
      isOnline: true,
      consecutiveErrors: 0,
      degradedSince: null,
      lastActivityAt: 1000,
      now: 1500,
    })
    expect(plan).toEqual({ phase: POLLING_PHASES.TAB_HIDDEN, delayMs: null })
  })

  it('distinguishes active vs idle online polling intervals', () => {
    const activePlan = computePollingSchedule({
      isVisible: true,
      isOnline: true,
      consecutiveErrors: 0,
      degradedSince: null,
      lastActivityAt: 10_000,
      now: 12_000,
      randomFn: () => 0.5,
    })
    expect(activePlan.phase).toBe(POLLING_PHASES.ONLINE_ACTIVE)
    expect(activePlan.delayMs).toBe(POLLING_POLICY.onlineActiveMs)

    const idlePlan = computePollingSchedule({
      isVisible: true,
      isOnline: true,
      consecutiveErrors: 0,
      degradedSince: null,
      lastActivityAt: 0,
      now: POLLING_POLICY.idleThresholdMs + 1000,
      randomFn: () => 0.5,
    })
    expect(idlePlan.phase).toBe(POLLING_PHASES.ONLINE_IDLE)
    expect(idlePlan.delayMs).toBe(POLLING_POLICY.onlineIdleMs)
  })

  it('escalates from fast backoff to medium to offline pause over outage duration', () => {
    const fast = computePollingSchedule({
      isVisible: true,
      isOnline: false,
      consecutiveErrors: 1,
      degradedSince: 1000,
      lastActivityAt: 1000,
      now: 5000,
      randomFn: () => 0.5,
    })
    expect(fast.phase).toBe(POLLING_PHASES.BACKOFF_FAST_1M)

    const medium = computePollingSchedule({
      isVisible: true,
      isOnline: false,
      consecutiveErrors: 4,
      degradedSince: 0,
      lastActivityAt: 0,
      now: POLLING_POLICY.phase1WindowMs + 1000,
      randomFn: () => 0.5,
    })
    expect(medium.phase).toBe(POLLING_PHASES.BACKOFF_MEDIUM_10M)

    const paused = computePollingSchedule({
      isVisible: true,
      isOnline: false,
      consecutiveErrors: 10,
      degradedSince: 0,
      lastActivityAt: 0,
      now: POLLING_POLICY.phase2WindowMs + 1000,
      randomFn: () => 0.5,
    })
    expect(paused).toEqual({ phase: POLLING_PHASES.OFFLINE_PAUSED, delayMs: null })
  })

  it('never returns jittered delay below 1000ms', () => {
    expect(applyJitter(500, 0.5, () => 0)).toBe(1000)
  })
})
