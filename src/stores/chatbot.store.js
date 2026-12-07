import { reactive, watch } from 'vue'
import { APP_LIMITS, CHAT_ROLES, ENV_CONFIG, ROUTE_PATHS, STORAGE_KEYS, STORE_INFO, UI_TIMING } from '@/constants'
import { createId, getShortName, safeStorageGet, safeStorageSet } from '@/utils'
import { activeUserId, memberState } from './member.store'

export const CHAT_REACTION_EMOJIS = Object.freeze(['❤️', '👍', '😍', '😂', '🙏'])

export function createWelcomeMessages() {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const crop = memberState.farm.crop || 'vườn nhà'
  return [
    {
      id: 'm-welcome',
      role: CHAT_ROLES.BOT,
      createdAt: new Date().toISOString(),
      reactions: {},
      text: {
        vi: `Hế lô ${shortName}! 🌱 Em là trợ lý AI của ${STORE_INFO.name} — rep siêu tốc từ chuyện chăm vườn ${crop}, 16 loại vật tư, điểm thưởng cho tới đố vui hay tán gẫu luôn đó 😄! Hôm nay ${shortName} muốn hỏi em chuyện gì trước nè?`,
        en: `Hey ${shortName}! 🌱 I'm the ${STORE_INFO.name} AI assistant — super fast on all 16 products, loyalty points, ${crop} care, or just fun banter! What's on your mind today?`,
      },
      actions: [
        { labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' },
        { labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' },
        { labelKey: 'chatbot.actPoints', to: ROUTE_PATHS.POINTS, icon: 'coin' },
      ],
    },
  ]
}

function loadChatForUser(userId) {
  const savedMessages = safeStorageGet(`${STORAGE_KEYS.chatbotPrefix}${userId}`)
  if (Array.isArray(savedMessages) && savedMessages.length) {
    return savedMessages.map((message) => ({
      reactions: {},
      ...message,
    }))
  }
  return createWelcomeMessages()
}

function loadUnreadForUser(userId) {
  const saved = safeStorageGet(`${STORAGE_KEYS.chatbotPrefix}unread-${userId}`)
  return Number.isFinite(Number(saved)) && Number(saved) > 0 ? Number(saved) : 0
}

export const chatbotState = reactive({
  open: false,
  typing: false,
  unreadCount: loadUnreadForUser(activeUserId.value),
  lastTopic: '',
  lastProductId: '',
  // Strictly in-memory session-only key override (never hardcoded in src/, never saved to LocalStorage)
  sessionApiKey: '',
  hasEnvApiKey: ENV_CONFIG.hasGeminiKey,
  activeModel: ENV_CONFIG.hasGeminiKey ? (ENV_CONFIG.geminiModels[0] ?? '') : '',
  lastApiError: '',
  messages: loadChatForUser(activeUserId.value),
})

let saveTimer = null
let pendingUserId = activeUserId.value

function persistChatNow(targetUserId = pendingUserId || activeUserId.value) {
  clearTimeout(saveTimer)
  saveTimer = null
  safeStorageSet(
    `${STORAGE_KEYS.chatbotPrefix}${targetUserId}`,
    chatbotState.messages.slice(-APP_LIMITS.maxPersistedChatMessages),
  )
}

watch(
  () => chatbotState.messages,
  () => {
    clearTimeout(saveTimer)
    pendingUserId = activeUserId.value
    saveTimer = setTimeout(() => persistChatNow(pendingUserId), UI_TIMING.chatPersistDebounceMs)
  },
  { deep: true },
)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => persistChatNow(activeUserId.value))
}

watch(
  () => chatbotState.unreadCount,
  (val) => {
    safeStorageSet(`${STORAGE_KEYS.chatbotPrefix}unread-${activeUserId.value}`, Math.max(0, Number(val) || 0))
  },
)

watch(
  () => chatbotState.open,
  (isOpen) => {
    if (isOpen) chatbotState.unreadCount = 0
  },
)

watch(
  activeUserId,
  (newId, oldId) => {
    if (oldId && saveTimer !== null) {
      persistChatNow(oldId)
    } else {
      clearTimeout(saveTimer)
      saveTimer = null
    }
    pendingUserId = newId
    chatbotState.lastTopic = ''
    chatbotState.lastProductId = ''
    chatbotState.unreadCount = loadUnreadForUser(newId)
    chatbotState.messages.splice(0, chatbotState.messages.length, ...loadChatForUser(newId))
  },
  { flush: 'sync' },
)

export function appendChatMessage(msg) {
  const entry = {
    id: createId('m'),
    createdAt: new Date().toISOString(),
    reactions: {},
    ...msg,
  }
  chatbotState.messages.push(entry)
  // Always return the reactive proxy from chatbotState.messages so streaming mutations trigger Vue re-renders immediately!
  return chatbotState.messages[chatbotState.messages.length - 1]
}

export function addMessageReaction(messageId, emoji) {
  const msg = chatbotState.messages.find((m) => m.id === messageId)
  if (!msg) return
  if (!msg.reactions || typeof msg.reactions !== 'object') {
    msg.reactions = {}
  }
  const current = msg.reactions[emoji]
  msg.reactions[emoji] = { count: (current?.count || 0) + 1, mine: true }
}

export function clearMessageReaction(messageId, emoji) {
  const msg = chatbotState.messages.find((m) => m.id === messageId)
  if (!msg?.reactions?.[emoji]) return
  delete msg.reactions[emoji]
}

export function toggleMessageReaction(messageId, emoji) {
  addMessageReaction(messageId, emoji)
}

export function resetChatConversation() {
  chatbotState.lastTopic = ''
  chatbotState.lastProductId = ''
  chatbotState.unreadCount = 0
  chatbotState.messages.splice(0, chatbotState.messages.length, ...createWelcomeMessages())
  persistChatNow(activeUserId.value)
}
