import { resolveWorkerEnv, validateWorkerEnv, WORKER_LIMITS } from '../config/env.js'
import { buildCorsHeaders } from '../middleware/cors.js'
import { streamGeminiChat } from '../services/gemini.service.js'
import { emptyResponse, jsonResponse, sseResponse } from '../utils/http.js'
import { validateChatPayload } from '../validators/chat.validator.js'

/** Đọc JSON body có giới hạn dung lượng để chống payload quá lớn */
async function readBoundedJson(request, maxBytes) {
  const declaredLength = Number(request.headers.get('Content-Length'))
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return { ok: false, status: 413, error: 'Payload too large' }
  }

  let rawText = ''
  if (request.body && typeof request.body.getReader === 'function') {
    const reader = request.body.getReader()
    const decoder = new TextDecoder()
    let totalBytes = 0
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        totalBytes += value.byteLength
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {})
          return { ok: false, status: 413, error: 'Payload too large' }
        }
        rawText += decoder.decode(value, { stream: true })
      }
      rawText += decoder.decode()
    } catch {
      return { ok: false, status: 400, error: 'Unable to read request body' }
    }
  } else {
    try {
      rawText = await request.text()
    } catch {
      return { ok: false, status: 400, error: 'Unable to read request body' }
    }
    const byteLength = new TextEncoder().encode(rawText).byteLength
    if (byteLength > maxBytes) {
      return { ok: false, status: 413, error: 'Payload too large' }
    }
  }

  try {
    return { ok: true, data: JSON.parse(rawText) }
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON body' }
  }
}

/** Handler chính cho endpoint `POST /api/chat` */
export async function handleChatRequest(request, env, fetchImpl = fetch) {
  const config = resolveWorkerEnv(env)
  const cors = buildCorsHeaders(request, config.allowedOrigins)

  if (!cors.allowed) {
    return jsonResponse({ error: 'Origin not allowed' }, 403, cors.headers)
  }

  if (request.method === 'OPTIONS') {
    return emptyResponse(204, cors.headers)
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, cors.headers)
  }

  const envCheck = validateWorkerEnv(config)
  if (!envCheck.ok) {
    return jsonResponse({ error: 'AI service is temporarily unavailable' }, 503, cors.headers)
  }

  const parsedBody = await readBoundedJson(request, WORKER_LIMITS.maxBodyBytes)
  if (!parsedBody.ok) {
    return jsonResponse({ error: parsedBody.error }, parsedBody.status, cors.headers)
  }

  const validated = validateChatPayload(parsedBody.data)
  if (!validated.ok) {
    return jsonResponse({ error: validated.error }, 400, cors.headers)
  }

  const result = await streamGeminiChat(validated.data, config, fetchImpl)
  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status, cors.headers)
  }

  return sseResponse(result.stream, {
    model: result.model,
    headers: cors.headers,
  })
}

/** Handler kiểm tra tình trạng Worker tại `GET /api/health` */
export function handleHealthRequest(request, env) {
  const config = resolveWorkerEnv(env)
  const envCheck = validateWorkerEnv(config)
  return jsonResponse(
    {
      status: envCheck.ok ? 'ok' : 'degraded',
      aiConfigured: envCheck.ok,
      modelsCount: config.geminiModels.length,
    },
    envCheck.ok ? 200 : 503,
  )
}
