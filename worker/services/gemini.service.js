import { WORKER_LIMITS } from '../config/env.js'

function supportsThinkingConfig(modelName) {
  return /(2\.5|3\.)/.test(modelName)
}

/**
 * Gọi Gemini SSE API theo danh sách model ưu tiên, tự động failover khi model đầu lỗi/quá tải.
 * Có timeout cho từng upstream request và chuẩn hóa thông báo lỗi an toàn cho client.
 */
export async function streamGeminiChat(payload, config, fetchImpl = fetch) {
  let lastStatus = 502
  let lastReason = 'Upstream AI service unavailable'

  for (const model of config.geminiModels) {
    const generationConfig = supportsThinkingConfig(model)
      ? { ...payload.generationConfig, thinkingConfig: { thinkingBudget: 0 } }
      : payload.generationConfig

    const upstreamBody = JSON.stringify({
      ...(payload.systemInstruction ? { systemInstruction: payload.systemInstruction } : {}),
      contents: payload.contents,
      generationConfig,
    })

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), WORKER_LIMITS.upstreamTimeoutMs)

    try {
      const upstream = await fetchImpl(`${config.geminiApiBase}/${model}:streamGenerateContent?alt=sse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': config.geminiApiKey,
        },
        body: upstreamBody,
        signal: controller.signal,
      })

      if (upstream.ok && upstream.body) {
        return { ok: true, model, stream: upstream.body }
      }

      lastStatus = upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502
      lastReason = `Upstream model "${model}" responded with HTTP ${upstream.status}`
      // Dọn response body để giải phóng kết nối của Workers runtime
      await upstream.body?.cancel?.().catch(() => {})
    } catch (err) {
      lastStatus = err?.name === 'AbortError' ? 504 : 502
      lastReason = err?.name === 'AbortError' ? `Upstream model "${model}" timed out` : 'Upstream network error'
    } finally {
      clearTimeout(timeoutId)
    }
  }

  return { ok: false, status: lastStatus, error: lastReason }
}
