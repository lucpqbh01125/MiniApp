/**
 * Cấu hình tích điểm, hạng hội viên, ưu đãi (voucher) và nhiệm vụ thưởng.
 * Khi thay đổi chính sách điểm hoặc định mức, chỉ cần sửa tại file này rồi build lại.
 */
import { ROUTE_PATHS } from './app.constants'

/** Phân loại quỹ điểm trong sổ cái (khả dụng vs đang chờ duyệt) */
export const POINT_BUCKETS = Object.freeze({
  AVAILABLE: 'AVAILABLE', // Điểm khả dụng, dùng đổi quà/voucher ngay
  PENDING: 'PENDING', // Điểm đang chờ xác nhận/hết hạn đổi trả
})

/** Loại giao dịch biến động điểm trong lịch sử */
export const LEDGER_TYPES = Object.freeze({
  EARN: 'EARN', // Cộng điểm
  REDEEM: 'REDEEM', // Trừ điểm khi đổi ưu đãi
  ADJUST: 'ADJUST', // Điều chỉnh thủ công
  CANCEL: 'CANCEL', // Hủy điểm chờ (ví dụ hủy đăng ký sự kiện)
})

/** Các tab trong trang Tích điểm */
export const POINTS_TABS = Object.freeze({
  HISTORY: 'history', // Tab Lịch sử điểm
  WAYS: 'ways', // Tab Cách tích điểm
})

/** Khóa lọc biến động điểm */
export const LEDGER_FILTER_KEYS = Object.freeze({
  ALL: 'all', // Tất cả giao dịch
  EARN: 'earn', // Chỉ giao dịch cộng điểm
  SPEND: 'spend', // Chỉ giao dịch trừ điểm
  PENDING: 'pending', // Chỉ điểm đang chờ
})

/** Danh sách chip lọc lịch sử điểm */
export const LEDGER_FILTERS = Object.freeze([
  { value: LEDGER_FILTER_KEYS.ALL, labelKey: 'common.all' },
  { value: LEDGER_FILTER_KEYS.EARN, labelKey: 'points.filterEarn' },
  { value: LEDGER_FILTER_KEYS.SPEND, labelKey: 'points.filterSpend' },
  { value: LEDGER_FILTER_KEYS.PENDING, labelKey: 'points.filterPending' },
])

/** Khóa lọc danh sách nhiệm vụ */
export const MISSION_FILTER_KEYS = Object.freeze({
  ALL: 'all',
  ACTIVE: 'active',
  DONE: 'done',
})

/** Trạng thái từng ngày trong thanh điểm danh tuần T2 -> CN */
export const CHECKIN_DAY_STATES = Object.freeze({
  PAST_DONE: 'past-done',
  PAST_MISSED: 'past-missed',
  TODAY_DONE: 'today-done',
  TODAY_READY: 'today-ready',
  FUTURE: 'future',
})

/** Lý do từ chối file ảnh tải lên */
export const PHOTO_REJECT_REASONS = Object.freeze({
  INVALID_TYPE: 'INVALID_TYPE',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
})

/** Các tab trong trang Ví ưu đãi & Quà tặng */
export const VOUCHER_TABS = Object.freeze({
  REDEEM: 'redeem', // Tab Đổi bằng điểm
  MINE: 'mine', // Tab Ví voucher của tôi
})

/** Trạng thái hiệu lực của voucher */
export const VOUCHER_STATUS = Object.freeze({
  AVAILABLE: 'AVAILABLE', // Còn hiệu lực, có thể dùng tại quầy
  USED: 'USED', // Đã sử dụng
  EXPIRED: 'EXPIRED', // Đã hết hạn
})

/** Nguồn cấp phát voucher */
export const VOUCHER_SOURCE = Object.freeze({
  GIFT: 'gift', // Cửa hàng tặng (không trừ điểm)
  REDEEM: 'redeem', // Đổi bằng điểm tích lũy
})

/** Danh sách hạng hội viên, mốc chi tiêu 3 tháng (VNĐ) và hệ số nhân điểm */
export const LOYALTY_TIERS = Object.freeze([
  { code: 'member', nameKey: 'tiers.member', min: 0, multiplier: '×1,0', multiplierValue: 1, ruleKey: 'tiers.memberRule' }, // Hạng Thành viên mặc định (0đ · ×1,0)
  { code: 'silver', nameKey: 'tiers.silver', min: 5_000_000, multiplier: '×1,1', multiplierValue: 1.1, ruleKey: 'tiers.silverRule' }, // Hạng Bạc từ 5 triệu VNĐ (×1,1)
  { code: 'gold', nameKey: 'tiers.gold', min: 10_000_000, multiplier: '×1,2', multiplierValue: 1.2, ruleKey: 'tiers.goldRule' }, // Hạng Vàng từ 10 triệu VNĐ (×1,2)
])

