import { describe, expect, it } from 'vitest'
import { resolveWorkerEnv, validateWorkerEnv } from '../../worker/config/env.js'
import { handleChatRequest, handleHealthRequest } from '../../worker/handlers/chat.handler.js'
import { buildCorsHeaders, isOriginAllowed } from '../../worker/middleware/cors.js'
import { validateChatPayload } from '../../worker/validators/chat.validator.js'

describe('Worker env & CORS middleware', () => {
  it('parses Worker env strictly without hardcoded fallbacks', () => {
    const emptyCfg = resolveWorkerEnv({})
    expect(emptyCfg.geminiApiKey).toBe('')
    expect(emptyCfg.geminiApiBase).toBe('')
    expect(emptyCfg.geminiModels).toEqual([])
    expect(validateWorkerEnv(emptyCfg).ok).toBe(false)

    const validCfg = resolveWorkerEnv({
      GEMINI_API_KEY: '  test-key  ',
      GEMINI_API_BASE: 'https://generativelanguage.googleapis.com/v1beta/models///',
      GEMINI_MODELS: 'model-a, model-b , ',
      ALLOWED_ORIGINS: 'https://miniapp.nongduochai.workers.dev, http://localhost:5173',
    })
    expect(validCfg.geminiApiKey).toBe('test-key')
    expect(validCfg.geminiApiBase).toBe('https://generativelanguage.googleapis.com/v1beta/models')
    expect(validCfg.geminiModels).toEqual(['model-a', 'model-b'])
    expect(validateWorkerEnv(validCfg).ok).toBe(true)
  })

  it('enforces CORS allowlist and exposes X-AI-Model header', () => {
    const allowed = ['https://miniapp.nongduochai.workers.dev', 'http://localhost:5173']
    const reqUrl = new URL('https://miniapp.nongduochai.workers.dev/api/chat')

    expect(isOriginAllowed('', reqUrl, allowed)).toBe(true)
    expect(isOriginAllowed('https://miniapp.nongduochai.workers.dev', reqUrl, allowed)).toBe(true)
    expect(isOriginAllowed('http://localhost:5173', reqUrl, allowed)).toBe(true)
    expect(isOriginAllowed('https://evil.example.com', reqUrl, allowed)).toBe(false)

    const allowedReq = new Request(reqUrl, { headers: { Origin: 'http://localhost:5173' } })
    const corsOk = buildCorsHeaders(allowedReq, allowed)
    expect(corsOk.allowed).toBe(true)
    expect(corsOk.headers['Access-Control-Allow-Origin']).toBe('http://localhost:5173')
    expect(corsOk.headers['Access-Control-Expose-Headers']).toBe('X-AI-Model')

    const blockedReq = new Request(reqUrl, { headers: { Origin: 'https://evil.example.com' } })
    const corsBlocked = buildCorsHeaders(blockedReq, allowed)
    expect(corsBlocked.allowed).toBe(false)
    expect(corsBlocked.headers['Access-Control-Allow-Origin']).toBeUndefined()
  })
})

describe('Worker chat payload validator', () => {
  it('rejects null, primitives, arrays, and empty contents', () => {
    expect(validateChatPayload(null).ok).toBe(false)
    expect(validateChatPayload('hello').ok).toBe(false)
    expect(validateChatPayload([]).ok).toBe(false)
    expect(validateChatPayload({}).ok).toBe(false)
    expect(validateChatPayload({ contents: [] }).ok).toBe(false)
    expect(validateChatPayload({ contents: [{ role: 'user', parts: [{ text: '   ' }] }] }).ok).toBe(false)
  })

  it('sanitizes contents and clamps generationConfig bounds', () => {
    const res = validateChatPayload({
      contents: [
        { role: 'invalid', parts: [{ text: 'skip' }] },
        { role: 'user', parts: [{ text: '  Xin chào  ' }] },
      ],
      generationConfig: {
        temperature: 99,
        topP: -2,
        maxOutputTokens: -50,
      },
    })

    expect(res.ok).toBe(true)
    expect(res.data.contents).toEqual([{ role: 'user', parts: [{ text: 'Xin chào' }] }])
    expect(res.data.generationConfig).toEqual({
      temperature: 2,
      topP: 0.05,
      maxOutputTokens: 32,
    })
  })
})

describe('Worker chat handler integration', () => {
  const baseEnv = {
    GEMINI_API_KEY: 'test-secret',
    GEMINI_API_BASE: 'https://api.example.test/models',
    GEMINI_MODELS: 'model-fail,model-ok',
    ALLOWED_ORIGINS: 'https://miniapp.nongduochai.workers.dev',
  }

  it('blocks unauthorized origin with 403', async () => {
    const req = new Request('https://miniapp.nongduochai.workers.dev/api/chat', {
      method: 'POST',
      headers: { Origin: 'https://attacker.test', 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] }),
    })
    const res = await handleChatRequest(req, baseEnv)
    expect(res.status).toBe(403)
  })

  it('returns 400 immediately on invalid payload without calling upstream', async () => {
    let called = 0
    const fakeFetch = async () => {
      called += 1
      return new Response('', { status: 200 })
    }
    const req = new Request('https://miniapp.nongduochai.workers.dev/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(null),
    })
    const res = await handleChatRequest(req, baseEnv, fakeFetch)
    expect(res.status).toBe(400)
    expect(called).toBe(0)
  })

  it('fails over from failing model to healthy model and sets X-AI-Model', async () => {
    const seenUrls = []
    const fakeFetch = async (url) => {
      seenUrls.push(String(url))
      if (String(url).includes('model-fail')) {
        return new Response('overloaded', { status: 503 })
      }
      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('data: {"candidates":[{"content":{"parts":[{"text":"OK"}]}}]}\n\n'))
          controller.close()
        },
      })
      return new Response(stream, { status: 200 })
    }

    const req = new Request('https://miniapp.nongduochai.workers.dev/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Chào bot' }] }] }),
    })

    const res = await handleChatRequest(req, baseEnv, fakeFetch)
    expect(res.status).toBe(200)
    expect(res.headers.get('X-AI-Model')).toBe('model-ok')
    expect(seenUrls).toHaveLength(2)
  })

  it('reports health status accurately', async () => {
    const req = new Request('https://miniapp.nongduochai.workers.dev/api/health')
    const okRes = handleHealthRequest(req, baseEnv)
    expect(okRes.status).toBe(200)
    const badRes = handleHealthRequest(req, {})
    expect(badRes.status).toBe(503)
  })
})
