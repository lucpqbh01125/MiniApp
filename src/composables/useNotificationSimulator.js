import { onBeforeUnmount, onMounted, watch } from 'vue'
import { NOTIFICATION_SIM_SCHEDULE_MS } from '@/constants'
import { NOTIFICATION_POOL } from '@/mocks/notification.mock'
import { notificationState, pushNotification } from '@/stores'

/**
 * Lightweight single-timeout Notification Simulator matching flow.md section 4:
 * - Schedule: 5s -> +5s -> +10s -> +20s -> +30s -> +50s -> +60s -> ongoing 60s
 * - Picks from 54 distinct templates without repeating consecutively or duplicating active items
 * - Pauses cleanly when tab is hidden to avoid background lag / burst spam
 * - Can be toggled ON/OFF and reset independently
 */
export function useNotificationSimulator() {
  let timer = null
  let bonusTimer = null
  let lastTemplateId = null

  function clear() {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    if (bonusTimer) {
      clearTimeout(bonusTimer)
      bonusTimer = null
    }
  }

  function pickNextTemplate() {
    const existingIds = new Set(notificationState.items.map((x) => x.templateId).filter(Boolean))
    let candidates = NOTIFICATION_POOL.filter(
      (tpl) =>
        !notificationState.sim.usedIds.includes(tpl.id) &&
        !existingIds.has(tpl.id) &&
        tpl.id !== lastTemplateId,
    )

    // Cycle smoothly once all 54 have been shown
    if (!candidates.length) {
      notificationState.sim.usedIds = []
      candidates = NOTIFICATION_POOL.filter((tpl) => tpl.id !== lastTemplateId)
    }

    const picked = candidates[Math.floor(Math.random() * candidates.length)] || NOTIFICATION_POOL[0]
    lastTemplateId = picked.id
    notificationState.sim.usedIds.push(picked.id)
    return picked
  }

  function emitOne() {
    const tpl = pickNextTemplate()
    pushNotification({
      ...structuredClone(tpl),
      templateId: tpl.id,
      dedupeKey: `sim-${tpl.id}-${notificationState.sim.stepIndex}`,
    })
  }

  function scheduleNext() {
    clear()
    if (!notificationState.sim.enabled) return
    if (typeof document !== 'undefined' && document.hidden) return

    const idx = notificationState.sim.stepIndex
    const delay =
      idx < NOTIFICATION_SIM_SCHEDULE_MS.length
        ? NOTIFICATION_SIM_SCHEDULE_MS[idx]
        : NOTIFICATION_SIM_SCHEDULE_MS[NOTIFICATION_SIM_SCHEDULE_MS.length - 1]

    timer = setTimeout(() => {
      if (!notificationState.sim.enabled) return
      emitOne()
      // At the 60s mark (step 6), optionally emit a second complementary alert per flow.md
      if (idx === 6) {
        bonusTimer = setTimeout(() => {
          bonusTimer = null
          if (notificationState.sim.enabled && !(typeof document !== 'undefined' && document.hidden)) {
            emitOne()
          }
        }, 2_200)
      }
      notificationState.sim.stepIndex += 1
      scheduleNext()
    }, delay)
  }

  function setEnabled(val) {
    notificationState.sim.enabled = Boolean(val)
    if (notificationState.sim.enabled) scheduleNext()
    else clear()
  }

  function resetSimulator() {
    clear()
    notificationState.sim.stepIndex = 0
    notificationState.sim.usedIds = []
    lastTemplateId = null
    if (notificationState.sim.enabled) scheduleNext()
  }

  function onVisibility() {
    if (document.hidden) clear()
    else scheduleNext()
  }

  watch(
    () => notificationState.sim.enabled,
    (val) => {
      if (val) scheduleNext()
      else clear()
    },
  )

  watch(
    () => notificationState.sim.resetNonce,
    () => {
      clear()
      lastTemplateId = null
      if (notificationState.sim.enabled) scheduleNext()
    },
  )

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibility)
    scheduleNext()
  })

  onBeforeUnmount(() => {
    clear()
    document.removeEventListener('visibilitychange', onVisibility)
  })

  return {
    setEnabled,
    resetSimulator,
  }
}
