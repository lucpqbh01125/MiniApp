import { ENV_CONFIG } from './env.constants'

export const LOCALES = Object.freeze({
  VI: 'vi',
  EN: 'en',
})

export const LOCALE_TAGS = Object.freeze({
  [LOCALES.VI]: 'vi-VN',
  [LOCALES.EN]: 'en-US',
})

export const APP_CONFIG = Object.freeze({
  brandName: ENV_CONFIG.appName,
  defaultLocale: LOCALES.VI,
  mobileMaxWidthPx: 430,
  toastDurationMs: 3600,
  apiBaseUrl: ENV_CONFIG.apiBaseUrl,
  useMockApi: ENV_CONFIG.useMockApi,
  mockDelayMs: {
    fast: 250,
    submit: 500,
    redeem: 700,
  },
})

export const STORAGE_KEYS = Object.freeze({
  assignedUserId: 'vnm-assigned-user-v2',
  memberStatePrefix: 'vnm-user-state-v3-',
  authSession: 'vnm-auth-session-v1',
  customUsers: 'vnm-custom-users-v1',
  locale: 'vnm-locale-v1',
  notificationsPrefix: 'vnm-notifs-v2-',
  simSettings: 'vnm-notif-sim-v2',
  soundEnabled: 'vnm-sound-v2',
  chatbotPrefix: 'vnm-chatbot-v2-',
  liveNewsState: 'vnm-live-news-v1',
})

export const IMAGE_ASSETS = Object.freeze({
  LOGO_HAI: 'logo-hai.png',
  HERO_HOME: 'hero-home.jpg',
  PROFILE_BANNER: 'profile-banner.jpg',
  ABOUT_STORE: 'about-store.jpg',
  PRODUCTS: Object.freeze({
    NPK: 'prod-3d-npk.jpg',
    HUU_CO: 'prod-3d-huu-co.jpg',
    KALI: 'prod-3d-kali.jpg',
    TRU_RAY: 'prod-3d-tru-ray.jpg',
    PHONG_NAM: 'prod-3d-phong-nam.jpg',
    LUA_DX: 'prod-3d-lua-dx.jpg',
    RAU_AN_LA: 'prod-3d-rau-an-la.jpg',
    SINH_HOC_X: 'prod-3d-sinh-hoc-x.jpg',
    TRICHODERMA: 'prod-3d-trichoderma.jpg',
    BINH_XIT: 'prod-3d-binh-xit.jpg',
    CANXI_BO: 'prod-3d-canxi-bo.jpg',
    AMINO_ROOT: 'prod-3d-amino-root.jpg',
    CHELATE_TE: 'prod-3d-chelate.jpg',
    BIO_OIL: 'prod-3d-bio-oil.jpg',
    DUA_LEO: 'prod-3d-dua-leo.jpg',
    KEO_CAT: 'prod-3d-keo-cat.jpg',
  }),
  NEWS: Object.freeze({
    N1: 'news-1.jpg',
    N2: 'news-2.jpg',
    N3: 'news-3.jpg',
    N4: 'news-4.jpg',
    N5: 'news-5.jpg',
    N6: 'news-6.jpg',
  }),
  EVENTS: Object.freeze({
    E1: 'event-1.jpg',
    E2: 'event-2.jpg',
    E3: 'event-3.jpg',
    E4: 'event-4.jpg',
  }),
  AVATARS: Object.freeze({
    MINH: 'nv-minh.jpg',
    TUANANH: 'nv-tuananh.jpg',
    LUC: 'nv-luc.jpg',
    TRANG: 'nv-trang.jpg',
    KHANH: 'nv-khanh.jpg',
  }),
})

export const STORE_INFO = Object.freeze({
  name: 'Nông Dược HAI',
  phone: '0900 000 000',
  zaloOA: 'Nông Dược HAI OA',
  zaloOaId: ENV_CONFIG.zaloOaId || '',
  zaloPhone: ENV_CONFIG.zaloPhone || '0900000000',
  zaloUrl: `https://zalo.me/${ENV_CONFIG.zaloOaId || ENV_CONFIG.zaloPhone || '0900000000'}`,
  address: {
    vi: '123 Quốc lộ 30, xã Mỹ Tân, TP. Cao Lãnh, Đồng Tháp',
    en: '123 National Hwy 30, My Tan, Cao Lanh, Dong Thap',
  },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=123+Quoc+lo+30+My+Tan+Cao+Lanh+Dong+Thap',
  hours: {
    vi: '6:30 – 18:30, tất cả các ngày',
    en: '6:30 AM – 6:30 PM, daily',
  },
  slogan: {
    vi: 'Chăm cây đúng mùa, vườn khỏe mỗi ngày',
    en: 'Seasonal crop care, healthier gardens every day',
  },
})

