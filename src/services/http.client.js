import { APP_CONFIG } from '@/constants'

export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function ok(data) {
  return { ok: true, data, error: null }
}

export function fail(message, code = 'BUSINESS_ERROR') {
  return { ok: false, data: null, error: { code, message } }
}

/**
 * Base HTTP client dùng chuẩn cho toàn bộ tầng service.
 * Khi đấu nối backend thật, chỉ cần tắt VITE_USE_MOCK=false và cấu hình VITE_API_BASE_URL.
 */
export async function request(endpoint, { method = 'GET', body, headers = {}, signal } = {}) {
  const url = `${APP_CONFIG.apiBaseUrl}${endpoint}`
  const requestHeaders =
    body !== undefined
      ? { 'Content-Type': 'application/json', ...headers }
      : { ...headers }

  let response
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    return fail('Không thể kết nối tới máy chủ, vui lòng kiểm tra mạng.', 'NETWORK_ERROR')
  }

  if (response.status === 204) {
    return ok(null)
  }

  let payload = null
  let hasValidJson = false
  try {
    payload = await response.json()
    hasValidJson = true
  } catch {
    // Phản hồi không phải JSON hợp lệ — sẽ bị chặn ở bước kiểm tra hợp lệ bên dưới
  }

  if (!response.ok) {
    return fail(payload?.message || `Yêu cầu thất bại (${response.status})`, payload?.code || 'HTTP_ERROR')
  }

  if (!hasValidJson || payload === null || typeof payload !== 'object') {
    return fail('Phản hồi từ máy chủ không hợp lệ.', 'ERR_INVALID_RESPONSE')
  }

  return ok(payload.data !== undefined ? payload.data : payload)
}
