/**
 * Cấu hình chung toàn ứng dụng: ngôn ngữ, giới hạn số lượng, thời gian/timer,
 * khóa lưu LocalStorage, tài nguyên ảnh, thông tin cửa hàng và điều hướng tuyến trang.
 */
import { ENV_CONFIG } from './env.constants'
import { RESPONSIVE_BREAKPOINTS } from './responsive.constants'

/** Mã ngôn ngữ được hỗ trợ */
export const LOCALES = Object.freeze({
  VI: 'vi', // Tiếng Việt (mặc định)
  EN: 'en', // Tiếng Anh
})

/** Mã định dạng chuẩn Intl theo ngôn ngữ (dùng định dạng số, ngày, tiền tệ) */
export const LOCALE_TAGS = Object.freeze({
  [LOCALES.VI]: 'vi-VN',
  [LOCALES.EN]: 'en-US',
})

/** Cấu hình cốt lõi của ứng dụng */
export const APP_CONFIG = Object.freeze({
  brandName: ENV_CONFIG.appName, // Tên thương hiệu hiển thị trên tiêu đề & chatbot
  defaultLocale: LOCALES.VI, // Ngôn ngữ mặc định khi mở app lần đầu
  mobileMaxWidthPx: RESPONSIVE_BREAKPOINTS.proMaxMinPx, // Chiều rộng tối đa nhóm iPhone Pro Max (440px)
  toastDurationMs: 3600, // Thời gian hiển thị thông báo nổi toast (mili-giây)
  apiBaseUrl: ENV_CONFIG.apiBaseUrl, // Đường dẫn gốc API backend
  useMockApi: ENV_CONFIG.useMockApi, // Bật/tắt chế độ dữ liệu mô phỏng (mock)
  mockDelayMs: Object.freeze({
    fast: 250, // Độ trễ mô phỏng thao tác nhanh (ms)
    submit: 500, // Độ trễ mô phỏng gửi form (ms)
    redeem: 700, // Độ trễ mô phỏng đổi ưu đãi (ms)
  }),
})

/** Các giới hạn số lượng, độ dài nhập liệu, kích thước ảnh và mức phóng to */
export const APP_LIMITS = Object.freeze({
  // --- Giới hạn danh sách & bộ nhớ ---
  maxRecentActivities: 20, // Số hoạt động gần đây tối đa được lưu trong hồ sơ
  recentActivitiesPreviewCount: 4, // Số hoạt động gần đây hiển thị rút gọn ở trang Tài khoản
  maxNotifications: 250, // Số thông báo tối đa giữ trong lịch sử LocalStorage
  maxUnreadBadgeDisplay: 99, // Số chưa đọc tối đa trước khi rút gọn thành "99+"
  maxPersistedChatMessages: 50, // Số tin nhắn chatbot tối đa lưu lại trong LocalStorage
  maxChatApiHistoryMessages: 10, // Số tin nhắn ngữ cảnh gần nhất gửi lên AI API
  maxRecentBotRepliesMemory: 16, // Số câu trả lời gần nhất dùng chống lặp nội dung

  // --- Số lượng phần tử hiển thị trên các khối danh mục ---
  featuredProductsCount: 4, // Số sản phẩm nổi bật trên Trang chủ
  relatedProductsCount: 4, // Số sản phẩm cùng nhóm ở trang Chi tiết sản phẩm
  latestNewsCount: 3, // Số bài viết mới nhất trên Trang chủ
  relatedNewsCount: 3, // Số bài viết liên quan cuối bài đọc

  // --- Giới hạn kiểm tra hợp lệ biểu mẫu (form validation) ---
  profileNameMaxChars: 60, // Độ dài tối đa tên hiển thị thành viên (ký tự)
  profileBioMaxChars: 200, // Độ dài tối đa mô tả giới thiệu vườn (ký tự)
  profileAgeMin: 16, // Độ tuổi tối thiểu hợp lệ
  profileAgeMax: 99, // Độ tuổi tối đa hợp lệ
  profileAgeDefault: 35, // Độ tuổi mặc định khi dữ liệu không hợp lệ
  farmAreaMinHa: 0.1, // Diện tích vườn tối thiểu (hecta)
  farmAreaMaxHa: 500, // Diện tích vườn tối đa (hecta)

  // --- Nén ảnh đại diện & phóng to ảnh sản phẩm ---
  avatarMaxDimensionPx: 160, // Kích thước cạnh tối đa khi nén ảnh đại diện (px)
  avatarCompressionQuality: 0.78, // Chất lượng nén JPEG ảnh đại diện (0..1)
  imageZoomMinScale: 1, // Tỷ lệ phóng to tối thiểu (1×)
  imageZoomMaxScale: 4, // Tỷ lệ phóng to tối đa (4×)
  imageZoomDoubleTapScale: 2.5, // Tỷ lệ phóng khi chạm đúp (2.5×)
  imageZoomWheelStep: 0.35, // Bước phóng khi cuộn chuột
  imageZoomButtonStep: 0.5, // Bước phóng khi bấm nút +/-
  imageZoomLevels: Object.freeze([1, 2, 3, 4]), // Các nút chọn nhanh mức phóng (1×..4×)
})

