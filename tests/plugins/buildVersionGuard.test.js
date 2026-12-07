import { describe, expect, it, vi } from 'vitest'
import {
  BUILD_ID_STORAGE_KEY,
  buildCacheBustUrl,
  cleanCacheBustParam,
  installBuildVersionWatcher,
  reloadWithCacheBust,
  resetStorageIfBuildChanged,
} from '@/plugins/buildVersionGuard'

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial))
  return {
    get length() {
      return map.size
    },
    key(index) {
      return Array.from(map.keys())[index] ?? null
    },
    getItem(key) {
      return map.has(key) ? map.get(key) : null
    },
    setItem(key, value) {
      map.set(key, String(value))
    },
    removeItem(key) {
      map.delete(key)
    },
    snapshot() {
      return Object.fromEntries(map.entries())
    },
  }
}

describe('buildVersionGuard', () => {
  it('xóa toàn bộ khóa vnm-* và lưu buildId mới khi đổi bản build', () => {
    const storage = createMemoryStorage({
      [BUILD_ID_STORAGE_KEY]: '20261206-old1',
      'vnm-user-state-v3-u1': '{"points":999}',
      'vnm-notifs-v2-u1': '[]',
      'vnm-chatbot-v2-u1': '[]',
      'other-app-key': 'keep-me',
    })

    const result = resetStorageIfBuildChanged({
      buildId: '20261207-new2',
      storage,
    })

    expect(result.reset).toBe(true)
    expect(result.previousBuildId).toBe('20261206-old1')
    expect(result.removedKeys).toEqual(
      expect.arrayContaining([
        BUILD_ID_STORAGE_KEY,
        'vnm-user-state-v3-u1',
        'vnm-notifs-v2-u1',
        'vnm-chatbot-v2-u1',
      ]),
    )
    expect(storage.snapshot()).toEqual({
      'other-app-key': 'keep-me',
      [BUILD_ID_STORAGE_KEY]: '20261207-new2',
    })
  })

  it('không reset khi buildId trùng khớp hoặc ở chế độ dev', () => {
    const storage = createMemoryStorage({
      [BUILD_ID_STORAGE_KEY]: '20261207-same',
      'vnm-user-state-v3-u1': '{"points":500}',
    })

    expect(resetStorageIfBuildChanged({ buildId: '20261207-same', storage }).reset).toBe(false)
    expect(resetStorageIfBuildChanged({ buildId: 'dev', storage }).reset).toBe(false)
    expect(storage.getItem('vnm-user-state-v3-u1')).toBe('{"points":500}')
  })

  it('tạo URL phá cache giữ nguyên hash route và query sẵn có', () => {
    const nextUrl = buildCacheBustUrl(
      'https://lucpqbh01125.github.io/MiniApp/?ref=zalo#/san-pham/npk-16',
      1733567890,
    )
    expect(nextUrl).toBe('https://lucpqbh01125.github.io/MiniApp/?ref=zalo&_v=1733567890#/san-pham/npk-16')
  })

  it('dọn sạch tham số _v sau khi boot thành công và giữ nguyên hash', () => {
    const replaceState = vi.fn()
    const win = {
      location: { href: 'https://lucpqbh01125.github.io/MiniApp/?_v=1733567890#/tin-tuc' },
      history: { state: { pos: 1 }, replaceState },
    }

    expect(cleanCacheBustParam(win)).toBe(true)
    expect(replaceState).toHaveBeenCalledWith({ pos: 1 }, '', '/MiniApp/#/tin-tuc')
  })

  it('chặn vòng lặp reload liên tục trong thời gian cooldown', () => {
    const sessionStorage = createMemoryStorage()
    const replace = vi.fn()
    const win = {
      sessionStorage,
      location: { href: 'https://lucpqbh01125.github.io/MiniApp/#/', replace },
    }

    expect(reloadWithCacheBust({ now: 100_000, cooldownMs: 15_000, win })).toBe(true)
    expect(reloadWithCacheBust({ now: 105_000, cooldownMs: 15_000, win })).toBe(false)
    expect(reloadWithCacheBust({ now: 116_000, cooldownMs: 15_000, win })).toBe(true)
    expect(replace).toHaveBeenCalledTimes(2)
  })

  it('phát hiện buildId mới từ version.json và kích hoạt callback reload', async () => {
    const onNewBuild = vi.fn()
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ buildId: '20261207-newer' }),
    })
    const win = {
      navigator: { onLine: true },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }
    const doc = {
      visibilityState: 'visible',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }

    const watcher = installBuildVersionWatcher({
      buildId: '20261207-older',
      win,
      doc,
      fetchImpl,
      onNewBuild,
    })

    await vi.waitFor(() => {
      expect(onNewBuild).toHaveBeenCalledWith('20261207-newer')
    })

    watcher.destroy()
  })
})
