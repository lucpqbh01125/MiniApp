import { ENV_CONFIG, UI_TIMING } from '@/constants'
import { chatbotState } from '@/stores'
import { buildCompactSystemPrompt, buildConversationContents } from './prompt.builder'

const DEFAULT_GENERATION_CONFIG = Object.freeze({
  temperature: 0.8,
  topP: 0.92,
  maxOutputTokens: 420,
})

/** Lấy toàn bộ text từ mảng parts của một chunk Gemini SSE */
function extractCandidateText(jsonPayload) {
  const parts = jsonPayload?.candidates?.[0]?.content?.parts
  if (!Array.isArray(parts)) return ''
  return parts
    .map((part) => (typeof part?.text === 'string' ? part.text : ''))
    .join('')
}

/** Parse một dòng SSE `data: {...}` và trả về đoạn text mới (nếu có) */
export function parseGeminiSseLine(rawLine) {
  const trimmedLine = String(rawLine || '').trim()
  if (!trimmedLine.startsWith('data: ')) return ''
  const dataPayload = trimmedLine.slice(6).trim()
  if (!dataPayload || dataPayload === '[DONE]') return ''
  try {
    return extractCandidateText(JSON.parse(dataPayload))
  } catch {
    return ''
  }
}

/** Đọc luồng SSE từ Gemini/Worker, đảm bảo ghép đủ tất cả parts và xả hết buffer cuối */
export async function readGeminiSseStream(response, onChunk) {
  if (!response.body || typeof response.body.getReader !== 'function') {
    const rawBody = await response.text()
    let combined = ''
    for (const line of rawBody.split('\n')) {
      combined += parseGeminiSseLine(line)
    }
    const cleanText = combined.replace(/\*\*/g, '').trim()
    if (cleanText && onChunk) onChunk(cleanText)
    return cleanText
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const rawLine of lines) {
      const piece = parseGeminiSseLine(rawLine)
      if (piece) {
        fullText += piece
        onChunk?.(fullText.replace(/\*\*/g, ''))
      }
    }
  }

  // Xả phần cuối của TextDecoder & buffer còn lại nếu không kết thúc bằng '\n'
  buffer += decoder.decode()
  if (buffer.trim()) {
    const trailingPiece = parseGeminiSseLine(buffer)
    if (trailingPiece) {
      fullText += trailingPiece
      onChunk?.(fullText.replace(/\*\*/g, ''))
    }
  }

  return fullText.replace(/\*\*/g, '').trim()
}

export function resolveRuntimeApiKey() {
  return String(chatbotState.sessionApiKey || ENV_CONFIG.geminiApiKey || '').trim()
}

/** Gọi AI qua Worker proxy (luồng chuẩn trên production — không lộ API key) */
export async function streamProxyReply(userText, product = null, onChunk = null, externalSignal = null) {
  const proxyUrl = ENV_CONFIG.aiProxyUrl
  if (!proxyUrl || externalSignal?.aborted) return null

  const controller = new AbortController()
  const onExternalAbort = () => controller.abort()
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true })
  const timeoutTimer = setTimeout(() => controller.abort(), UI_TIMING.chatProxyTimeoutMs)

  try {
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildCompactSystemPrompt(userText, product) }] },
        contents: buildConversationContents(userText),
        generationConfig: DEFAULT_GENERATION_CONFIG,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      chatbotState.lastApiError = 'FALLBACK_LOCAL'
      return null
    }

    const trimmed = await readGeminiSseStream(response, onChunk)
    if (!trimmed) {
      chatbotState.lastApiError = 'FALLBACK_LOCAL'
      return null
    }

    chatbotState.activeModel = response.headers.get('x-ai-model') || (ENV_CONFIG.geminiModels[0] ?? '')
    chatbotState.lastApiError = ''
    return trimmed
  } catch {
    chatbotState.lastApiError = 'FALLBACK_LOCAL'
    return null
  } finally {
    clearTimeout(timeoutTimer)
    externalSignal?.removeEventListener('abort', onExternalAbort)
  }
}

/** Gọi trực tiếp Gemini API khi phát triển cục bộ hoặc người dùng nhập session key */
export async function streamGeminiReply(userText, product = null, onChunk = null, externalSignal = null) {
  const apiKey = resolveRuntimeApiKey()
  if (!apiKey || !ENV_CONFIG.geminiApiBase || !ENV_CONFIG.geminiModels.length || externalSignal?.aborted) return null

  const systemPrompt = buildCompactSystemPrompt(userText, product)
  const contents = buildConversationContents(userText)

  for (const model of ENV_CONFIG.geminiModels) {
    if (externalSignal?.aborted) return null
    const controller = new AbortController()
    const onExternalAbort = () => controller.abort()
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true })
    const timeoutTimer = setTimeout(() => controller.abort(), UI_TIMING.chatDirectApiTimeoutMs)

    const generationConfig = /(2\.5|3\.)/.test(model)
      ? { ...DEFAULT_GENERATION_CONFIG, thinkingConfig: { thinkingBudget: 0 } }
      : DEFAULT_GENERATION_CONFIG

    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig,
    })

    try {
      const response = await fetch(`${ENV_CONFIG.geminiApiBase}/${model}:streamGenerateContent?alt=sse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: payload,
        signal: controller.signal,
      })

      if (!response.ok) continue

      const trimmed = await readGeminiSseStream(response, onChunk)
      if (!trimmed) continue

      chatbotState.activeModel = model
      chatbotState.lastApiError = ''
      return trimmed
    } catch {
      // Thử model tiếp theo trong danh sách cấu hình
    } finally {
      clearTimeout(timeoutTimer)
      externalSignal?.removeEventListener('abort', onExternalAbort)
    }
  }

  chatbotState.lastApiError = 'FALLBACK_LOCAL'
  return null
}
