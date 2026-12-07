/**
 * Các hằng số giới hạn và an toàn cho Cloudflare Worker API.
 * Quản lý tập trung giúp dễ điều chỉnh ngưỡng bảo vệ khi mở rộng tải.
 */
export const WORKER_LIMITS = Object.freeze({
  /** Dung lượng tối đa của JSON body gửi lên /api/chat (bytes) */
  maxBodyBytes: 64 * 1024,
  /** Số lượt hội thoại tối đa giữ lại để gửi sang Gemini */
  maxConversationTurns: 10,
  /** Độ dài tối đa của mỗi đoạn văn bản tin nhắn trong contents */
  maxMessageChars: 4_000,
  /** Độ dài tối đa của systemInstruction */
  maxSystemPromptChars: 14_000,
  /** Thời gian chờ tối đa cho mỗi lượt gọi upstream Gemini (ms) */
  upstreamTimeoutMs: 15_000,
  /** Ngưỡng generationConfig an toàn */
  defaultTemperature: 0.8,
  minTemperature: 0,
  maxTemperature: 2,
  defaultTopP: 0.92,
  minTopP: 0.05,
  maxTopP: 1,
  defaultMaxOutputTokens: 420,
  minMaxOutputTokens: 32,
  maxMaxOutputTokens: 600,
})

/** Parse chuỗi danh sách phân tách bằng dấu phẩy từ Worker env */
function parseCommaList(rawValue) {
  if (typeof rawValue !== 'string') return []
  return rawValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

/**
 * Đọc và chuẩn hóa toàn bộ biến môi trường của Worker.
 * Không dùng giá trị fallback cứng cho cấu hình Gemini — toàn bộ khai báo tại wrangler.jsonc / Secrets.
 */
export function resolveWorkerEnv(env) {
  const geminiApiKey = typeof env?.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : ''
  const geminiApiBase =
    typeof env?.GEMINI_API_BASE === 'string' ? env.GEMINI_API_BASE.trim().replace(/\/+$/, '') : ''
  const geminiModels = Object.freeze(parseCommaList(env?.GEMINI_MODELS))
  const allowedOrigins = Object.freeze(parseCommaList(env?.ALLOWED_ORIGINS))

  return Object.freeze({
    geminiApiKey,
    geminiApiBase,
    geminiModels,
    allowedOrigins,
  })
}

/** Kiểm tra cấu hình Gemini bắt buộc đã sẵn sàng hay chưa */
export function validateWorkerEnv(config) {
  if (!config.geminiApiKey) {
    return { ok: false, error: 'GEMINI_API_KEY secret is not configured' }
  }
  if (!config.geminiApiBase || !config.geminiModels.length) {
    return { ok: false, error: 'GEMINI_API_BASE or GEMINI_MODELS is not configured on Worker env' }
  }
  return { ok: true, error: null }
}
