const rawModels = String(
  import.meta.env.VITE_GEMINI_MODELS ||
    'gemini-3.1-flash-lite,gemini-flash-lite-latest,gemini-flash-latest',
)
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean)

const geminiApiKey = String(import.meta.env.VITE_GEMINI_API_KEY || '').trim()
const zaloOaId = String(import.meta.env.VITE_ZALO_OA_ID || '').trim()
const zaloPhone = String(import.meta.env.VITE_ZALO_PHONE || '').replace(/\D+/g, '')
const zaloAppId = String(import.meta.env.VITE_ZALO_APP_ID || '').trim()

export const ENV_CONFIG = Object.freeze({
  appName: String(import.meta.env.VITE_APP_NAME || 'Nông Dược HAI').trim(),
  apiBaseUrl: String(import.meta.env.VITE_API_BASE_URL || '/api/v1').trim(),
  useMockApi: import.meta.env.VITE_USE_MOCK !== 'false',
  geminiApiKey,
  hasGeminiKey: Boolean(geminiApiKey),
  geminiApiBase: String(
    import.meta.env.VITE_GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta/models',
  ).replace(/\/+$/, ''),
  geminiModels: Object.freeze(rawModels.length ? rawModels : ['gemini-3.1-flash-lite']),
  zaloOaId,
  zaloPhone,
  zaloAppId,
})
