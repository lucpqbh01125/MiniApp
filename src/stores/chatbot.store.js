import { reactive, watch } from 'vue'
import { CHAT_ROLES, ENV_CONFIG, ROUTE_PATHS, STORAGE_KEYS, STORE_INFO } from '@/constants'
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
        vi: `Xin chào ${shortName}! Em là trợ lý AI của ${STORE_INFO.name}. Em có thể tư vấn chi tiết toàn bộ 16 sản phẩm vật tư, liều dùng & phối trộn, tra cứu điểm thưởng, hướng dẫn nhiệm vụ hoặc hỗ trợ chăm sóc vườn ${crop}.`,
        en: `Hello ${shortName}! I am the ${STORE_INFO.name} AI assistant. I can advise in detail on all 16 products, dosage & mixing, check points & missions, or help care for your ${crop} farm.`,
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
  const saved = safeStorageGet(`${STORAGE_KEYS.chatbotPrefix}${userId}`)
  if (Array.isArray(saved) && saved.length) {
    return saved.map((m) => ({
      reactions: {},
      ...m,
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
  activeModel: ENV_CONFIG.hasGeminiKey ? ENV_CONFIG.geminiModels[0] : '',
  lastApiError: '',
  messages: loadChatForUser(activeUserId.value),
})

let saveTimer = null
watch(
  () => chatbotState.messages,
  () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      safeStorageSet(`${STORAGE_KEYS.chatbotPrefix}${activeUserId.value}`, chatbotState.messages.slice(-50))
    }, 150)
  },
  { deep: true },
)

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

watch(activeUserId, (newId) => {
  chatbotState.lastTopic = ''
  chatbotState.lastProductId = ''
  chatbotState.unreadCount = loadUnreadForUser(newId)
  chatbotState.messages.splice(0, chatbotState.messages.length, ...loadChatForUser(newId))
})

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
}
