import { watch } from 'vue'
import {
  APP_LIMITS,
  CHAT_MESSAGE_STATUS,
  CHAT_ROLES,
  CHAT_TOPICS,
  CHIME_KINDS,
  ENV_CONFIG,
  ROUTE_PATHS,
} from '@/constants'
import { playChime } from '@/infra'
import { activeUserId, appendChatMessage, chatbotState, resetChatConversation } from '@/stores'
import { normalizeSearchText } from '@/utils'
import { wait } from '@/services/http.client'
import { resolveRuntimeApiKey, streamGeminiReply, streamProxyReply } from './gemini.stream'
import { buildLocalBotReply, resetLocalResponderState } from './local-responder'
import { findMatchedProduct } from './matcher'

const recentReplyHistory = []
let chatSessionId = 0
let isSending = false
let activeStreamController = null

function abortActiveStream() {
  activeStreamController?.abort()
  activeStreamController = null
}

watch(activeUserId, () => {
  chatSessionId += 1
  isSending = false
  abortActiveStream()
  chatbotState.typing = false
  resetLocalResponderState()
})

function recordReply(text) {
  if (!text) return
  recentReplyHistory.push(text)
  if (recentReplyHistory.length > APP_LIMITS.maxRecentBotRepliesMemory) {
    recentReplyHistory.shift()
  }
}

function buildProductActions(product) {
  if (!product) return []
  return [
    { labelKey: 'chatbot.actProducts', to: `${ROUTE_PATHS.PRODUCTS}/${product.id}`, icon: 'grid' },
    ...(product.category === 'Thuốc BVTV'
      ? [{ labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' }]
      : []),
  ]
}

/**
 * Orchestrator cho Trợ lý AI Nông Dược HAI:
 * - Khóa đồng thời (isSending) tránh 2 luồng stream chạy đè nhau khi người dùng gửi liên tục.
 * - Ưu tiên Gemini API (local key) / Worker proxy (production) và fallback nội bộ tức thì.
 */
export const chatbotService = {
  async send(text, { product = null } = {}) {
    const cleanText = String(text || '').trim()
    if (!cleanText || isSending || chatbotState.typing) return

    isSending = true
    const sessionId = chatSessionId
    const matchedProduct = product || findMatchedProduct(normalizeSearchText(cleanText))
    if (matchedProduct) {
      chatbotState.lastTopic = CHAT_TOPICS.PRODUCT_DETAIL
      chatbotState.lastProductId = matchedProduct.id
    }

    const userMessage = appendChatMessage({
      role: CHAT_ROLES.USER,
      status: CHAT_MESSAGE_STATUS.SENT,
      text: { vi: cleanText, en: cleanText },
    })

    chatbotState.typing = true
    const statusTimer = setTimeout(() => {
      if (sessionId === chatSessionId) {
        userMessage.status = CHAT_MESSAGE_STATUS.RECEIVED
      }
    }, 45)

    const actions = buildProductActions(matchedProduct)
    let streamedMessage = null
    let finalStreamText = null

    const onPartial = (partialText) => {
      if (sessionId !== chatSessionId) return
      if (!streamedMessage) {
        userMessage.status = CHAT_MESSAGE_STATUS.RECEIVED
        chatbotState.typing = false
        streamedMessage = appendChatMessage({
          role: CHAT_ROLES.BOT,
          text: { vi: partialText, en: partialText },
          actions,
        })
      } else {
        streamedMessage.text = { vi: partialText, en: partialText }
      }
    }

    abortActiveStream()
    const streamController = new AbortController()
    activeStreamController = streamController

    try {
      if (resolveRuntimeApiKey()) {
        finalStreamText = await streamGeminiReply(cleanText, matchedProduct, onPartial, streamController.signal)
      } else if (ENV_CONFIG.aiProxyUrl) {
        finalStreamText = await streamProxyReply(cleanText, matchedProduct, onPartial, streamController.signal)
      }

      if (sessionId !== chatSessionId) return

      userMessage.status = CHAT_MESSAGE_STATUS.RECEIVED
      chatbotState.typing = false

      if (finalStreamText) {
        recordReply(finalStreamText)
        if (streamedMessage) {
          streamedMessage.text = { vi: finalStreamText, en: finalStreamText }
        } else {
          appendChatMessage({
            role: CHAT_ROLES.BOT,
            text: { vi: finalStreamText, en: finalStreamText },
            actions,
          })
        }
      } else {
        await wait(55)
        if (sessionId !== chatSessionId) return
        const localReply = buildLocalBotReply(cleanText, matchedProduct)
        recordReply(localReply.text?.vi)
        if (streamedMessage) {
          streamedMessage.text = localReply.text
          streamedMessage.actions = localReply.actions || actions
        } else {
          appendChatMessage({
            role: CHAT_ROLES.BOT,
            ...localReply,
          })
        }
      }

      if (!chatbotState.open) {
        chatbotState.unreadCount += 1
        playChime(CHIME_KINDS.CHAT)
      }
    } finally {
      clearTimeout(statusTimer)
      if (activeStreamController === streamController) {
        activeStreamController = null
      }
      if (sessionId === chatSessionId) {
        isSending = false
        chatbotState.typing = false
      }
    }
  },

  async askAboutProduct(product) {
    if (!product) return
    chatbotState.open = true
    chatbotState.unreadCount = 0
    const prompt = `Tư vấn nhanh công dụng, liều dùng và lưu ý của "${product.name}"`
    await this.send(prompt, { product })
  },

  setSessionApiKey(key) {
    chatbotState.sessionApiKey = String(key || '').trim()
    chatbotState.lastApiError = ''
    chatbotState.activeModel = resolveRuntimeApiKey() ? (ENV_CONFIG.geminiModels[0] ?? '') : ''
  },

  reset() {
    chatSessionId += 1
    isSending = false
    abortActiveStream()
    chatbotState.typing = false
    recentReplyHistory.length = 0
    resetLocalResponderState()
    resetChatConversation()
  },
}
