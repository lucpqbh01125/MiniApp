import { handleChatRequest, handleHealthRequest } from './handlers/chat.handler.js'
import { jsonResponse } from './utils/http.js'

const ASSET_MIME_OVERRIDES = [
  { pattern: /\.m?js$/i, contentType: 'text/javascript; charset=utf-8' },
  { pattern: /\.css$/i, contentType: 'text/css; charset=utf-8' },
]

function ensureAssetContentType(pathname, response) {
  if (!response.ok) return response

  const currentType = (response.headers.get('content-type') || '').toLowerCase()
  if (pathname.startsWith('/assets/') && currentType.includes('text/html')) {
    return new Response('Asset Not Found', {
      status: 404,
      headers: { 'Cache-Control': 'no-store' },
    })
  }

  if (currentType && !currentType.includes('application/octet-stream')) {
    return response
  }

  const matched = ASSET_MIME_OVERRIDES.find(({ pattern }) => pattern.test(pathname))
  if (!matched) return response

  const headers = new Headers(response.headers)
  headers.set('Content-Type', matched.contentType)
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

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
        const assetResponse = await env.ASSETS.fetch(request)
        return ensureAssetContentType(pathname, assetResponse)
      }

      return jsonResponse({ error: 'Not Found' }, 404)
    } catch {
      return jsonResponse({ error: 'Internal Server Error' }, 500)
    }
  },
}
