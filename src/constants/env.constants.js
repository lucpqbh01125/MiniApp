/**
 * Đọc toàn bộ cấu hình môi trường trực tiếp từ tệp `.env` qua Vite (`import.meta.env`).
 * KHÔNG khai báo giá trị fallback cứng bằng `||` trong mã nguồn — mọi biến đều quản lý tại `.env`.
 * Lưu ý bảo mật: trên production `VITE_GEMINI_API_KEY` để trống, AI chạy qua Worker proxy (`VITE_AI_PROXY_URL`).
 */

/** Đọc biến môi trường dạng chuỗi đã cắt khoảng trắng; cảnh báo nếu thiếu biến bắt buộc */
function readEnvString(envKey, { required = false } = {}) {
  const rawValue = import.meta.env[envKey]
  const trimmedValue = typeof rawValue === 'string' ? rawValue.trim() : ''
  if (required && !trimmedValue && import.meta.env.DEV) {
    console.error(`[ENV] Thiếu biến môi trường bắt buộc "${envKey}" trong tệp .env`)
  }
  return trimmedValue
}

/** Đọc biến môi trường dạng boolean nghiêm ngặt (chỉ `'true'` mới trả về true) */
function readEnvBoolean(envKey) {
  return readEnvString(envKey).toLowerCase() === 'true'
}

/** Đọc biến môi trường dạng danh sách phân tách bằng dấu phẩy */
function readEnvList(envKey, { required = false } = {}) {
  const rawList = readEnvString(envKey, { required })
  const parsedItems = rawList
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  return Object.freeze(parsedItems)
}

const geminiApiKey = readEnvString('VITE_GEMINI_API_KEY')

/** Cấu hình môi trường chuẩn hóa cho toàn ứng dụng */
export const ENV_CONFIG = Object.freeze({
  appName: readEnvString('VITE_APP_NAME', { required: true }), // Tên thương hiệu ứng dụng (từ VITE_APP_NAME)
  apiBaseUrl: readEnvString('VITE_API_BASE_URL', { required: true }), // Đường dẫn gốc API backend (từ VITE_API_BASE_URL)
  useMockApi: readEnvBoolean('VITE_USE_MOCK'), // Bật/tắt chế độ mock API (từ VITE_USE_MOCK)
  aiProxyUrl: readEnvString('VITE_AI_PROXY_URL', { required: true }), // Endpoint Worker proxy gọi AI (từ VITE_AI_PROXY_URL)
  geminiApiKey, // Khóa Gemini cục bộ khi dev (trống trên production để không lộ key)
  hasGeminiKey: Boolean(geminiApiKey), // Cờ xác nhận có khóa Gemini cục bộ hay không
  geminiApiBase: readEnvString('VITE_GEMINI_API_BASE', { required: true }).replace(/\/+$/, ''), // URL gốc Gemini API (từ VITE_GEMINI_API_BASE)
  geminiModels: readEnvList('VITE_GEMINI_MODELS', { required: true }), // Danh sách model Gemini theo thứ tự ưu tiên (từ VITE_GEMINI_MODELS)
})
