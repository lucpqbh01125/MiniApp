/**
 * Middleware CORS theo danh sách nguồn cho phép (allowlist).
 * Chặn website bên thứ 3 gọi trái phép vào /api/chat làm tiêu hao quota API key.
 */

/** Kiểm tra Origin có nằm trong danh sách cho phép hoặc trùng với host hiện tại */
export function isOriginAllowed(origin, requestUrl, allowedOrigins = []) {
  if (!origin) return true
  if (origin === requestUrl.origin) return true
  return allowedOrigins.includes(origin)
}

/** Tạo bộ CORS headers an toàn kèm Expose-Headers cho X-AI-Model */
export function buildCorsHeaders(request, allowedOrigins = []) {
  const requestUrl = new URL(request.url)
  const origin = request.headers.get('Origin') || ''
  const allowed = isOriginAllowed(origin, requestUrl, allowedOrigins)

  const headers = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Expose-Headers': 'X-AI-Model',
    Vary: 'Origin',
  }

  if (origin && allowed) {
    headers['Access-Control-Allow-Origin'] = origin
  }

  return { allowed, headers }
}