/** Quy tắc điểm thưởng, giới hạn và điều kiện hợp lệ trên toàn ứng dụng */
export const LOYALTY_RULES = Object.freeze({
  // --- Quy đổi điểm hóa đơn ---
  spendPerPoint: 10_000, // Số tiền mua hàng (VNĐ) để tích 1 điểm cơ bản (10.000đ = 1đ)
  invoicePresets: Object.freeze([100_000, 250_000, 500_000, 1_000_000, 2_000_000]), // Các mức hóa đơn gợi ý nhanh (VNĐ)

  // --- Điểm danh & Đọc tin kiến thức ---
  dailyCheckinPoints: 15, // Số điểm thưởng khi điểm danh hằng ngày
  newsReadRewardPoints: 10, // Số điểm thưởng mặc định khi đọc đủ thời lượng 1 bài viết
  newsReadDurationSeconds: 30, // Thời lượng đọc tối thiểu 1 bài viết (giây) để nhận điểm
  newsReadDurationMs: 30_000, // Thời lượng đọc tối thiểu 1 bài viết (mili-giây)

  // --- Đánh giá sản phẩm ---
  standardReviewPoints: 10, // Số điểm thưởng khi đánh giá sản phẩm thông thường
  newProductReviewPoints: 20, // Số điểm thưởng khi đánh giá sản phẩm mới có ảnh thực tế
  standardReviewMinUsedDays: 1, // Số ngày sử dụng tối thiểu cho sản phẩm thường
  newProductMinUsedDays: 14, // Số ngày sử dụng tối thiểu cho sản phẩm mới
  reviewDefaultUsedDays: 14, // Số ngày sử dụng điền sẵn trong form đánh giá
  reviewMaxUsedDays: 365, // Số ngày sử dụng tối đa hợp lệ khi nhập form
  reviewMinChars: 20, // Số ký tự tối thiểu của nội dung nhận xét
  reviewMaxChars: 1000, // Số ký tự tối đa của nội dung nhận xét

  // --- Báo cáo tình trạng cây & Tải ảnh ---
  cropDescMinChars: 15, // Số ký tự tối thiểu khi mô tả tình trạng cây
  maxUploadPhotos: 4, // Số ảnh tối đa cho mỗi lần tải lên (đánh giá / báo cáo cây)
  cropReportPoints: 5, // Số điểm thưởng mỗi báo cáo tình trạng cây hợp lệ
  cropReportMonthlyCap: 2, // Giới hạn số báo cáo tình trạng cây được thưởng mỗi tháng

  // --- Khảo sát nhu cầu mùa vụ ---
  surveyBasicPoints: 30, // Số điểm thưởng khảo sát cơ bản
  surveyFullPoints: 50, // Số điểm thưởng khảo sát đầy đủ
  surveyMinNeedsForFull: 2, // Số nhu cầu vật tư tối thiểu để tính khảo sát đầy đủ

  // --- Hạng hội viên, Giới thiệu & Sự kiện ---
  tierUpgradeGoldBonus: 100, // Điểm thưởng 1 lần khi thăng hạng Vàng
  referralInviterPoints: 20, // Điểm thưởng cho người giới thiệu / quét mã QR thành công
  referralInviteePoints: 10, // Điểm thưởng cho người mới được giới thiệu
  referralMonthlyCap: 5, // Giới hạn số lượt thưởng giới thiệu mỗi tháng
  eventRegisterPoints: 20, // Điểm đăng ký tham gia sự kiện (chờ check-in)
  eventCompletePoints: 30, // Điểm thưởng hoàn tất tham dự trọn buổi sự kiện

  // --- Các ưu đãi điểm bổ sung (hiển thị gợi ý & chính sách) ---
  promoProductBonusPoints: 5, // Điểm cộng thêm cho sản phẩm khuyến mãi (vd: +5đ/bao)
  preOrderBonusPoints: 10, // Điểm cộng thêm khi đặt trước giống vụ mới
  careMilestonePoints: 10, // Điểm thưởng mỗi mốc chương trình chăm sóc cây
  careCompleteBonusPoints: 30, // Điểm thưởng khi hoàn tất toàn bộ mốc chăm sóc
  communityFollowPoints: 10, // Điểm thưởng lần đầu quan tâm Zalo OA
  communityPostPoints: 10, // Điểm thưởng khi đóng góp bài viết cộng đồng
  packagingReturnPoints: 1, // Điểm thưởng cho mỗi vỏ bao bì thu gom
  packagingReturnMonthlyCap: 50, // Giới hạn số vỏ bao bì được tích điểm mỗi tháng
})