/** Toàn bộ thời gian chờ, chu kỳ timer, debounce và ngưỡng cử chỉ UI */
export const UI_TIMING = Object.freeze({
  // --- Debounce lưu LocalStorage ---
  storePersistDebounceMs: 180, // Độ trễ gộp lệnh lưu memberState (ms)
  chatPersistDebounceMs: 150, // Độ trễ gộp lệnh lưu lịch sử chat (ms)
  notificationPersistDebounceMs: 150, // Độ trễ gộp lệnh lưu thông báo (ms)

  // --- Cử chỉ cuộn, kéo làm mới & kéo thả nút nổi ---
  pullToRefreshDelayMs: 550, // Thời gian chạy hiệu ứng kéo để làm mới (ms)
  pullToRefreshThresholdPx: 64, // Quãng đường kéo tối thiểu để kích hoạt làm mới (px)
  scrollHeaderThresholdPx: 24, // Vị trí cuộn để đổi nền header trong suốt sang nổi (px)
  desktopShellBreakpointPx: RESPONSIVE_BREAKPOINTS.desktopShellMinWidthPx, // Điểm chuyển đổi khung desktop (.mobile-shell) sang mobile (520px)
  desktopShellMinHeightPx: RESPONSIVE_BREAKPOINTS.desktopShellMinHeightPx, // Chiều cao tối thiểu khung desktop (560px) để không bật khung khi xoay ngang
  floatingDragTapThresholdPx: 5, // Ngưỡng dịch chuyển phân biệt chạm vs kéo đồng xu đọc tin (px)
  chatbotFabTapThresholdPx: 6, // Ngưỡng dịch chuyển phân biệt chạm vs kéo nút AI nổi (px)

  // --- Banner 3D sản phẩm & Quét QR ---
  showcaseCarouselIntervalMs: 6_500, // Chu kỳ tự chuyển slide banner 3D sản phẩm (ms)
  bannerSwipeMinDistancePx: 38, // Quãng vuốt ngang tối thiểu để đổi slide banner (px)
  bannerSwipeResetMs: 240, // Thời gian khóa click nhầm ngay sau khi vuốt banner (ms)
  qrScanPollIntervalMs: 450, // Chu kỳ quét khung hình camera đọc mã QR (ms)

  // --- Đọc tin nhận điểm & Xuất bản tin tự động ---
  newsReadingTickIntervalMs: 100, // Chu kỳ cập nhật vòng tròn tiến độ đọc bài (ms)
  newsReadingMaxTickDeltaMs: 500, // Giới hạn bước nhảy thời gian mỗi tick chống gian lận chuyển tab (ms)
  newsAutoPublishUnitMs: 60_000, // Đơn vị quy đổi số phút chờ đăng bài mới tự động (1 phút = 60.000ms)

  // --- Chatbot chủ động, Mô phỏng thông báo & Hiệu ứng ---
  proactiveChatBaseDelayMs: 60_000, // Thời gian chờ khởi điểm trước khi AI chủ động nhắn (1 phút)
  proactiveChatMaxDelayMs: 3_600_000, // Giới hạn tối đa backoff AI chủ động nhắn (60 phút)
  notificationBonusAlertDelayMs: 2_200, // Độ trễ thông báo phụ ở mốc đặc biệt (ms)
  notificationBonusStepIndex: 6, // Bước mô phỏng kích hoạt thêm thông báo phụ (mốc 60s)
  reactionPopDurationMs: 240, // Thời gian hiệu ứng nảy biểu cảm cảm xúc chat (ms)
  objectUrlRevokeDelayMs: 1_000, // Độ trễ thu hồi Blob URL sau khi tải file lịch .ics (ms)

  // --- Timeout gọi AI API ---
  chatProxyTimeoutMs: 12_000, // Thời gian chờ tối đa khi gọi AI Proxy Worker (ms)
  chatDirectApiTimeoutMs: 9_000, // Thời gian chờ tối đa khi gọi trực tiếp Gemini API (ms)

  // --- Thời lượng hiệu ứng chạy số (count-up) ---
  countUpDefaultDurationMs: 650, // Thời lượng chạy số mặc định (ms)
  countUpBalanceDurationMs: 720, // Thời lượng chạy số điểm khả dụng (ms)
  countUpEarnedDurationMs: 760, // Thời lượng chạy số tổng điểm đã tích (ms)
  countUpUsedDurationMs: 680, // Thời lượng chạy số tổng điểm đã dùng (ms)
})

