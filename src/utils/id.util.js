export function createId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function createIdempotencyKey(scope = 'req') {
  if (globalThis.crypto?.randomUUID) {
    return `${scope}-${globalThis.crypto.randomUUID()}`
  }
  return createId(scope)
}

export function createVoucherCode(rewardId = 'REWD') {
  const slug = String(rewardId).replace(/^v-/, '').slice(0, 4).toUpperCase() || 'VNM'
  const num = Math.floor(1000 + Math.random() * 9000)
  return `VNM-${slug}-${num}`
}

export function createEventCode(eventId = 'EVNT') {
  const slug = String(eventId).slice(0, 4).toUpperCase()
  const num = Math.floor(100 + Math.random() * 900)
  return `EV-${slug}-${num}`
}
