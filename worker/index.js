function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*'
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname === '/api/chat') {
      const cors = corsHeaders(request)

      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: cors })
      }

      if (request.method !== 'POST') {
        return Response.json({ error: 'Method not allowed' }, { status: 405, headers: cors })
      }

      const apiKey = typeof env.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : ''
      if (!apiKey) {
        return Response.json({ error: 'GEMINI_API_KEY secret is not configured' }, { status: 500, headers: cors })
      }

      const apiBase = typeof env.GEMINI_API_BASE === 'string' ? env.GEMINI_API_BASE.trim().replace(/\/+$/, '') : ''
      const models = (typeof env.GEMINI_MODELS === 'string' ? env.GEMINI_MODELS : '')
        .split(',')
        .map((modelName) => modelName.trim())
        .filter(Boolean)

      if (!apiBase || !models.length) {
        return Response.json(
          { error: 'GEMINI_API_BASE or GEMINI_MODELS is not configured on Worker env' },
          { status: 500, headers: cors },
        )
      }

      let body
      try {
        body = await request.json()
      } catch {
        return Response.json({ error: 'Invalid JSON body' }, { status: 400, headers: cors })
      }

      const baseGenConfig = {
        temperature: typeof body?.generationConfig?.temperature === 'number' ? body.generationConfig.temperature : 0.8,
        topP: typeof body?.generationConfig?.topP === 'number' ? body.generationConfig.topP : 0.92,
        maxOutputTokens: Math.min(Number(body?.generationConfig?.maxOutputTokens) || 420, 600),
      }

      let lastError = 'Upstream Gemini error'
      let lastStatus = 502

      for (const model of models) {
        const generationConfig = /(2\.5|3\.)/.test(model)
          ? { ...baseGenConfig, thinkingConfig: { thinkingBudget: 0 } }
          : baseGenConfig

        const upstreamPayload = JSON.stringify({
          systemInstruction: body.systemInstruction,
          contents: Array.isArray(body.contents) ? body.contents.slice(-10) : [],
          generationConfig,
        })

        try {
          const upstream = await fetch(`${apiBase}/${model}:streamGenerateContent?alt=sse`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: upstreamPayload,
          })

          if (!upstream.ok) {
            lastStatus = upstream.status
            const detail = (await upstream.text()).slice(0, 300)
            lastError = `${model}: HTTP ${upstream.status} ${detail}`
            continue
          }

          return new Response(upstream.body, {
            status: 200,
            headers: {
              ...cors,
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache',
              'X-AI-Model': model,
            },
          })
        } catch (err) {
          lastError = `${model}: ${err?.message || 'network error'}`
        }
      }

      return Response.json({ error: lastError }, { status: lastStatus, headers: cors })
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request)
    }

    return new Response('Not Found', { status: 404 })
  },
}
