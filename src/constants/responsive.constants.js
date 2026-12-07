/**
 * Base Responsive Breakpoints & iPhone Viewport Catalog (iPhone 6 Series → iPhone 18 Pro Max).
 * Tất cả kích thước đều tính theo CSS Viewport (CSS px) — khớp 1-1 với media query trong `src/styles/responsive.css`.
 */

/** Tỷ lệ rem gốc tại mốc chuẩn thiết kế (iPhone 14 Pro / 15 / 16 — 393×852) */
export const BASE_ROOT_FONT_SIZE_PX = 14
export const BROWSER_DEFAULT_FONT_SIZE_PX = 16

/** Điểm ngắt CSS Viewport chuẩn (CSS px) đồng bộ với `src/styles/responsive.css` */
export const RESPONSIVE_BREAKPOINTS = Object.freeze({
  // --- Nhóm chiều rộng mobile (CSS px) ---
  ultraCompactMaxPx: 359, // Dưới 360px (iPhone SE đời đầu 320px / màn phụ Fold)
  compactMinPx: 360, // 360×780 — iPhone 12 mini
  smallMinPx: 375, // 375×667 (6/6s/7/8), 375×812 (X/XS/11 Pro/13 mini)
  standardMinPx: 390, // 390×844 — iPhone 12/13/14/16e/17e
  standardNewMinPx: 393, // 393×852 — iPhone 14 Pro/15/16 (mốc chuẩn thiết kế)
  proMinPx: 402, // 402×874 — iPhone 16 Pro/17/17 Pro/18 Pro
  largeMinPx: 414, // 414×736 (6+/6s+/7+/8+), 414×896 (XR/11/XS Max/11 Pro Max)
  airMinPx: 420, // 420×912 — iPhone Air
  maxMinPx: 428, // 428×926 — iPhone 12 Pro Max/13 Pro Max/14 Plus
  maxNewMinPx: 430, // 430×932 — iPhone 14 Pro Max/15 Plus/15 Pro Max/16 Plus
  proMaxMinPx: 440, // 440×956 — iPhone 16 Pro Max/17 Pro Max/18 Pro Max
  phabletMaxPx: 519, // 441–519px — Phablet / điện thoại màn lớn

  // --- Điểm chuyển đổi khung desktop (.mobile-shell bezel) ---
  desktopShellMinWidthPx: 520, // >= 520px (32.5rem @ 16px)
  desktopShellMinHeightPx: 560, // >= 560px (35rem @ 16px) — tránh bật khung giả lập khi iPhone xoay ngang

  // --- Nhóm chiều cao viewport (CSS px) ---
  landscapeShortMaxHeightPx: 500, // <= 500px (31.25rem @ 16px) — iPhone xoay ngang
  shortViewportMaxHeightPx: 744, // <= 744px (46.5rem @ 16px) — iPhone 6/7/8 (667px) & Plus (736px)
  tallViewportMinHeightPx: 900, // >= 900px (56.25rem @ 16px) — Air / Max / Pro Max
})

/** Mã tầng breakpoint chiều rộng (gán lên `html[data-bp]`) */
export const VIEWPORT_TIERS = Object.freeze({
  ULTRA_COMPACT: 'ultra-compact', // < 360px
  COMPACT: 'compact', // 360–374px (12 mini)
  SMALL: 'small', // 375–389px (6/7/8, X/XS/11 Pro/13 mini)
  STANDARD: 'standard', // 390–401px (12/13/14/15/16/16e/17e)
  PRO: 'pro', // 402–413px (16 Pro/17/17 Pro/18 Pro)
  LARGE: 'large', // 414–427px (Plus, XR/11/XS Max/11 Pro Max, Air)
  MAX: 'max', // 428–439px (12/13/14/15 Pro Max, 14/15/16 Plus)
  PRO_MAX: 'pro-max', // 440–519px (16/17/18 Pro Max & phablet)
  DESKTOP: 'desktop', // >= 520px & height >= 560px (khung iPhone stage)
  LANDSCAPE_MOBILE: 'landscape-mobile', // >= 520px & height < 560px (điện thoại xoay ngang)
})

/** Mã tầng chiều cao viewport (gán lên `html[data-vh]`) */
export const VIEWPORT_HEIGHT_TIERS = Object.freeze({
  LANDSCAPE_SHORT: 'landscape-short', // <= 500px
  SHORT: 'short', // 501–744px (667px, 736px)
  STANDARD: 'standard', // 745–899px (780–896px)
  TALL: 'tall', // >= 900px (912–956px+)
})

/**
 * 12 nhóm kích thước CSS Viewport iPhone ưu tiên kiểm thử (iPhone 6 → iPhone 18 Pro Max).
 */
