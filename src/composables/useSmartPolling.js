import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { POLLING_PHASES, POLLING_POLICY } from '@/constants'

function applyJitter(baseMs, ratio = POLLING_POLICY.jitterRatio) {
  const spread = baseMs * ratio
  const offset = (Math.random() * 2 - 1) * spread
  return Math.max(1_000, Math.round(baseMs + offset))
}

/**
 * Adaptive Smart Polling composable:
 * - Single-flight guard + AbortController cancellation
 * - Time-windowed exponential backoff (0-1m fast -> 1-10m medium -> >10m hibernate/pause)
 * - Offline/Online instant event recovery with anti-thundering-herd jitter
 * - Page Visibility pause & foreground catch-up sync
 * - User idle awareness (15s active vs 60s idle)
 */
export function useSmartPolling(taskFn, options = {}) {
  const policy = { ...POLLING_POLICY, ...options.policy }
  const autoStart = options.autoStart !== false
  const onStatusChange = options.onStatusChange

  const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true)
  const isVisible = ref(typeof document !== 'undefined' ? !document.hidden : true)
  const phase = ref(POLLING_PHASES.ONLINE_ACTIVE)
  const inFlight = ref(false)
  const consecutiveErrors = ref(0)
  const degradedSince = ref(null)
  const lastSuccessAt = ref(null)
  const lastError = ref(null)
  const nextDelayMs = ref(policy.onlineActiveMs)
  const nextRunAt = ref(null)
  const nowTick = ref(Date.now())

  let pollTimer = null
  let countdownTimer = null
  let controller = null
  let lastActivityAt = Date.now()
  let stopped = false
  let started = false

  const nextRetryInSec = computed(() => {
    if (!nextRunAt.value) return 0
    return Math.max(0, Math.ceil((nextRunAt.value - nowTick.value) / 1000))
  })

  function stopCountdown() {
    if (countdownTimer) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }

  function syncCountdown() {
    const needsCountdown =
      !stopped &&
      isVisible.value &&
      nextRunAt.value !== null &&
      (!isOnline.value || consecutiveErrors.value > 0)

    if (needsCountdown) {
      nowTick.value = Date.now()
      if (!countdownTimer) {
        countdownTimer = setInterval(() => {
          nowTick.value = Date.now()
        }, 1000)
      }
    } else {
      stopCountdown()
    }
  }

  function clearTimers() {
    if (pollTimer) {
      clearTimeout(pollTimer)
      pollTimer = null
    }
    nextRunAt.value = null
    stopCountdown()
  }

  function computeNextSchedule() {
    // 1. Background tab: pause completely to save battery
    if (!isVisible.value) {
      return { phase: POLLING_PHASES.TAB_HIDDEN, delayMs: null }
    }

    // 2. Degraded or offline: choose tier based on elapsed outage duration
    if (!isOnline.value || consecutiveErrors.value > 0) {
      const started = degradedSince.value || Date.now()
      const elapsed = Date.now() - started

      // > 10 minutes: pause completely when OS reports offline, else 5-min low-power heartbeat
      if (elapsed >= policy.phase2WindowMs) {
        if (!isOnline.value) {
          return { phase: POLLING_PHASES.OFFLINE_PAUSED, delayMs: null }
        }
        return {
          phase: POLLING_PHASES.BACKOFF_HIBERNATE,
          delayMs: applyJitter(policy.phase3HibernateMs, policy.jitterRatio),
        }
      }

      // 1 - 10 minutes: medium backoff (60s -> 120s -> 180s)
      if (elapsed >= policy.phase1WindowMs) {
        const idx = Math.min(
          Math.max(0, consecutiveErrors.value - policy.phase1StepsMs.length),
          policy.phase2StepsMs.length - 1,
        )
        return {
          phase: POLLING_PHASES.BACKOFF_MEDIUM_10M,
          delayMs: applyJitter(policy.phase2StepsMs[idx], policy.jitterRatio),
        }
      }

      // 0 - 1 minute: fast recovery backoff (5s -> 10s -> 20s -> 30s)
      const idx = Math.min(Math.max(0, consecutiveErrors.value - 1), policy.phase1StepsMs.length - 1)
      return {
        phase: POLLING_PHASES.BACKOFF_FAST_1M,
        delayMs: applyJitter(policy.phase1StepsMs[idx], policy.jitterRatio),
      }
    }

    // 3. Healthy online: differentiate active vs idle user
    const isIdle = Date.now() - lastActivityAt >= policy.idleThresholdMs
    const baseMs = isIdle ? policy.onlineIdleMs : policy.onlineActiveMs
    return {
      phase: isIdle ? POLLING_PHASES.ONLINE_IDLE : POLLING_PHASES.ONLINE_ACTIVE,
      delayMs: applyJitter(baseMs, 0.1),
    }
  }

  function scheduleNext(overrideDelayMs = null) {
    clearTimers()
    if (stopped) return

    const plan = computeNextSchedule()
    phase.value = plan.phase
    if (!isVisible.value) {
      nextDelayMs.value = 0
      return
    }
    const delay = overrideDelayMs ?? plan.delayMs
    if (delay == null) {
      nextDelayMs.value = 0
      return
    }

    nextDelayMs.value = delay
    nextRunAt.value = Date.now() + delay
    syncCountdown()
    pollTimer = setTimeout(() => {
      runOnce()
    }, delay)
  }

  async function runOnce({ manual = false } = {}) {
    if (stopped || inFlight.value) return
    if (!isVisible.value && !manual) {
      scheduleNext()
      return
    }

    clearTimers()
    inFlight.value = true
    controller?.abort()
    const myController = new AbortController()
    controller = myController
    let aborted = false

    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('NETWORK_OFFLINE')
      }
      await taskFn({ signal: myController.signal, manual })

      if (stopped || myController.signal.aborted || controller !== myController) {
        aborted = true
        return
      }

      const wasDegraded = consecutiveErrors.value > 0 || !isOnline.value
      isOnline.value = true
      consecutiveErrors.value = 0
      degradedSince.value = null
      lastError.value = null
      lastSuccessAt.value = new Date().toISOString()

      if (wasDegraded) onStatusChange?.('recovered')
    } catch (err) {
      if (err?.name === 'AbortError' || err?.code === 'ERR_CANCELED' || myController.signal.aborted) {
        aborted = true
        return
      }
      const wasHealthy = consecutiveErrors.value === 0
      if (!degradedSince.value) degradedSince.value = Date.now()
      consecutiveErrors.value += 1
      lastError.value = err?.message || 'POLL_FAILED'

      if (wasHealthy) onStatusChange?.('degraded')
    } finally {
      if (controller === myController) {
        inFlight.value = false
      }
      if (!aborted && !stopped && controller === myController) {
        scheduleNext()
      }
    }
  }

  function retryNow() {
    lastActivityAt = Date.now()
    if (typeof navigator !== 'undefined') isOnline.value = navigator.onLine
    runOnce({ manual: true })
  }

  function handleOnline() {
    isOnline.value = true
    lastActivityAt = Date.now()
    // Randomize recovery burst (0.2s - 1.2s) to avoid thundering herd on backend
    const jitterMs = 200 + Math.round(Math.random() * policy.onlineRecoveryJitterMaxMs)
    scheduleNext(jitterMs)
  }

  function handleOffline() {
    isOnline.value = false
    if (!degradedSince.value) degradedSince.value = Date.now()
    consecutiveErrors.value = Math.max(1, consecutiveErrors.value)
    controller?.abort()
    onStatusChange?.('offline')
    scheduleNext()
  }

  function handleVisibility() {
    isVisible.value = !document.hidden
    if (!isVisible.value) {
      controller?.abort()
      clearTimers()
      phase.value = POLLING_PHASES.TAB_HIDDEN
      return
    }
    lastActivityAt = Date.now()
    // Catch-up sync immediately when user returns to foreground
    scheduleNext(350)
  }

  function markActive() {
    const wasIdle = phase.value === POLLING_PHASES.ONLINE_IDLE
    lastActivityAt = Date.now()
    if (wasIdle && isOnline.value && consecutiveErrors.value === 0 && !inFlight.value) {
      scheduleNext()
    }
  }

  function start() {
    if (started) return
    started = true
    stopped = false
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pointerdown', markActive, { passive: true })
    window.addEventListener('keydown', markActive, { passive: true })

    scheduleNext(policy.onlineActiveMs)
  }

  function stop() {
    started = false
    stopped = true
    clearTimers()
    controller?.abort()
    controller = null
    stopCountdown()
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
    document.removeEventListener('visibilitychange', handleVisibility)
    window.removeEventListener('pointerdown', markActive)
    window.removeEventListener('keydown', markActive)
  }

  if (autoStart) {
    onMounted(start)
  }
  onBeforeUnmount(stop)

  return {
    isOnline,
    isVisible,
    phase,
    inFlight,
    consecutiveErrors,
    degradedSince,
    lastSuccessAt,
    lastError,
    nextDelayMs,
    nextRetryInSec,
    retryNow,
    start,
    stop,
  }
}
