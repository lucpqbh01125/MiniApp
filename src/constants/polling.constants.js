export const POLLING_PHASES = Object.freeze({
  ONLINE_ACTIVE: 'online-active',
  ONLINE_IDLE: 'online-idle',
  BACKOFF_FAST_1M: 'backoff-fast-1m',
  BACKOFF_MEDIUM_10M: 'backoff-medium-10m',
  BACKOFF_HIBERNATE: 'backoff-hibernate',
  OFFLINE_PAUSED: 'offline-paused',
  TAB_HIDDEN: 'tab-hidden',
})

/**
 * Adaptive polling strategy for mobile web / Mini App:
 * - Online & active: 15s (steps down to 60s after 2 min idle)
 * - 0..1 min degraded/offline: fast exponential recovery (5s -> 10s -> 20s -> 30s)
 * - 1..10 min degraded/offline: medium backoff (60s -> 120s -> 180s)
 * - >10 min degraded: hibernate (300s), or fully paused if navigator.onLine === false
 * - +/-20% jitter on every interval to prevent Thundering Herd on recovery
 */
export const POLLING_POLICY = Object.freeze({
  onlineActiveMs: 15_000,
  onlineIdleMs: 60_000,
  idleThresholdMs: 120_000,

  phase1WindowMs: 60_000, // 0 - 1 min
  phase1StepsMs: Object.freeze([5_000, 10_000, 20_000, 30_000]),

  phase2WindowMs: 600_000, // 1 - 10 min
  phase2StepsMs: Object.freeze([60_000, 120_000, 180_000]),

  phase3HibernateMs: 300_000, // > 10 min (5 min low-power heartbeat)

  jitterRatio: 0.2,
  onlineRecoveryJitterMaxMs: 1_200,
})
