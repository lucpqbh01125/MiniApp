/**
 * Helper tạo HTTP Response chuẩn hóa cho Cloudflare Worker.
 */

export function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return Response.json(payload, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  })
}

export function emptyResponse(status = 204, extraHeaders = {}) {
  return new Response(null, {
    status,
    headers: extraHeaders,
  })
}

export function sseResponse(streamBody, { model, headers = {} } = {}) {
  return new Response(streamBody, {
    status: 200,
    headers: {
      ...headers,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      ...(model ? { 'X-AI-Model': model } : {}),
    },
  })
}
