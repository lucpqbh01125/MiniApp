import { handleChatRequest, handleHealthRequest } from './handlers/chat.handler.js'
import { jsonResponse } from './utils/http.js'

/**
 * Entrypoint mỏng cho Cloudflare Worker:
 * Chỉ chịu trách nhiệm định tuyến API và chuyển tiếp tài nguyên tĩnh (SPA Assets).
 */
export default {
  async fetch(request, env) {
    try {
      const { pathname } = new URL(request.url)

      if (pathname === '/api/chat') {
        return await handleChatRequest(request, env)
      }

      if (pathname === '/api/health') {
        return handleHealthRequest(request, env)
      }

      if (env.ASSETS) {
        return await env.ASSETS.fetch(request)
      }

      return jsonResponse({ error: 'Not Found' }, 404)
    } catch {
      return jsonResponse({ error: 'Internal Server Error' }, 500)
    }
  },
}
