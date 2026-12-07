let cachedPromise = null

/**
 * Lazily loads the chatbot engine chunk on first user interaction
 * so the 60+ kB NLP/AI module never blocks initial app startup.
 */
export function loadChatbotService() {
  if (!cachedPromise) {
    cachedPromise = import('./chatbot.service')
      .then((mod) => mod.chatbotService)
      .catch((err) => {
        cachedPromise = null
        throw err
      })
  }
  return cachedPromise
}
