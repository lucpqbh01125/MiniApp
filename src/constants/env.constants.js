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
  appName: String(import.meta.env.VITE_APP_NAME || 'Nông Dược HAI').trim(),
  apiBaseUrl: String(import.meta.env.VITE_API_BASE_URL || '/api/v1').trim(),
  useMockApi: import.meta.env.VITE_USE_MOCK !== 'false',
  aiProxyUrl,
  geminiApiKey,
  hasGeminiKey: Boolean(geminiApiKey),
  geminiApiBase: String(
    import.meta.env.VITE_GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta/models',
  ).replace(/\/+$/, ''),
  geminiModels: Object.freeze(rawModels.length ? rawModels : ['gemini-3.1-flash-lite']),
})
