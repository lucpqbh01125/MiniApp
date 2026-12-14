export const BUILD_ID_STORAGE_KEY = 'vnm-build-id'
export const APP_STORAGE_PREFIX = 'vnm-'
export const RELOAD_COOLDOWN_STORAGE_KEY = 'vnm_cache_bust_reload_ts'
export const CACHE_BUST_QUERY_PARAM = '_v'
export const DEFAULT_RELOAD_COOLDOWN_MS = 15_000
export const DEFAULT_VERSION_CHECK_MIN_INTERVAL_MS = 15_000

export function getCurrentBuildId() {
  return typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : ''
}

export function isTrackableBuildId(buildId) {
  return Boolean(buildId && buildId !== 'dev' && !buildId.includes('APP_BUILD_ID'))
}

export function buildCacheBustUrl(href, timestamp = Date.now()) {
  const url = new URL(href)
  url.searchParams.set(CACHE_BUST_QUERY_PARAM, String(timestamp))
  return url.toString()
}

export function cleanCacheBustParam(win = typeof window !== 'undefined' ? window : null) {
  if (!win?.location?.href || typeof win.history?.replaceState !== 'function') return false
  try {
    const url = new URL(win.location.href)
    if (!url.searchParams.has(CACHE_BUST_QUERY_PARAM)) return false
    url.searchParams.delete(CACHE_BUST_QUERY_PARAM)
    const nextUrl = `${url.pathname}${url.search}${url.hash}`
    win.history.replaceState(win.history.state, '', nextUrl)
    return true
  } catch {
    return false
  }
}

export function reloadWithCacheBust({
  cooldownMs = DEFAULT_RELOAD_COOLDOWN_MS,
  now = Date.now(),
  win = typeof window !== 'undefined' ? window : null,
} = {}) {
  if (!win?.location) return false

  let storageOk
  try {
    const lastReloadTs = Number(win.sessionStorage?.getItem(RELOAD_COOLDOWN_STORAGE_KEY) || 0)
    if (lastReloadTs && now - lastReloadTs < cooldownMs) {
      return false
    }
    win.sessionStorage?.setItem(RELOAD_COOLDOWN_STORAGE_KEY, String(now))
    storageOk = Boolean(win.sessionStorage)
  } catch {
    storageOk = false
  }

  if (!storageOk) {
    try {
      const currentUrl = new URL(win.location.href)
      if (currentUrl.searchParams.has(CACHE_BUST_QUERY_PARAM)) {
        return false
      }
    } catch {
      return false
    }
  }

  try {
    const nextHref = buildCacheBustUrl(win.location.href, now)
    if (typeof win.location.replace === 'function') {
      win.location.replace(nextHref)
    } else {
      win.location.href = nextHref
    }
  } catch {
    win.location.reload?.()
  }

  return true
}

export function resetStorageIfBuildChanged({
  buildId = getCurrentBuildId(),
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
  prefix = APP_STORAGE_PREFIX,
  storageKey = BUILD_ID_STORAGE_KEY,
} = {}) {
  if (!isTrackableBuildId(buildId) || !storage) {
    return { reset: false, previousBuildId: null, currentBuildId: buildId, removedKeys: [] }
  }

  try {
    const previousBuildId = storage.getItem(storageKey)
    if (previousBuildId === buildId) {
      return { reset: false, previousBuildId, currentBuildId: buildId, removedKeys: [] }
    }

    const keysToRemove = []
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index)
      if (typeof key === 'string' && key.startsWith(prefix)) {
        keysToRemove.push(key)
      }
    }

    for (const key of keysToRemove) {
      storage.removeItem(key)
    }

    storage.setItem(storageKey, buildId)
    return { reset: true, previousBuildId, currentBuildId: buildId, removedKeys: keysToRemove }
  } catch {
    return { reset: false, previousBuildId: null, currentBuildId: buildId, removedKeys: [] }
  }
}

export function installBuildVersionWatcher({
  buildId = getCurrentBuildId(),
  minIntervalMs = DEFAULT_VERSION_CHECK_MIN_INTERVAL_MS,
  versionUrl = './version.json',
  win = typeof window !== 'undefined' ? window : null,
  doc = typeof document !== 'undefined' ? document : null,
  fetchImpl = typeof fetch === 'function' ? fetch : null,
  onNewBuild = () => reloadWithCacheBust({ win }),
} = {}) {
  if (!isTrackableBuildId(buildId) || !win || !fetchImpl) {
    return { checkNow: async () => false, destroy: () => {} }
  }

  let lastCheckedAt = 0
  let inFlight = false
  let destroyed = false
  let activeController = null

  async function checkNow({ force = false } = {}) {
    if (destroyed || inFlight) return false
    if (win.navigator?.onLine === false) return false

    const now = Date.now()
    if (!force && lastCheckedAt && now - lastCheckedAt < minIntervalMs) {
      return false
    }

    inFlight = true
    lastCheckedAt = now
    const controller = typeof AbortController === 'function' ? new AbortController() : null
    activeController = controller

    try {
      const separator = versionUrl.includes('?') ? '&' : '?'
      const response = await fetchImpl(`${versionUrl}${separator}t=${now}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
        ...(controller ? { signal: controller.signal } : {}),
      })
      if (destroyed || !response?.ok) return false
      const payload = await response.json()
      if (destroyed) return false
      const remoteBuildId = typeof payload?.buildId === 'string' ? payload.buildId.trim() : ''
      if (isTrackableBuildId(remoteBuildId) && remoteBuildId !== buildId) {
        onNewBuild(remoteBuildId)
        return true
      }
      return false
    } catch {
      return false
    } finally {
      if (activeController === controller) activeController = null
      inFlight = false
    }
  }

  const handleVisibilityChange = () => {
    if (!doc || doc.visibilityState === 'visible') {
      void checkNow()
    }
  }

  const handlePageShow = (event) => {
    if (event?.persisted) {
      void checkNow({ force: true })
    }
  }

  const handleOnline = () => {
    void checkNow({ force: true })
  }

  doc?.addEventListener?.('visibilitychange', handleVisibilityChange)
  win.addEventListener?.('pageshow', handlePageShow)
  win.addEventListener?.('online', handleOnline)

  void checkNow({ force: true })

  return {
    checkNow,
    destroy() {
      destroyed = true
      activeController?.abort()
      activeController = null
      doc?.removeEventListener?.('visibilitychange', handleVisibilityChange)
      win.removeEventListener?.('pageshow', handlePageShow)
      win.removeEventListener?.('online', handleOnline)
    },
  }
}