/** Các khóa lưu dữ liệu cục bộ trên LocalStorage */
export const STORAGE_KEYS = Object.freeze({
  buildId: 'vnm-build-id', // Mã bản build hiện tại để tự reset dữ liệu khi deploy bản mới
  assignedUserId: 'vnm-assigned-user-v2', // ID tài khoản demo đang sử dụng
  memberStatePrefix: 'vnm-user-state-v3-', // Tiền tố lưu dữ liệu thành viên theo userId
  locale: 'vnm-locale-v1', // Ngôn ngữ đã chọn (vi/en)
  notificationsPrefix: 'vnm-notifs-v2-', // Tiền tố danh sách thông báo theo userId
  simSettings: 'vnm-notif-sim-v2', // Cấu hình bật/tắt & tiến độ mô phỏng thông báo
  soundEnabled: 'vnm-sound-v2', // Trạng thái bật/tắt âm thanh thông báo
  browserNotifEnabled: 'vnm-browser-notif-v1', // Trạng thái bật/tắt thông báo nổi trình duyệt
  chatbotPrefix: 'vnm-chatbot-v2-', // Tiền tố lịch sử chat & tin chưa đọc theo userId
  liveNewsState: 'vnm-live-news-v1', // Tiến độ bài viết tự động xuất bản
})

