import { WORKER_LIMITS } from '../config/env.js'

const VALID_ROLES = new Set(['user', 'model'])

function clampNumber(value, fallback, min, max) {
  if (
    value === null ||
    value === undefined ||
    typeof value === 'boolean' ||
    typeof value === 'object' ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    return fallback
  }
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return fallback
  return Math.min(max, Math.max(min, numericValue))
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

/**
 * Chuẩn hóa & kiểm tra payload gửi lên `/api/chat` trước khi gọi Gemini upstream.
 * Pure function — không phụ thuộc runtime Cloudflare, dễ viết unit test.
 */
export function validateChatPayload(rawBody) {
  if (!isPlainObject(rawBody)) {
    return { ok: false, error: 'Request body must be a JSON object' }
  }

  if (!Array.isArray(rawBody.contents) || rawBody.contents.length === 0) {
    return { ok: false, error: 'contents must be a non-empty array' }
  }

  const sanitizedContents = []
  for (const turn of rawBody.contents.slice(-WORKER_LIMITS.maxConversationTurns)) {
    if (!isPlainObject(turn) || !VALID_ROLES.has(turn.role) || !Array.isArray(turn.parts)) {
      continue
    }
    const sanitizedParts = turn.parts
      .filter((part) => isPlainObject(part) && typeof part.text === 'string' && part.text.trim())
      .map((part) => ({
        text: part.text.trim().slice(0, WORKER_LIMITS.maxMessageChars),
      }))

    if (sanitizedParts.length > 0) {
      sanitizedContents.push({ role: turn.role, parts: sanitizedParts })
    }
  }

  if (sanitizedContents.length === 0) {
    return { ok: false, error: 'contents must include at least one non-empty text message' }
  }

  let systemInstruction
  if (isPlainObject(rawBody.systemInstruction) && Array.isArray(rawBody.systemInstruction.parts)) {
    const systemParts = rawBody.systemInstruction.parts
      .filter((part) => isPlainObject(part) && typeof part.text === 'string' && part.text.trim())
      .map((part) => ({
        text: part.text.trim().slice(0, WORKER_LIMITS.maxSystemPromptChars),
      }))
    if (systemParts.length > 0) {
      systemInstruction = { parts: systemParts }
    }
  }

  const rawGen = isPlainObject(rawBody.generationConfig) ? rawBody.generationConfig : {}
  const generationConfig = {
    temperature: clampNumber(
      rawGen.temperature,
      WORKER_LIMITS.defaultTemperature,
      WORKER_LIMITS.minTemperature,
      WORKER_LIMITS.maxTemperature,
    ),
    topP: clampNumber(
      rawGen.topP,
      WORKER_LIMITS.defaultTopP,
      WORKER_LIMITS.minTopP,
      WORKER_LIMITS.maxTopP,
    ),
    maxOutputTokens: Math.round(
      clampNumber(
        rawGen.maxOutputTokens,
        WORKER_LIMITS.defaultMaxOutputTokens,
        WORKER_LIMITS.minMaxOutputTokens,
        WORKER_LIMITS.maxMaxOutputTokens,
      ),
    ),
  }

  return {
    ok: true,
    data: {
      ...(systemInstruction ? { systemInstruction } : {}),
      contents: sanitizedContents,
      generationConfig,
    },
  }
}
