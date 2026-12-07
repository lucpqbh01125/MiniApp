import {
  BASE_ROOT_FONT_SIZE_PX,
  IPHONE_VIEWPORT_GROUPS,
  RESPONSIVE_BREAKPOINTS,
  VIEWPORT_HEIGHT_TIERS,
  VIEWPORT_TIERS,
} from '@/constants/responsive.constants'

/**
 * Đọc kích thước font gốc (`html`) thực tế tính bằng px theo viewport hiện tại.
 * An toàn cho môi trường SSR / Vitest khi không có DOM.
 */
export function getRootFontSizePx() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return BASE_ROOT_FONT_SIZE_PX
  }
  const computed = Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize)
  return Number.isFinite(computed) && computed > 0 ? computed : BASE_ROOT_FONT_SIZE_PX
}

/**
 * Quy đổi tọa độ/kích thước px động (ví dụ: cử chỉ kéo thả, pan zoom, pull-to-refresh)
 * sang chuỗi `rem` khớp chính xác với root font-size đang kích hoạt ở mọi kích thước màn hình.
 */
export function pxToRem(px, rootFontSizePx = getRootFontSizePx()) {
  const numericPx = Number(px)
  const safePx = Number.isFinite(numericPx) ? numericPx : 0
  const numericRoot = Number(rootFontSizePx)
  const safeRoot = Number.isFinite(numericRoot) && numericRoot > 0 ? numericRoot : BASE_ROOT_FONT_SIZE_PX
  return `${(safePx / safeRoot).toFixed(4)}rem`
}

/**
 * Kiểm tra viewport hiện tại có đang ở chế độ khung giả lập iPhone trên desktop/tablet hay không.
 * Yêu cầu đồng thời chiều rộng >= 520px và chiều cao >= 560px để không nhầm iPhone xoay ngang.
 */
export function isDesktopShellViewport(width, height) {
  return (
    Number(width) >= RESPONSIVE_BREAKPOINTS.desktopShellMinWidthPx &&
    Number(height) >= RESPONSIVE_BREAKPOINTS.desktopShellMinHeightPx
  )
}

/**
 * Xác định tầng breakpoint chiều rộng theo bảng CSS Viewport (320px → 440px+ → desktop/landscape).
 */
export function resolveViewportTier(width, height = 852) {
  const safeWidth = Math.max(0, Number(width) || 0)
  const safeHeight = Math.max(0, Number(height) || 0)

  if (safeWidth >= RESPONSIVE_BREAKPOINTS.desktopShellMinWidthPx) {
    return safeHeight >= RESPONSIVE_BREAKPOINTS.desktopShellMinHeightPx
      ? VIEWPORT_TIERS.DESKTOP
      : VIEWPORT_TIERS.LANDSCAPE_MOBILE
  }
  if (safeWidth >= RESPONSIVE_BREAKPOINTS.proMaxMinPx) return VIEWPORT_TIERS.PRO_MAX
  if (safeWidth >= RESPONSIVE_BREAKPOINTS.maxMinPx) return VIEWPORT_TIERS.MAX
  if (safeWidth >= RESPONSIVE_BREAKPOINTS.largeMinPx) return VIEWPORT_TIERS.LARGE
  if (safeWidth >= RESPONSIVE_BREAKPOINTS.proMinPx) return VIEWPORT_TIERS.PRO
  if (safeWidth >= RESPONSIVE_BREAKPOINTS.standardMinPx) return VIEWPORT_TIERS.STANDARD
  if (safeWidth >= RESPONSIVE_BREAKPOINTS.smallMinPx) return VIEWPORT_TIERS.SMALL
  if (safeWidth >= RESPONSIVE_BREAKPOINTS.compactMinPx) return VIEWPORT_TIERS.COMPACT
  return VIEWPORT_TIERS.ULTRA_COMPACT
}

/**
 * Xác định tầng chiều cao viewport để tối ưu hero, header, dock và chiều cao bottom sheet.
 */
export function resolveViewportHeightTier(height) {
  const safeHeight = Math.max(0, Number(height) || 0)
  if (safeHeight <= RESPONSIVE_BREAKPOINTS.landscapeShortMaxHeightPx) {
    return VIEWPORT_HEIGHT_TIERS.LANDSCAPE_SHORT
  }
  if (safeHeight <= RESPONSIVE_BREAKPOINTS.shortViewportMaxHeightPx) {
    return VIEWPORT_HEIGHT_TIERS.SHORT
  }
  if (safeHeight >= RESPONSIVE_BREAKPOINTS.tallViewportMinHeightPx) {
    return VIEWPORT_HEIGHT_TIERS.TALL
  }
  return VIEWPORT_HEIGHT_TIERS.STANDARD
}

/**
 * Tìm nhóm iPhone CSS Viewport gần khớp nhất (chỉ áp dụng cho mobile portrait).
 */
export function matchIphoneViewportGroup(width, height) {
  const safeWidth = Math.round(Number(width) || 0)
  const safeHeight = Math.round(Number(height) || 0)
  if (safeWidth >= RESPONSIVE_BREAKPOINTS.desktopShellMinWidthPx || safeWidth > safeHeight) {
    return null
  }

  const exact = IPHONE_VIEWPORT_GROUPS.find(
    (group) => group.width === safeWidth && group.height === safeHeight,
  )
  if (exact) return exact

  let closest = null
  let smallestScore = Number.POSITIVE_INFINITY
  for (const group of IPHONE_VIEWPORT_GROUPS) {
    const score = Math.abs(group.width - safeWidth) * 3 + Math.abs(group.height - safeHeight)
    if (score < smallestScore) {
      smallestScore = score
      closest = group
    }
  }
  return closest
}

/**
 * Tổng hợp hồ sơ responsive đầy đủ từ kích thước CSS Viewport `(width, height)`.
 */
export function resolveViewportProfile(width, height) {
  const safeWidth = Math.max(0, Math.round(Number(width) || 0))
  const safeHeight = Math.max(0, Math.round(Number(height) || 0))
  const tier = resolveViewportTier(safeWidth, safeHeight)
  const heightTier = resolveViewportHeightTier(safeHeight)
  const isDesktopShell = isDesktopShellViewport(safeWidth, safeHeight)
  const isLandscapeMobile = tier === VIEWPORT_TIERS.LANDSCAPE_MOBILE
  const orientation = safeWidth > safeHeight ? 'landscape' : 'portrait'

  return {
    width: safeWidth,
    height: safeHeight,
    tier,
    heightTier,
    orientation,
    isDesktopShell,
    isCompactWidth:
      tier === VIEWPORT_TIERS.ULTRA_COMPACT ||
      tier === VIEWPORT_TIERS.COMPACT ||
      tier === VIEWPORT_TIERS.SMALL,
    isLargePhone:
      tier === VIEWPORT_TIERS.LARGE || tier === VIEWPORT_TIERS.MAX || tier === VIEWPORT_TIERS.PRO_MAX,
    isShortHeight:
      heightTier === VIEWPORT_HEIGHT_TIERS.SHORT || heightTier === VIEWPORT_HEIGHT_TIERS.LANDSCAPE_SHORT,
    isLandscapeMobile,
    matchedGroup: matchIphoneViewportGroup(safeWidth, safeHeight),
  }
}
