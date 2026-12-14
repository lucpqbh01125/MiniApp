import { POLLING_PHASES, POLLING_POLICY } from '@/constants'

/**
 * Pure domain policy cho Adaptive Smart Polling (SRP):
 * Không phụ thuộc Vue/DOM/window — có thể unit test độc lập 100%.
 */
export function applyJitter(baseMs, ratio = POLLING_POLICY.jitterRatio, randomFn = Math.random) {
  const spread = baseMs * ratio
  const offset = (randomFn() * 2 - 1) * spread
  return Math.max(1_000, Math.round(baseMs + offset))
}

export function computePollingSchedule({
  isVisible,
  isOnline,
  consecutiveErrors,
  degradedSince,
  lastActivityAt,
  now = Date.now(),
  policy = POLLING_POLICY,
  randomFn = Math.random,
}) {
  // 1. Background tab: pause completely to save battery
  if (!isVisible) {
    return { phase: POLLING_PHASES.TAB_HIDDEN, delayMs: null }
  }

  // 2. Degraded or offline: choose tier based on elapsed outage duration
  if (!isOnline || consecutiveErrors > 0) {
    const started = degradedSince ?? now
    const elapsed = Math.max(0, now - started)

    // > 10 minutes: pause completely when OS reports offline, else 5-min low-power heartbeat
    if (elapsed >= policy.phase2WindowMs) {
      if (!isOnline) {
        return { phase: POLLING_PHASES.OFFLINE_PAUSED, delayMs: null }
      }
      return {
        phase: POLLING_PHASES.BACKOFF_HIBERNATE,
        delayMs: applyJitter(policy.phase3HibernateMs, policy.jitterRatio, randomFn),
      }
    }

    // 1 - 10 minutes: medium backoff (60s -> 120s -> 180s)
    if (elapsed >= policy.phase1WindowMs) {
      const stepIndex = Math.min(
        Math.max(0, consecutiveErrors - policy.phase1StepsMs.length),
        policy.phase2StepsMs.length - 1,
      )
      return {
        phase: POLLING_PHASES.BACKOFF_MEDIUM_10M,
        delayMs: applyJitter(policy.phase2StepsMs[stepIndex], policy.jitterRatio, randomFn),
      }
    }

    // 0 - 1 minute: fast recovery backoff (5s -> 10s -> 20s -> 30s)
    const stepIndex = Math.min(Math.max(0, consecutiveErrors - 1), policy.phase1StepsMs.length - 1)
    return {
      phase: POLLING_PHASES.BACKOFF_FAST_1M,
      delayMs: applyJitter(policy.phase1StepsMs[stepIndex], policy.jitterRatio, randomFn),
    }
  }

  // 3. Healthy online: differentiate active vs idle user
  const isIdle = now - lastActivityAt >= policy.idleThresholdMs
  const baseMs = isIdle ? policy.onlineIdleMs : policy.onlineActiveMs
  return {
    phase: isIdle ? POLLING_PHASES.ONLINE_IDLE : POLLING_PHASES.ONLINE_ACTIVE,
    delayMs: applyJitter(baseMs, 0.1, randomFn),
  }
}
