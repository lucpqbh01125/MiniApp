import { computed } from 'vue'
import { loadChatbotService } from '../services/chatbot.loader'
import {
  addMessageReaction,
  chatbotState,
  clearMessageReaction,
} from '../store/chatbot.store'

/**
 * Facade tách UI khỏi global `chatbotState` và lazy-loader `chatbotService` (ISP + DIP).
 */
export function useChatbotFacade() {
  const isOpen = computed(() => chatbotState.open)
  const isTyping = computed(() => chatbotState.typing)
  const unreadCount = computed(() => chatbotState.unreadCount)
  const messages = computed(() => chatbotState.messages)

  function openChat() {
    chatbotState.open = true
    chatbotState.unreadCount = 0
  }

  function closeChat() {
    chatbotState.open = false
  }

  async function preloadService() {
    return loadChatbotService()
  }

  async function sendMessage(text) {
    const chatbotService = await loadChatbotService()
    return chatbotService.send(text)
  }

  async function resetConversation() {
    const chatbotService = await loadChatbotService()
    chatbotService.reset()
  }

  return {
    isOpen,
    isTyping,
    unreadCount,
    messages,
    openChat,
    closeChat,
    preloadService,
    sendMessage,
    resetConversation,
    addReaction: addMessageReaction,
    removeReaction: clearMessageReaction,
  }
}
