import { onBeforeUnmount, onMounted, watch } from 'vue'
import { CHAT_ROLES, CHIME_KINDS, STORAGE_KEYS, UI_TIMING } from '@/constants'
import { playChime, showBrowserNotification } from '@/infra'
import {
  buildProactivePool,
  lowercaseStarterVi,
  PROACTIVE_REMINDER_PREFIXES,
} from '../services/proactive.templates'
import {
  activeUserId,
  activeVouchersCount,
  appendChatMessage,
  availablePoints,
  chatbotState,
  completedMissionsCount,
  memberState,
} from '@/stores'
import { safeStorageGet, safeStorageSet } from '@/utils'

const BASE_DELAY_MS = UI_TIMING.proactiveChatBaseDelayMs
const MAX_DELAY_MS = UI_TIMING.proactiveChatMaxDelayMs

function storageKeyFor(userId) {
  return `${STORAGE_KEYS.chatbotPrefix}proactive-${userId}`
}

function loadHistory(userId) {
  const saved = safeStorageGet(storageKeyFor(userId))
  if (saved && typeof saved === 'object') {
    return {
      usedIds: Array.isArray(saved.usedIds) ? saved.usedIds : [],
      lastId: saved.lastId || '',
    }
  }
  return { usedIds: [], lastId: '' }
}

function saveHistory(userId, history) {
  safeStorageSet(storageKeyFor(userId), history)
}

/**
 * Scheduler cho tin nhắn chủ động của Trợ lý AI (SRP: chỉ quản lý lịch, backoff và vòng đời).
 * Toàn bộ template nội dung đã tách sang `proactive.templates.js`.
 */
export function useChatbotProactive() {
  let timer = null
  let step = 0
  let reminderCursor = 0

  function clear() {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  function pickFreshMessage() {
    const userId = activeUserId.value
    const history = loadHistory(userId)
    const pool = buildProactivePool({
      userName: memberState.user.name,
      cropName: memberState.farm.crop || 'vườn nhà',
      farmAreaHa: memberState.farm.area || 2,
      provinceName: memberState.farm.province || '',
      completedCount: completedMissionsCount.value,
      totalMissions: memberState.missions.length,
      availableBalance: availablePoints.value,
      activeVouchers: activeVouchersCount.value,
      referralCode: memberState.referral.code,
    })

    const inChatIds = new Set(chatbotState.messages.map((message) => message.proactiveId).filter(Boolean))
    const usedSet = new Set([...history.usedIds, ...inChatIds])

    let candidates = pool.filter((item) => !usedSet.has(item.id) && item.id !== history.lastId)
    if (!candidates.length) {
      const recent3 = new Set(history.usedIds.slice(-3))
      history.usedIds = []
      candidates = pool.filter((item) => !recent3.has(item.id) && item.id !== history.lastId)
    }

    const picked = candidates[Math.floor(Math.random() * candidates.length)] || pool[0]
    const lastMsg = chatbotState.messages[chatbotState.messages.length - 1]
    const unansweredPrev = Boolean(lastMsg && lastMsg.role === CHAT_ROLES.BOT && lastMsg.proactiveId)

    let viText = picked.text.vi
    let enText = picked.text.en

    if (unansweredPrev && lastMsg.shortTopic) {
      const prefix = PROACTIVE_REMINDER_PREFIXES[reminderCursor % PROACTIVE_REMINDER_PREFIXES.length]
      reminderCursor += 1
      viText = `${prefix.vi(lastMsg.shortTopic.vi)}${lowercaseStarterVi(viText)}`
      enText = `${prefix.en(lastMsg.shortTopic.en)}${enText}`
    }

    history.usedIds.push(picked.id)
    history.lastId = picked.id
    saveHistory(userId, history)

    return {
      proactiveId: picked.id,
      shortTopic: picked.shortTopic,
      text: { vi: viText, en: enText },
      actions: picked.actions,
    }
  }

  function scheduleNext() {
    clear()
    if (chatbotState.open) return
    if (typeof document !== 'undefined' && document.hidden) return

    const delay = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** step)

    timer = setTimeout(() => {
      if (chatbotState.open || (typeof document !== 'undefined' && document.hidden)) return
      const payload = pickFreshMessage()
      appendChatMessage({
        role: CHAT_ROLES.BOT,
        ...payload,
      })
      chatbotState.unreadCount += 1
      playChime(CHIME_KINDS.CHAT)
      showBrowserNotification({
        title: { vi: 'Trợ lý Nông Dược HAI', en: 'Nông Dược HAI Assistant' },
        body: payload.text,
        tag: `chat-${payload.proactiveId}`,
      })
      step += 1
      scheduleNext()
    }, delay)
  }

  watch(
    () => chatbotState.open,
    (isOpen) => {
      if (isOpen) {
        clear()
        step = 0
      } else {
        scheduleNext()
      }
    },
  )

  function onVisibility() {
    if (document.hidden) clear()
    else scheduleNext()
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibility)
    scheduleNext()
  })

  onBeforeUnmount(() => {
    clear()
    document.removeEventListener('visibilitychange', onVisibility)
  })
}
