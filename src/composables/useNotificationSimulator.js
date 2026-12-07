import { onBeforeUnmount, onMounted, watch } from 'vue'
import { NOTIFICATION_SIM_SCHEDULE_MS, UI_TIMING } from '@/constants'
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

  function clearMainTimer() {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  function clear() {
    clearMainTimer()
    if (bonusTimer) {
      clearTimeout(bonusTimer)
      bonusTimer = null
    }
  }

  function pickNextTemplate() {
    const existingIds = new Set(notificationState.items.map((existingItem) => existingItem.templateId).filter(Boolean))
    let candidates = NOTIFICATION_POOL.filter(
      (notificationTemplate) =>
        !notificationState.sim.usedIds.includes(notificationTemplate.id) &&
        !existingIds.has(notificationTemplate.id) &&
        notificationTemplate.id !== lastTemplateId,
    )

    // Cycle smoothly once all templates have been shown
    if (!candidates.length) {
      notificationState.sim.usedIds = []
      candidates = NOTIFICATION_POOL.filter((notificationTemplate) => notificationTemplate.id !== lastTemplateId)
    }

    const pickedTemplate = candidates[Math.floor(Math.random() * candidates.length)] || NOTIFICATION_POOL[0]
    lastTemplateId = pickedTemplate.id
    notificationState.sim.usedIds.push(pickedTemplate.id)
    return pickedTemplate
  }

  function emitOne() {
    const notificationTemplate = pickNextTemplate()
    pushNotification({
      ...structuredClone(notificationTemplate),
      templateId: notificationTemplate.id,
      dedupeKey: `sim-${notificationTemplate.id}-${notificationState.sim.stepIndex}`,
    })
  }

  function scheduleNext() {
    // Chỉ hủy timer lịch chính — giữ nguyên bonusTimer đang chờ phát ở bước bonus
    clearMainTimer()
    if (!notificationState.sim.enabled) return
    if (typeof document !== 'undefined' && document.hidden) return

    const stepIndex = notificationState.sim.stepIndex
    const delayMs =
      stepIndex < NOTIFICATION_SIM_SCHEDULE_MS.length
        ? NOTIFICATION_SIM_SCHEDULE_MS[stepIndex]
        : NOTIFICATION_SIM_SCHEDULE_MS[NOTIFICATION_SIM_SCHEDULE_MS.length - 1]

    timer = setTimeout(() => {
      if (!notificationState.sim.enabled) return
      emitOne()
      // At the bonus step mark, emit a second complementary alert per flow.md
      if (stepIndex === UI_TIMING.notificationBonusStepIndex) {
        bonusTimer = setTimeout(() => {
          bonusTimer = null
          if (notificationState.sim.enabled && !(typeof document !== 'undefined' && document.hidden)) {
            emitOne()
          }
        }, UI_TIMING.notificationBonusAlertDelayMs)
      }
      notificationState.sim.stepIndex += 1
      scheduleNext()
    }, delayMs)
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
