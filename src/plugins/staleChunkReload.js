import { CACHE_BUST_QUERY_PARAM, reloadWithCacheBust } from './buildVersionGuard'

const RELOAD_STORAGE_KEY = 'vnm_stale_chunk_reloaded'

function isChunkLoadError(err) {
  const message = String(err?.message || err || '')
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('error loading dynamically imported module') ||
    message.includes('Unable to preload CSS') ||
    /Loading chunk [\w-]+ failed/i.test(message) ||
    /MIME type/i.test(message)
  )
}

function reloadOnceForStaleChunk() {
  if (typeof window === 'undefined') return
  let storageOk
  try {
    const alreadyReloaded = sessionStorage.getItem(RELOAD_STORAGE_KEY)
    if (alreadyReloaded === window.location.href) return
    sessionStorage.setItem(RELOAD_STORAGE_KEY, window.location.href)
    storageOk = true
  } catch {
    storageOk = false
  }
  if (!storageOk) {
    try {
      if (new URL(window.location.href).searchParams.has(CACHE_BUST_QUERY_PARAM)) return
    } catch {
      return
    }
  }
  reloadWithCacheBust()
}

export function installStaleChunkReload(router) {
  if (typeof window === 'undefined') return

  window.addEventListener('vite:preloadError', (event) => {
    event?.preventDefault?.()
    reloadOnceForStaleChunk()
  })

  window.addEventListener('unhandledrejection', (event) => {
    if (isChunkLoadError(event?.reason)) {
      event.preventDefault()
      reloadOnceForStaleChunk()
    }
  })

  router?.onError?.((err) => {
    if (isChunkLoadError(err)) {
      reloadOnceForStaleChunk()
    }
  })

  router?.isReady?.().then(() => {
    try {
      sessionStorage.removeItem(RELOAD_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  })
}
