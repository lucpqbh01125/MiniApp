/**
 * Đọc biến môi trường từ Vite (`import.meta.env`) với giá trị mặc định an toàn.
 * Lưu ý bảo mật: trên production KHÔNG nhúng VITE_GEMINI_API_KEY vào bundle,
 * mà đi qua Cloudflare Worker proxy tại `aiProxyUrl`.
 */
const rawModels = String(
  import.meta.env.VITE_GEMINI_MODELS ||
    'gemini-3.1-flash-lite,gemini-flash-lite-latest,gemini-flash-latest',
)
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean)

const geminiApiKey = String(import.meta.env.VITE_GEMINI_API_KEY || '').trim()
const aiProxyUrl = String(import.meta.env.VITE_AI_PROXY_URL || '/api/chat').trim()

export const ENV_CONFIG = Object.freeze({
  appName: String(import.meta.env.VITE_APP_NAME || 'Nông Dược HAI').trim(), // Tên ứng dụng
  apiBaseUrl: String(import.meta.env.VITE_API_BASE_URL || '/api/v1').trim(), // Địa chỉ API chính
  useMockApi: import.meta.env.VITE_USE_MOCK !== 'false', // Bật mock API khi chưa có backend riêng
  aiProxyUrl, // Endpoint Worker proxy gọi AI an toàn (/api/chat)
  geminiApiKey, // API key chỉ dùng khi chạy local dev (trống trên production)
  hasGeminiKey: Boolean(geminiApiKey), // Cờ kiểm tra có key cục bộ hay không
  geminiApiBase: String(
    import.meta.env.VITE_GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta/models',
  ).replace(/\/+$/, ''), // URL gốc của Gemini API
  geminiModels: Object.freeze(rawModels.length ? rawModels : ['gemini-3.1-flash-lite']), // Danh sách model AI dự phòng theo thứ tự ưu tiên
})
