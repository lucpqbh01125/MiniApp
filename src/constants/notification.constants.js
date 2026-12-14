/**
 * Danh mục thông báo, bộ lọc chip và lịch trình phát thông báo mô phỏng.
 */

/** Nhóm phân loại thông báo trong Trung tâm thông báo */
export const NOTIFICATION_CATEGORIES = Object.freeze({
  ALL: 'all', // Tất cả thông báo
  SYSTEM: 'system', // Hệ thống & bảo trì
  MISSION: 'mission', // Nhiệm vụ thưởng
  POINTS: 'points', // Biến động điểm & voucher
  NEWS: 'news', // Tin tức & bài viết mới
  REFERRAL: 'referral', // Giới thiệu & quét mã QR
  USER: 'user', // Cộng đồng nhà vườn
  CHATBOT: 'chatbot', // Tin nhắn từ trợ lý AI
  ACHIEVEMENT: 'achievement', // Thành tích & thăng hạng
})

/** Danh sách bộ lọc thông báo hiển thị trên thanh chip */
export const NOTIFICATION_FILTERS = Object.freeze([
  { value: NOTIFICATION_CATEGORIES.ALL, labelKey: 'notifications.filterAll' },
  { value: NOTIFICATION_CATEGORIES.POINTS, labelKey: 'notifications.filterPoints' },
  { value: NOTIFICATION_CATEGORIES.MISSION, labelKey: 'notifications.filterMission' },
  { value: NOTIFICATION_CATEGORIES.NEWS, labelKey: 'notifications.filterNews' },
  { value: NOTIFICATION_CATEGORIES.REFERRAL, labelKey: 'notifications.filterReferral' },
  { value: NOTIFICATION_CATEGORIES.USER, labelKey: 'notifications.filterUser' },
  { value: NOTIFICATION_CATEGORIES.CHATBOT, labelKey: 'notifications.filterChatbot' },
  { value: NOTIFICATION_CATEGORIES.ACHIEVEMENT, labelKey: 'notifications.filterAchievement' },
  { value: NOTIFICATION_CATEGORIES.SYSTEM, labelKey: 'notifications.filterSystem' },
])

/**
 * Lịch trình phát thông báo mô phỏng tự động (đơn vị: mili-giây):
 * 5 giây → +5s → +10s → +20s → +30s → +50s → +60s → lặp đều mỗi 60 giây.
 */
export const NOTIFICATION_SIM_SCHEDULE_MS = Object.freeze([
  5_000, // Lần 1: sau 5 giây
  5_000, // Lần 2: sau +5 giây
  10_000, // Lần 3: sau +10 giây
  20_000, // Lần 4: sau +20 giây
  30_000, // Lần 5: sau +30 giây
  50_000, // Lần 6: sau +50 giây
  60_000, // Lần 7 trở đi: mỗi 60 giây
])

/** Trạng thái quyền Web Notifications API & lý do phản hồi */
export const BROWSER_NOTIFICATION_PERMISSION = Object.freeze({
  UNSUPPORTED: 'unsupported',
  DENIED: 'denied',
  GRANTED: 'granted',
  DEFAULT: 'default',
  DISMISSED: 'dismissed',
  TOGGLED: 'toggled',
  ERROR: 'error',
})

/** Phân loại âm thanh thông báo */
export const CHIME_KINDS = Object.freeze({
  NOTIFICATION: 'notification',
  CHAT: 'chat',
})

/** Trạng thái AudioContext của Web Audio API */
export const AUDIO_CONTEXT_STATES = Object.freeze({
  RUNNING: 'running',
  SUSPENDED: 'suspended',
})
