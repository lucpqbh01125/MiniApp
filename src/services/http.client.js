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

  let payload = null
  try {
    payload = await response.json()
  } catch {
    // Phản hồi không phải JSON hợp lệ — giữ nguyên payload = null
  }

  if (!response.ok) {
    return fail(payload?.message || `Yêu cầu thất bại (${response.status})`, payload?.code || 'HTTP_ERROR')
  }
  return ok(payload?.data ?? payload)
}

export async function runWithMockAdapter(mockHandler, realRequest, delayMs = 0) {
  if (APP_CONFIG.useMockApi) {
    if (delayMs > 0) await wait(delayMs)
    return mockHandler()
  }
  return realRequest()
}