/** Đường dẫn tên tệp hình ảnh trong thư mục public/images/ */
export const IMAGE_ASSETS = Object.freeze({
  LOGO_HAI: 'logo-hai.png', // Logo thương hiệu Nông Dược HAI
  HERO_HOME: 'hero-home.jpg', // Ảnh bìa Trang chủ
  PROFILE_BANNER: 'profile-banner.jpg', // Ảnh bìa hồ sơ tài khoản
  ABOUT_STORE: 'about-store.jpg', // Ảnh giới thiệu cửa hàng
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

/** Thông tin liên hệ và nhận diện cửa hàng */
export const STORE_INFO = Object.freeze({
  name: 'Nông Dược HAI', // Tên hiển thị cửa hàng
  phone: '0900 000 000', // Số hotline hỗ trợ
  zaloOA: 'Nông Dược HAI OA', // Tên tài khoản Zalo Official Account
  address: {
    vi: '123 Quốc lộ 30, xã Mỹ Tân, TP. Cao Lãnh, Đồng Tháp',
    en: '123 National Hwy 30, My Tan, Cao Lanh, Dong Thap',
  },
  hours: {
    vi: '6:30 – 18:30, tất cả các ngày',
    en: '6:30 AM – 6:30 PM, daily',
  },
  slogan: {
    vi: 'Chăm cây đúng mùa, vườn khỏe mỗi ngày',
    en: 'Seasonal crop care, healthier gardens every day',
  },
})

/** Đường dẫn định tuyến (URL hash routes) của toàn bộ trang */
export const ROUTE_PATHS = Object.freeze({
  HOME: '/', // Trang chủ
  ABOUT: '/gioi-thieu', // Giới thiệu cửa hàng
  NEWS: '/tin-tuc', // Danh sách tin nhà vườn
  NEWS_DETAIL: '/tin-tuc/:id', // Chi tiết bài viết
  PRODUCTS: '/san-pham', // Danh mục sản phẩm
  PRODUCT_DETAIL: '/san-pham/:id', // Chi tiết sản phẩm
  POINTS: '/tich-diem', // Điểm thành viên & lịch sử
  VOUCHERS: '/uu-dai', // Đổi ưu đãi & ví voucher
  REVIEWS: '/danh-gia', // Danh sách đánh giá
  REVIEW_WRITE: '/danh-gia/viet', // Form viết đánh giá
  EVENTS: '/su-kien', // Danh sách sự kiện & hội thảo
  EVENT_DETAIL: '/su-kien/:id', // Chi tiết sự kiện
  ACCOUNT: '/tai-khoan', // Hồ sơ tài khoản & QR
  FARM: '/ho-so-vuon', // Hồ sơ vườn & khảo sát mùa vụ
  CROP_REPORT: '/bao-cao-cay', // Gửi ảnh báo cáo tình trạng cây
  REFERRAL: '/gioi-thieu-ban', // Giới thiệu bạn bè
  MISSIONS: '/nhiem-vu', // Danh sách nhiệm vụ thưởng
  NOTIFICATIONS: '/thong-bao', // Trang trung tâm thông báo
})

/** Tên định danh route trong Vue Router */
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

/** Khóa tab chính trên thanh điều hướng đáy (Bottom Nav) */
export const TAB_KEYS = Object.freeze({
  HOME: 'home',
  PRODUCTS: 'products',
  POINTS: 'points',
  NEWS: 'news',
  ACCOUNT: 'account',
})

/** Cấu hình các nút trên thanh điều hướng dưới cùng */
export const BOTTOM_TABS = Object.freeze([
  { to: ROUTE_PATHS.HOME, labelKey: 'nav.home', icon: 'home', key: TAB_KEYS.HOME },
  { to: ROUTE_PATHS.PRODUCTS, labelKey: 'nav.products', icon: 'grid', key: TAB_KEYS.PRODUCTS },
  { to: ROUTE_PATHS.POINTS, labelKey: 'nav.points', icon: 'coin', key: TAB_KEYS.POINTS },
  { to: ROUTE_PATHS.NEWS, labelKey: 'nav.news', icon: 'book', key: TAB_KEYS.NEWS },
  { to: ROUTE_PATHS.ACCOUNT, labelKey: 'nav.account', icon: 'user', key: TAB_KEYS.ACCOUNT },
])

/** Cấu hình nhóm liên kết trong ngăn kéo Menu (AppDrawer) */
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

/** Các phím tắt nhanh (Quick Actions) trên Trang chủ */
export const HOME_QUICK_LINKS = Object.freeze([
  { to: ROUTE_PATHS.PRODUCTS, icon: 'grid', labelKey: 'quick.products' },
  { to: ROUTE_PATHS.VOUCHERS, icon: 'gift', labelKey: 'quick.vouchers' },
  { to: ROUTE_PATHS.EVENTS, icon: 'calendar', labelKey: 'quick.events' },
  { to: ROUTE_PATHS.REVIEWS, icon: 'star', labelKey: 'quick.reviews' },
  { to: ROUTE_PATHS.CROP_REPORT, icon: 'camera', labelKey: 'quick.cropReport' },
  { to: ROUTE_PATHS.ABOUT, icon: 'store', labelKey: 'quick.about' },
])