export const IPHONE_VIEWPORT_GROUPS = Object.freeze([
  Object.freeze({
    id: 'iphone-mini-360',
    label: 'iPhone nhỏ',
    width: 360,
    height: 780,
    tier: VIEWPORT_TIERS.COMPACT,
    heightTier: VIEWPORT_HEIGHT_TIERS.STANDARD,
    models: Object.freeze(['iPhone 12 mini']),
  }),
  Object.freeze({
    id: 'iphone-classic-375',
    label: 'iPhone nhỏ/trung bình',
    width: 375,
    height: 667,
    tier: VIEWPORT_TIERS.SMALL,
    heightTier: VIEWPORT_HEIGHT_TIERS.SHORT,
    models: Object.freeze(['iPhone 6', 'iPhone 6s', 'iPhone 7', 'iPhone 8']),
  }),
  Object.freeze({
    id: 'iphone-notch-375',
    label: 'iPhone tai thỏ',
    width: 375,
    height: 812,
    tier: VIEWPORT_TIERS.SMALL,
    heightTier: VIEWPORT_HEIGHT_TIERS.STANDARD,
    models: Object.freeze(['iPhone X', 'iPhone XS', 'iPhone 11 Pro', 'iPhone 13 mini']),
  }),
  Object.freeze({
    id: 'iphone-standard-390',
    label: 'iPhone tiêu chuẩn',
    width: 390,
    height: 844,
    tier: VIEWPORT_TIERS.STANDARD,
    heightTier: VIEWPORT_HEIGHT_TIERS.STANDARD,
    models: Object.freeze([
      'iPhone 12',
      'iPhone 12 Pro',
      'iPhone 13',
      'iPhone 13 Pro',
      'iPhone 14',
      'iPhone 16e',
      'iPhone 17e',
    ]),
  }),
  Object.freeze({
    id: 'iphone-standard-new-393',
    label: 'iPhone tiêu chuẩn mới',
    width: 393,
    height: 852,
    tier: VIEWPORT_TIERS.STANDARD,
    heightTier: VIEWPORT_HEIGHT_TIERS.STANDARD,
    models: Object.freeze(['iPhone 14 Pro', 'iPhone 15', 'iPhone 15 Pro', 'iPhone 16']),
  }),
  Object.freeze({
    id: 'iphone-pro-402',
    label: 'iPhone màn hình lớn (Pro 6.3")',
    width: 402,
    height: 874,
    tier: VIEWPORT_TIERS.PRO,
    heightTier: VIEWPORT_HEIGHT_TIERS.STANDARD,
    models: Object.freeze(['iPhone 16 Pro', 'iPhone 17', 'iPhone 17 Pro', 'iPhone 18 Pro']),
  }),
  Object.freeze({
    id: 'iphone-plus-414',
    label: 'iPhone Plus',
    width: 414,
    height: 736,
    tier: VIEWPORT_TIERS.LARGE,
    heightTier: VIEWPORT_HEIGHT_TIERS.SHORT,
    models: Object.freeze(['iPhone 6 Plus', 'iPhone 6s Plus', 'iPhone 7 Plus', 'iPhone 8 Plus']),
  }),
  Object.freeze({
    id: 'iphone-large-414',
    label: 'iPhone màn hình lớn',
    width: 414,
    height: 896,
    tier: VIEWPORT_TIERS.LARGE,
    heightTier: VIEWPORT_HEIGHT_TIERS.STANDARD,
    models: Object.freeze(['iPhone XR', 'iPhone 11', 'iPhone XS Max', 'iPhone 11 Pro Max']),
  }),
  Object.freeze({
    id: 'iphone-air-420',
    label: 'iPhone Air',
    width: 420,
    height: 912,
    tier: VIEWPORT_TIERS.LARGE,
    heightTier: VIEWPORT_HEIGHT_TIERS.TALL,
    models: Object.freeze(['iPhone Air']),
  }),
  Object.freeze({
    id: 'iphone-max-428',
    label: 'iPhone Max',
    width: 428,
    height: 926,
    tier: VIEWPORT_TIERS.MAX,
    heightTier: VIEWPORT_HEIGHT_TIERS.TALL,
    models: Object.freeze(['iPhone 12 Pro Max', 'iPhone 13 Pro Max', 'iPhone 14 Plus']),
  }),
  Object.freeze({
    id: 'iphone-max-new-430',
    label: 'iPhone Max mới',
    width: 430,
    height: 932,
    tier: VIEWPORT_TIERS.MAX,
    heightTier: VIEWPORT_HEIGHT_TIERS.TALL,
    models: Object.freeze(['iPhone 14 Pro Max', 'iPhone 15 Plus', 'iPhone 15 Pro Max', 'iPhone 16 Plus']),
  }),
  Object.freeze({
    id: 'iphone-pro-max-440',
    label: 'iPhone Pro Max mới',
    width: 440,
    height: 956,
    tier: VIEWPORT_TIERS.PRO_MAX,
    heightTier: VIEWPORT_HEIGHT_TIERS.TALL,
    models: Object.freeze(['iPhone 16 Pro Max', 'iPhone 17 Pro Max', 'iPhone 18 Pro Max']),
  }),
])
