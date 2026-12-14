/**
 * Cấu hình chiến lược đồng bộ thông minh (Adaptive Smart Polling) tiết kiệm pin & băng thông.
 */

/** Các trạng thái hoạt động của bộ đồng bộ nền */
export const POLLING_PHASES = Object.freeze({
  ONLINE_ACTIVE: 'online-active', // Có mạng & người dùng đang tương tác
  ONLINE_IDLE: 'online-idle', // Có mạng nhưng người dùng tạm ngưng thao tác
  BACKOFF_FAST_1M: 'backoff-fast-1m', // Mất mạng/lỗi dưới 1 phút: thử lại nhanh tăng dần
  BACKOFF_MEDIUM_10M: 'backoff-medium-10m', // Mất mạng/lỗi 1–10 phút: thử lại chậm vừa
  BACKOFF_HIBERNATE: 'backoff-hibernate', // Mất mạng/lỗi trên 10 phút: ngủ đông tiết kiệm pin
  OFFLINE_PAUSED: 'offline-paused', // Thiết bị báo ngoại tuyến quá 10 phút: tạm dừng hẳn
  TAB_HIDDEN: 'tab-hidden', // Tab trình duyệt đang ẩn ở nền: tạm dừng hoàn toàn
})

/** Sự kiện chuyển trạng thái kết nối của bộ đồng bộ nền */
export const POLLING_STATUS_EVENTS = Object.freeze({
  RECOVERED: 'recovered',
  DEGRADED: 'degraded',
  OFFLINE: 'offline',
})

/**
 * Thông số chu kỳ đồng bộ và giãn cách thử lại (backoff):
 * - Đang dùng: 15 giây/lần (tự giãn ra 60 giây sau 2 phút không tương tác)
 * - Lỗi 0–1 phút: thử lại theo bậc 5s → 10s → 20s → 30s
 * - Lỗi 1–10 phút: thử lại theo bậc 60s → 120s → 180s
 * - Lỗi >10 phút: nhịp tim tiết kiệm pin 300s (5 phút), hoặc tạm dừng nếu mất mạng
 * - Biến thiên ngẫu nhiên ±20% (jitter) để tránh dồn tải đồng loạt khi có mạng lại
 */
export const POLLING_POLICY = Object.freeze({
  onlineActiveMs: 15_000, // Chu kỳ đồng bộ khi người dùng đang hoạt động (15 giây)
  onlineIdleMs: 60_000, // Chu kỳ đồng bộ khi người dùng nhàn rỗi (60 giây)
  idleThresholdMs: 120_000, // Thời gian không thao tác để chuyển sang trạng thái nhàn rỗi (2 phút)

  phase1WindowMs: 60_000, // Cửa sổ thời gian bậc 1: 0 – 1 phút
  phase1StepsMs: Object.freeze([5_000, 10_000, 20_000, 30_000]), // Các bước thử lại bậc 1 (ms)

  phase2WindowMs: 600_000, // Cửa sổ thời gian bậc 2: 1 – 10 phút
  phase2StepsMs: Object.freeze([60_000, 120_000, 180_000]), // Các bước thử lại bậc 2 (ms)

  phase3HibernateMs: 300_000, // Chu kỳ ngủ đông sau 10 phút lỗi liên tiếp (5 phút)

  jitterRatio: 0.2, // Tỷ lệ dao động ngẫu nhiên ±20% cho mỗi chu kỳ
  onlineRecoveryJitterMaxMs: 1_200, // Độ trễ ngẫu nhiên tối đa khi vừa có mạng trở lại (ms)
})