/** Điểm thưởng và mục tiêu số lượng cho từng loại nhiệm vụ */
export const MISSION_RULES = Object.freeze({
  readNews: Object.freeze({ rewardPoints: 25, targetCount: 2 }), // Nhiệm vụ đọc kiến thức nhà vườn (+25đ · 2 bài)
  completeProfile: Object.freeze({ rewardPoints: 30, targetCount: 1 }), // Nhiệm vụ hoàn thiện hồ sơ cá nhân (+30đ · 1 lần)
  updateAvatar: Object.freeze({ rewardPoints: 20, targetCount: 1 }), // Nhiệm vụ cập nhật ảnh đại diện (+20đ · 1 ảnh)
  referFriend: Object.freeze({ rewardPoints: 40, targetCount: 1 }), // Nhiệm vụ giới thiệu nhà vườn mới (+40đ · 1 người)
  scanQr: Object.freeze({ rewardPoints: 25, targetCount: 1 }), // Nhiệm vụ quét mã QR kết nối thành viên (+25đ · 1 lần)
  joinEvent: Object.freeze({ rewardPoints: 30, targetCount: 1 }), // Nhiệm vụ đăng ký tham gia hội thảo (+30đ · 1 sự kiện)
  interactContent: Object.freeze({ rewardPoints: 20, targetCount: 2 }), // Nhiệm vụ tương tác cộng đồng (+20đ · 2 lượt)
  dailyCheckin: Object.freeze({ rewardPoints: LOYALTY_RULES.dailyCheckinPoints, targetCount: 1 }), // Nhiệm vụ điểm danh hằng ngày
})

/** Danh mục các cách tích điểm hiển thị ở trang Tích điểm (nhóm Mua hàng / Tương tác / Dữ liệu) */
export const EARN_WAYS = Object.freeze([
  {
    groupKey: 'earnWays.groups.purchase',
    items: [
      { code: 'LC-01', titleKey: 'earnWays.lc01.title', rewardKey: 'earnWays.lc01.reward', to: ROUTE_PATHS.PRODUCTS, icon: 'bag' },
      { code: 'LC-02', titleKey: 'earnWays.lc02.title', rewardKey: 'earnWays.lc02.reward', to: ROUTE_PATHS.PRODUCTS, icon: 'tag' },
      { code: 'LC-03', titleKey: 'earnWays.lc03.title', rewardKey: 'earnWays.lc03.reward', to: ROUTE_PATHS.NEWS, icon: 'sun' },
      { code: 'LC-04', titleKey: 'earnWays.lc04.title', rewardKey: 'earnWays.lc04.reward', to: `${ROUTE_PATHS.NEWS}/dat-truoc-dong-xuan`, icon: 'calendar' },
    ],
  },
  {
    groupKey: 'earnWays.groups.engagement',
    items: [
      { code: 'LC-05', titleKey: 'earnWays.lc05.title', rewardKey: 'earnWays.lc05.reward', to: ROUTE_PATHS.REFERRAL, icon: 'users' },
      { code: 'LC-06', titleKey: 'earnWays.lc06.title', rewardKey: 'earnWays.lc06.reward', to: ROUTE_PATHS.POINTS, icon: 'crown' },
      { code: 'LC-07', titleKey: 'earnWays.lc07.title', rewardKey: 'earnWays.lc07.reward', to: ROUTE_PATHS.FARM, icon: 'leaf' },
      { code: 'LC-08', titleKey: 'earnWays.lc08.title', rewardKey: 'earnWays.lc08.reward', to: ROUTE_PATHS.EVENTS, icon: 'ticket' },
      { code: 'LC-09', titleKey: 'earnWays.lc09.title', rewardKey: 'earnWays.lc09.reward', to: ROUTE_PATHS.REVIEW_WRITE, icon: 'star' },
    ],
  },
  {
    groupKey: 'earnWays.groups.data',
    items: [
      { code: 'LC-10', titleKey: 'earnWays.lc10.title', rewardKey: 'earnWays.lc10.reward', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' },
      { code: 'LC-11', titleKey: 'earnWays.lc11.title', rewardKey: 'earnWays.lc11.reward', to: ROUTE_PATHS.ACCOUNT, icon: 'chat' },
      { code: 'LC-12', titleKey: 'earnWays.lc12.title', rewardKey: 'earnWays.lc12.reward', to: ROUTE_PATHS.FARM, icon: 'clipboard' },
      { code: 'LC-13', titleKey: 'earnWays.lc13.title', rewardKey: 'earnWays.lc13.reward', to: `${ROUTE_PATHS.NEWS}/bao-bi-thuoc`, icon: 'recycle' },
    ],
  },
])