export const ROUTE_PATHS = Object.freeze({
  HOME: '/',
  ABOUT: '/gioi-thieu',
  NEWS: '/tin-tuc',
  NEWS_DETAIL: '/tin-tuc/:id',
  PRODUCTS: '/san-pham',
  PRODUCT_DETAIL: '/san-pham/:id',
  POINTS: '/tich-diem',
  VOUCHERS: '/uu-dai',
  REVIEWS: '/danh-gia',
  REVIEW_WRITE: '/danh-gia/viet',
  EVENTS: '/su-kien',
  EVENT_DETAIL: '/su-kien/:id',
  ACCOUNT: '/tai-khoan',
  FARM: '/ho-so-vuon',
  CROP_REPORT: '/bao-cao-cay',
  REFERRAL: '/gioi-thieu-ban',
  MISSIONS: '/nhiem-vu',
  NOTIFICATIONS: '/thong-bao',
})

export const ROUTE_NAMES = Object.freeze({
  HOME: 'home',
  ABOUT: 'about',
  NEWS: 'news',
  NEWS_DETAIL: 'news-detail',
  PRODUCTS: 'products',
  PRODUCT_DETAIL: 'product-detail',
  POINTS: 'points',
  VOUCHERS: 'vouchers',
  REVIEWS: 'reviews',
  REVIEW_WRITE: 'review-write',
  EVENTS: 'events',
  EVENT_DETAIL: 'event-detail',
  ACCOUNT: 'account',
  FARM: 'farm',
  CROP_REPORT: 'crop-report',
  REFERRAL: 'referral',
  MISSIONS: 'missions',
  NOTIFICATIONS: 'notifications',
  NOT_FOUND: 'not-found',
})

export const TAB_KEYS = Object.freeze({
  HOME: 'home',
  PRODUCTS: 'products',
  POINTS: 'points',
  NEWS: 'news',
  ACCOUNT: 'account',
})

export const BOTTOM_TABS = Object.freeze([
  { to: ROUTE_PATHS.HOME, labelKey: 'nav.home', icon: 'home', key: TAB_KEYS.HOME },
  { to: ROUTE_PATHS.PRODUCTS, labelKey: 'nav.products', icon: 'grid', key: TAB_KEYS.PRODUCTS },
  { to: ROUTE_PATHS.POINTS, labelKey: 'nav.points', icon: 'coin', key: TAB_KEYS.POINTS },
  { to: ROUTE_PATHS.NEWS, labelKey: 'nav.news', icon: 'book', key: TAB_KEYS.NEWS },
  { to: ROUTE_PATHS.ACCOUNT, labelKey: 'nav.account', icon: 'user', key: TAB_KEYS.ACCOUNT },
])

export const DRAWER_GROUPS = Object.freeze([
  {
    titleKey: 'drawer.explore',
    links: [
      { to: ROUTE_PATHS.ABOUT, labelKey: 'drawer.about', icon: 'store' },
      { to: ROUTE_PATHS.PRODUCTS, labelKey: 'drawer.products', icon: 'grid' },
      { to: ROUTE_PATHS.NEWS, labelKey: 'drawer.news', icon: 'book' },
      { to: ROUTE_PATHS.EVENTS, labelKey: 'drawer.events', icon: 'calendar' },
      { to: ROUTE_PATHS.REVIEWS, labelKey: 'drawer.reviews', icon: 'star' },
    ],
  },
  {
    titleKey: 'drawer.member',
    links: [
      { to: ROUTE_PATHS.POINTS, labelKey: 'drawer.points', icon: 'coin' },
      { to: ROUTE_PATHS.MISSIONS, labelKey: 'drawer.missions', icon: 'sparkle' },
      { to: ROUTE_PATHS.VOUCHERS, labelKey: 'drawer.vouchers', icon: 'gift' },
      { to: ROUTE_PATHS.FARM, labelKey: 'drawer.farm', icon: 'sprout' },
      { to: ROUTE_PATHS.CROP_REPORT, labelKey: 'drawer.cropReport', icon: 'camera' },
      { to: ROUTE_PATHS.REFERRAL, labelKey: 'drawer.referral', icon: 'users' },
      { to: ROUTE_PATHS.ACCOUNT, labelKey: 'drawer.account', icon: 'user' },
    ],
  },
])

export const HOME_QUICK_LINKS = Object.freeze([
  { to: ROUTE_PATHS.PRODUCTS, icon: 'grid', labelKey: 'quick.products' },
  { to: ROUTE_PATHS.VOUCHERS, icon: 'gift', labelKey: 'quick.vouchers' },
  { to: ROUTE_PATHS.EVENTS, icon: 'calendar', labelKey: 'quick.events' },
  { to: ROUTE_PATHS.REVIEWS, icon: 'star', labelKey: 'quick.reviews' },
  { to: ROUTE_PATHS.CROP_REPORT, icon: 'camera', labelKey: 'quick.cropReport' },
  { to: ROUTE_PATHS.ABOUT, icon: 'store', labelKey: 'quick.about' },
])
