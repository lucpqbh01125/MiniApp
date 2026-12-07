import { LOYALTY_RULES, MISSION_RULES, ROUTE_PATHS } from '@/constants'

export const MISSION_TYPES = Object.freeze({
  READ_NEWS: 'read_news',
  COMPLETE_PROFILE: 'complete_profile',
  UPDATE_AVATAR: 'update_avatar',
  REFER_FRIEND: 'refer_friend',
  SCAN_QR: 'scan_qr',
  JOIN_EVENT: 'join_event',
  INTERACT_CONTENT: 'interact_content',
  DAILY_CHECKIN: 'daily_checkin',
})

const READ_SECONDS = LOYALTY_RULES.newsReadDurationSeconds

export const MISSION_TEMPLATES = Object.freeze([
  {
    id: 'ms-read-news',
    type: MISSION_TYPES.READ_NEWS,
    icon: 'book',
    tone: 'lg-emerald',
    title: {
      vi: `Đọc ${MISSION_RULES.readNews.targetCount} bài kiến thức nhà vườn`,
      en: `Read ${MISSION_RULES.readNews.targetCount} garden articles`,
    },
    desc: {
      vi: `Mở và đọc trọn vẹn ít nhất ${READ_SECONDS} giây mỗi bài viết kỹ thuật.`,
      en: `Read at least ${READ_SECONDS} seconds per article.`,
    },
    condition: {
      vi: `Đọc đủ ${READ_SECONDS} giây/bài · ${MISSION_RULES.readNews.targetCount} bài viết`,
      en: `${READ_SECONDS}s read/article · ${MISSION_RULES.readNews.targetCount} articles`,
    },
    rewardPoints: MISSION_RULES.readNews.rewardPoints,
    target: MISSION_RULES.readNews.targetCount,
    deadline: '2026-12-31',
    ctaTo: ROUTE_PATHS.NEWS,
  },
  {
    id: 'ms-profile',
    type: MISSION_TYPES.COMPLETE_PROFILE,
    icon: 'user',
    tone: 'lg-sky',
    title: { vi: 'Hoàn thiện hồ sơ cá nhân', en: 'Complete personal profile' },
    desc: { vi: 'Cập nhật tên hiển thị, tuổi và mô tả giới thiệu vườn của bạn.', en: 'Update your display name, age, and garden bio.' },
    condition: { vi: 'Lưu thông tin hồ sơ 1 lần', en: 'Save profile details once' },
    rewardPoints: MISSION_RULES.completeProfile.rewardPoints,
    target: MISSION_RULES.completeProfile.targetCount,
    deadline: null,
    ctaTo: ROUTE_PATHS.ACCOUNT,
  },
  {
    id: 'ms-avatar',
    type: MISSION_TYPES.UPDATE_AVATAR,
    icon: 'camera',
    tone: 'lg-rose',
    title: { vi: 'Cập nhật ảnh đại diện', en: 'Update profile avatar' },
    desc: { vi: 'Tải lên ảnh đại diện mới để cộng đồng nhà vườn dễ nhận diện.', en: 'Upload a custom avatar photo.' },
    condition: { vi: 'Tải lên 1 ảnh đại diện', en: 'Upload 1 avatar photo' },
    rewardPoints: MISSION_RULES.updateAvatar.rewardPoints,
    target: MISSION_RULES.updateAvatar.targetCount,
    deadline: null,
    ctaTo: ROUTE_PATHS.ACCOUNT,
  },
  {
    id: 'ms-refer',
    type: MISSION_TYPES.REFER_FRIEND,
    icon: 'users',
    tone: 'lg-indigo',
    title: { vi: 'Giới thiệu nhà vườn mới', en: 'Refer a new grower' },
    desc: { vi: 'Mời 1 người bạn tham gia bằng mã giới thiệu hoặc quét QR.', en: 'Invite 1 friend with your referral code or QR.' },
    condition: { vi: 'Giới thiệu thành công 1 bạn mới', en: '1 confirmed referral' },
    rewardPoints: MISSION_RULES.referFriend.rewardPoints,
    target: MISSION_RULES.referFriend.targetCount,
    deadline: '2026-12-31',
    ctaTo: ROUTE_PATHS.REFERRAL,
  },
  {
    id: 'ms-scan-qr',
    type: MISSION_TYPES.SCAN_QR,
    icon: 'qr',
    tone: 'lg-teal',
    title: { vi: 'Quét mã QR kết nối thành viên', en: 'Scan member QR code' },
    desc: { vi: 'Quét mã QR hoặc nhập mã giới thiệu của một nhà vườn khác.', en: 'Scan or enter another member QR referral code.' },
    condition: { vi: 'Quét thành công 1 mã QR hợp lệ', en: 'Scan 1 valid QR code' },
    rewardPoints: MISSION_RULES.scanQr.rewardPoints,
    target: MISSION_RULES.scanQr.targetCount,
    deadline: null,
    ctaTo: ROUTE_PATHS.ACCOUNT,
  },
  {
    id: 'ms-event',
    type: MISSION_TYPES.JOIN_EVENT,
    icon: 'calendar',
    tone: 'lg-amber',
    title: { vi: 'Tham gia hoạt động & hội thảo', en: 'Join a store workshop' },
    desc: { vi: 'Đăng ký ít nhất 1 buổi hội thảo kỹ thuật sắp diễn ra.', en: 'Register for at least 1 upcoming workshop.' },
    condition: { vi: 'Đăng ký 1 sự kiện', en: 'Register for 1 event' },
    rewardPoints: MISSION_RULES.joinEvent.rewardPoints,
    target: MISSION_RULES.joinEvent.targetCount,
    deadline: '2026-12-31',
    ctaTo: ROUTE_PATHS.EVENTS,
  },
  {
    id: 'ms-interact',
    type: MISSION_TYPES.INTERACT_CONTENT,
    icon: 'heart',
    tone: 'lg-gold',
    title: { vi: 'Tương tác cộng đồng nhà vườn', en: 'Engage with community' },
    desc: { vi: 'Thích bài viết, đánh giá sản phẩm hoặc gửi báo cáo tình trạng cây.', en: 'Like an article, write a review, or submit a crop report.' },
    condition: {
      vi: `Thực hiện ${MISSION_RULES.interactContent.targetCount} lượt tương tác`,
      en: `${MISSION_RULES.interactContent.targetCount} community interactions`,
    },
    rewardPoints: MISSION_RULES.interactContent.rewardPoints,
    target: MISSION_RULES.interactContent.targetCount,
    deadline: '2026-12-31',
    ctaTo: ROUTE_PATHS.NEWS,
  },
  {
    id: 'ms-daily',
    type: MISSION_TYPES.DAILY_CHECKIN,
    icon: 'sparkle',
    tone: 'lg-violet',
    title: { vi: 'Điểm danh hoạt động hằng ngày', en: 'Daily activity check-in' },
    desc: { vi: 'Duy trì thói quen kiểm tra lịch mùa vụ mỗi ngày nhận điểm thưởng.', en: 'Check in daily to stay on top of seasonal care.' },
    condition: { vi: 'Bấm điểm danh hôm nay', en: 'Tap daily check-in' },
    rewardPoints: MISSION_RULES.dailyCheckin.rewardPoints,
    target: MISSION_RULES.dailyCheckin.targetCount,
    deadline: 'Hôm nay',
    ctaTo: ROUTE_PATHS.MISSIONS,
  },
])

export function buildMissionsForUser(progressOverrides = {}) {
  return MISSION_TEMPLATES.map((missionTemplate) => {
    const overrideState = progressOverrides[missionTemplate.id] || {}
    const progress = Math.min(missionTemplate.target, overrideState.progress ?? 0)
    const completed = Boolean(overrideState.completed ?? progress >= missionTemplate.target)
    return {
      ...missionTemplate,
      progress,
      completed,
      rewarded: completed,
      completedAt: overrideState.completedAt || null,
    }
  })
}
