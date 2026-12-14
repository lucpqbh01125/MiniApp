import { IMAGE_ASSETS, LEDGER_TYPES, POINT_BUCKETS, VOUCHER_SOURCE, VOUCHER_STATUS } from '@/constants'
import { resolvePublicImage } from '@/utils'
import { buildMissionsForUser } from './missions.mock'

export const DEMO_USERS = [
  {
    id: 'u-minh',
    user: {
      id: 'u-minh',
      name: 'Đào Tuấn Minh',
      age: 21,
      bio: 'Chủ vườn sầu riêng Ri6 & Monthong 2 ha tại Đắk Lắk. Đam mê canh tác hữu cơ bền vững.',
      avatar: resolvePublicImage(IMAGE_ASSETS.AVATARS.MINH),
      avatarTone: 'linear-gradient(135deg, #10B981, #0D9488)',
      phone: '0901 234 286',
      zaloLinked: true,
      memberSince: '2026-08-12',
      qualifyingSpend: 7_200_000,
      referralCode: 'VNM-MINH286',
      referredBy: { id: 'u-khanh', name: 'Nguyễn Viết Khánh', code: 'VNM-KHANH934' },
    },
    farm: {
      crop: 'Sầu riêng',
      area: 2,
      province: 'Đắk Lắk',
      stage: 'Nuôi trái',
      nextPurchase: '2026-12',
      needs: ['Phân bón gốc', 'Chế phẩm sinh học'],
      agreePhoto: true,
    },
    referral: {
      code: 'VNM-MINH286',
      claimedCodes: ['VNM-KHANH934'],
      invited: [
        { name: 'Nguyễn Tuấn Anh', status: 'Đã hoàn tất (+20 điểm)', date: '2026-09-18' },
        { name: 'Anh Bình (Đắk Lắk)', status: 'Chờ đơn đầu', date: '2026-12-03' },
      ],
    },
    readNewsIds: ['sau-dot-mua', 'chuan-bi-cau-hoi'],
    rewardedNewsIds: ['sau-dot-mua'],
    likedNewsIds: ['sau-dot-mua'],
    ledger: [
      { id: 'l1', date: '2026-08-12', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 80, title: 'Mua hàng tại cửa hàng', detail: 'HĐ 0812-031 · Cơ bản +80' },
      { id: 'l2', date: '2026-09-05', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 100, title: 'Khảo sát lần đầu', detail: 'Hồ sơ vườn được xác nhận' },
      { id: 'l3', date: '2026-10-02', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 145, title: 'Mua hàng tại cửa hàng', detail: 'HĐ 1002-118 · Cơ bản +125 · HAI Bio-Humic +20' },
      { id: 'l4', date: '2026-10-20', type: LEDGER_TYPES.REDEEM, bucket: POINT_BUCKETS.AVAILABLE, points: -200, title: 'Đổi voucher chăm sóc vườn', detail: 'Mã VNM-R-2210' },
      { id: 'l5', date: '2026-11-20', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 50, title: 'Tham gia sự kiện', detail: 'Gặp gỡ nhà vườn tháng 11 · Đăng ký +20 · Hoàn thành +30' },
      { id: 'l6', date: '2026-11-28', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 120, title: 'Mua hàng tại cửa hàng', detail: 'HĐ 1128-207 · Cơ bản +100 · Hạng Bạc +10 · Mùa vụ +10' },
      { id: 'l7', date: '2026-11-30', type: LEDGER_TYPES.ADJUST, bucket: POINT_BUCKETS.AVAILABLE, points: -20, title: 'Điều chỉnh điểm', detail: 'Trả 1 bao phân · Thu hồi theo giao dịch gốc' },
      { id: 'l8', date: '2026-12-02', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.PENDING, points: 50, title: 'Khảo sát sau mua', detail: 'Chờ hết hạn đổi trả (dự kiến 09/12)' },
      { id: 'l9', date: '2026-12-03', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.PENDING, points: 20, title: 'Giới thiệu khách mới', detail: 'Chờ đơn đầu của Anh Bình' },
    ],
    myVouchers: [
      { id: 'g-minh-1', title: 'Voucher chăm vườn tháng 12', source: VOUCHER_SOURCE.GIFT, code: 'VNM-GT12-4821', status: VOUCHER_STATUS.AVAILABLE, expires: '2026-12-31', desc: 'Cửa hàng gửi tặng – không trừ điểm.' },
      { id: 'g-minh-2', title: 'Quà chào hội viên', source: VOUCHER_SOURCE.GIFT, code: 'VNM-HELLO-1035', status: VOUCHER_STATUS.USED, expires: '2026-11-30', desc: 'Đã sử dụng tại quầy ngày 12/11/2026.' },
    ],
    missions: buildMissionsForUser({
      'ms-read-news': { progress: 1 },
      'ms-refer': { progress: 1, completed: true, completedAt: '2026-09-18' },
      'ms-interact': { progress: 1 },
    }),
    recentActivities: [
      { id: 'act-1', date: '2026-12-03', text: 'Gửi lời mời giới thiệu hội viên mới đến Anh Bình (Đắk Lắk)' },
      { id: 'act-2', date: '2026-12-02', text: 'Hoàn tất khảo sát mùa vụ vườn sầu riêng Ri6 & Monthong' },
      { id: 'act-3', date: '2026-11-28', text: 'Tích +120 điểm từ hóa đơn vật tư HĐ 1128-207 tại cửa hàng' },
    ],
  },
  {
    id: 'u-tuananh',
    user: {
      id: 'u-tuananh',
      name: 'Nguyễn Tuấn Anh',
      age: 22,
      bio: 'Trồng 3,5 ha cà phê Robusta đặc sản tại Bảo Lộc, Lâm Đồng. Quan tâm phân hữu cơ vi sinh & quản lý rệp sáp.',
      avatar: resolvePublicImage(IMAGE_ASSETS.AVATARS.TUANANH),
      avatarTone: 'linear-gradient(135deg, #F59E0B, #EA580C)',
      phone: '0918 456 419',
      zaloLinked: true,
      memberSince: '2026-04-19',
      qualifyingSpend: 12_400_000,
      referralCode: 'VNM-TA419',
      referredBy: { id: 'u-minh', name: 'Đào Tuấn Minh', code: 'VNM-MINH286' },
    },
    farm: {
      crop: 'Cà phê',
      area: 3.5,
      province: 'Lâm Đồng',
      stage: 'Sau thu hoạch',
      nextPurchase: '2027-01',
      needs: ['Phân bón gốc', 'Phân bón lá', 'Thuốc phòng bệnh'],
      agreePhoto: true,
    },
    referral: {
      code: 'VNM-TA419',
      claimedCodes: ['VNM-MINH286'],
      invited: [
        { name: 'Phạm Quý Lực', status: 'Đã hoàn tất (+20 điểm)', date: '2026-07-10' },
        { name: 'Nguyễn Thị Huyền Trang', status: 'Đã hoàn tất (+20 điểm)', date: '2026-10-04' },
      ],
    },
    readNewsIds: ['sau-dot-mua', 'chuan-bi-cau-hoi', 'dat-truoc-dong-xuan'],
    rewardedNewsIds: ['sau-dot-mua', 'chuan-bi-cau-hoi'],
    likedNewsIds: ['sau-dot-mua', 'dat-truoc-dong-xuan'],
    ledger: [
      { id: 'lm1', date: '2026-06-14', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 260, title: 'Mua hàng tại cửa hàng', detail: 'HĐ 0614-102 · Cơ bản +220 · Mùa vụ +40' },
      { id: 'lm2', date: '2026-07-10', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 20, title: 'Giới thiệu Phạm Quý Lực', detail: 'Đơn đầu hoàn tất' },
      { id: 'lm3', date: '2026-09-22', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 340, title: 'Mua phân hữu cơ đầu vụ', detail: 'HĐ 0922-084 · Hạng Vàng ×1,2' },
      { id: 'lm4', date: '2026-10-04', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 20, title: 'Giới thiệu Nguyễn Thị Huyền Trang', detail: 'Đơn đầu hoàn tất' },
      { id: 'lm5', date: '2026-12-01', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.PENDING, points: 30, title: 'Đánh giá sản phẩm mới', detail: 'Chờ duyệt đánh giá' },
    ],
    myVouchers: [
      { id: 'g-ta-1', title: 'Voucher hạng Vàng cuối năm', source: VOUCHER_SOURCE.GIFT, code: 'VNM-GOLD-9012', status: VOUCHER_STATUS.AVAILABLE, expires: '2026-12-31', desc: 'Ưu đãi đặc quyền hội viên Vàng.' },
      { id: 'g-ta-2', title: 'Voucher chăm sóc vườn', source: VOUCHER_SOURCE.REDEEM, points: 200, code: 'VNM-R-7731', status: VOUCHER_STATUS.AVAILABLE, expires: '2027-01-15', desc: 'Đổi bằng 200 điểm.' },
    ],
    missions: buildMissionsForUser({
      'ms-read-news': { progress: 2, completed: true, completedAt: '2026-11-15' },
      'ms-profile': { progress: 1, completed: true, completedAt: '2026-04-20' },
      'ms-refer': { progress: 1, completed: true, completedAt: '2026-07-10' },
      'ms-event': { progress: 1, completed: true, completedAt: '2026-11-20' },
      'ms-interact': { progress: 2, completed: true, completedAt: '2026-11-26' },
    }),
    recentActivities: [
      { id: 'am-1', date: '2026-12-01', text: 'Gửi đánh giá 5 sao cho Phân hữu cơ vi sinh HAI Bio-Humic' },
      { id: 'am-2', date: '2026-11-22', text: 'Đạt mốc hội viên Hạng Vàng với hệ số tích điểm ×1,2' },
      { id: 'am-3', date: '2026-10-04', text: 'Nhận +20 điểm thưởng giới thiệu thành công Nguyễn Thị Huyền Trang' },
    ],
  },
  {
    id: 'u-luc',
    user: {
      id: 'u-luc',
      name: 'Phạm Quý Lực',
      age: 22,
      bio: 'Canh tác 4 ha lúa chất lượng cao ST25 tại Đồng Tháp. Ưu tiên giải pháp phòng đạo ôn & rầy nâu an toàn.',
      avatar: resolvePublicImage(IMAGE_ASSETS.AVATARS.LUC),
      avatarTone: 'linear-gradient(135deg, #0EA5E9, #2563EB)',
      phone: '0939 811 802',
      zaloLinked: true,
      memberSince: '2026-07-10',
      qualifyingSpend: 6_100_000,
      referralCode: 'VNM-LUC802',
      referredBy: { id: 'u-tuananh', name: 'Nguyễn Tuấn Anh', code: 'VNM-TA419' },
    },
    farm: {
      crop: 'Lúa',
      area: 4,
      province: 'Đồng Tháp',
      stage: 'Đẻ nhánh / làm đòng',
      nextPurchase: '2026-12',
      needs: ['Hạt giống', 'Thuốc trừ sâu'],
      agreePhoto: false,
    },
    referral: {
      code: 'VNM-LUC802',
      claimedCodes: ['VNM-TA419'],
      invited: [
        { name: 'Chú Sáu (Cao Lãnh)', status: 'Chờ đơn đầu', date: '2026-11-29' },
      ],
    },
    readNewsIds: ['dat-truoc-dong-xuan'],
    rewardedNewsIds: ['dat-truoc-dong-xuan'],
    likedNewsIds: [],
    ledger: [
      { id: 'lh1', date: '2026-07-15', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 180, title: 'Mua giống lúa vụ Thu Đông', detail: 'HĐ 0715-044 · Cơ bản +180' },
      { id: 'lh2', date: '2026-10-18', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 210, title: 'Mua phân NPK & phòng đạo ôn', detail: 'HĐ 1018-219 · Hạng Bạc ×1,1' },
      { id: 'lh3', date: '2026-11-29', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.PENDING, points: 20, title: 'Giới thiệu Chú Sáu', detail: 'Chờ đơn đầu hoàn tất' },
    ],
    myVouchers: [
      { id: 'g-luc-1', title: 'Ưu đãi đặt giống Đông Xuân', source: VOUCHER_SOURCE.GIFT, code: 'VNM-DX26-3109', status: VOUCHER_STATUS.AVAILABLE, expires: '2026-12-28', desc: 'Áp dụng tại quầy hạt giống.' },
    ],
    missions: buildMissionsForUser({
      'ms-read-news': { progress: 1 },
      'ms-scan-qr': { progress: 1, completed: true, completedAt: '2026-07-10' },
    }),
    recentActivities: [
      { id: 'ah-1', date: '2026-11-29', text: 'Mời Chú Sáu (Cao Lãnh) tham gia hội viên Nông Dược HAI' },
      { id: 'ah-2', date: '2026-11-25', text: 'Đọc bài Lịch đặt trước giống lúa Đông Xuân (+10đ)' },
    ],
  },
  {
    id: 'u-trang',
    user: {
      id: 'u-trang',
      name: 'Nguyễn Thị Huyền Trang',
      age: 22,
      bio: 'Nhà vườn trẻ trồng 1,5 ha hồ tiêu hữu cơ kết hợp cây ăn trái tại Chư Sê, Gia Lai.',
      avatar: resolvePublicImage(IMAGE_ASSETS.AVATARS.TRANG),
      avatarTone: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
      phone: '0977 302 517',
      zaloLinked: true,
      memberSince: '2026-10-04',
      qualifyingSpend: 2_850_000,
      referralCode: 'VNM-TRANG517',
      referredBy: { id: 'u-tuananh', name: 'Nguyễn Tuấn Anh', code: 'VNM-TA419' },
    },
    farm: {
      crop: 'Hồ tiêu',
      area: 1.5,
      province: 'Gia Lai',
      stage: 'Kiến thiết cơ bản',
      nextPurchase: '2026-12',
      needs: ['Chế phẩm sinh học', 'Phân bón gốc'],
      agreePhoto: true,
    },
    referral: {
      code: 'VNM-TRANG517',
      claimedCodes: ['VNM-TA419'],
      invited: [],
    },
    readNewsIds: ['sau-dot-mua', 'chuan-bi-cau-hoi'],
    rewardedNewsIds: ['sau-dot-mua'],
    likedNewsIds: ['chuan-bi-cau-hoi'],
    ledger: [
      { id: 'll1', date: '2026-10-04', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 10, title: 'Thưởng người được giới thiệu', detail: 'Nhập mã VNM-TA419' },
      { id: 'll2', date: '2026-10-08', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 85, title: 'Mua chế phẩm Trichoderma', detail: 'HĐ 1008-019 · Cơ bản +85' },
      { id: 'll3', date: '2026-11-12', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 50, title: 'Khảo sát hồ sơ vườn lần đầu', detail: 'Vườn hồ tiêu 1,5 ha' },
    ],
    myVouchers: [
      { id: 'g-trang-1', title: 'Quà chào hội viên mới', source: VOUCHER_SOURCE.GIFT, code: 'VNM-NEW-5170', status: VOUCHER_STATUS.AVAILABLE, expires: '2027-01-04', desc: 'Tặng riêng cho thành viên mới.' },
    ],
    missions: buildMissionsForUser({
      'ms-read-news': { progress: 1 },
      'ms-profile': { progress: 1, completed: true, completedAt: '2026-10-05' },
      'ms-interact': { progress: 1 },
    }),
    recentActivities: [
      { id: 'al-1', date: '2026-11-28', text: 'Thích bài Cách chuẩn bị câu hỏi khi cây có dấu hiệu bất thường' },
      { id: 'al-2', date: '2026-11-12', text: 'Nhận +50 điểm thưởng hoàn thành hồ sơ vườn hồ tiêu 1,5 ha' },
    ],
  },
  {
    id: 'u-khanh',
    user: {
      id: 'u-khanh',
      name: 'Nguyễn Viết Khánh',
      age: 22,
      bio: 'Trồng 2,8 ha sầu riêng & mít Thái tại Cai Lậy, Tiền Giang. Hội viên Vàng kỳ cựu.',
      avatar: resolvePublicImage(IMAGE_ASSETS.AVATARS.KHANH),
      avatarTone: 'linear-gradient(135deg, #14B8A6, #047857)',
      phone: '0908 612 934',
      zaloLinked: true,
      memberSince: '2025-11-02',
      qualifyingSpend: 16_800_000,
      referralCode: 'VNM-KHANH934',
      referredBy: null,
    },
    farm: {
      crop: 'Cây ăn trái',
      area: 2.8,
      province: 'Tiền Giang',
      stage: 'Nuôi trái',
      nextPurchase: '2026-12',
      needs: ['Phân bón gốc', 'Phân bón lá', 'Chế phẩm sinh học'],
      agreePhoto: true,
    },
    referral: {
      code: 'VNM-KHANH934',
      claimedCodes: [],
      invited: [
        { name: 'Đào Tuấn Minh', status: 'Đã hoàn tất (+20 điểm)', date: '2026-08-12' },
        { name: 'Anh Hoàng (Tiền Giang)', status: 'Đã hoàn tất (+20 điểm)', date: '2026-09-29' },
      ],
    },
    readNewsIds: ['sau-dot-mua', 'chuan-bi-cau-hoi', 'dat-truoc-dong-xuan', 'chuong-trinh-mua-mua'],
    rewardedNewsIds: ['sau-dot-mua', 'chuan-bi-cau-hoi', 'dat-truoc-dong-xuan'],
    likedNewsIds: ['sau-dot-mua', 'chuong-trinh-mua-mua'],
    ledger: [
      { id: 'lt1', date: '2026-05-10', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 420, title: 'Mua phân Kali & hữu cơ nuôi trái', detail: 'HĐ 0510-301 · Hạng Vàng ×1,2' },
      { id: 'lt2', date: '2026-08-12', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 20, title: 'Giới thiệu Đào Tuấn Minh', detail: 'Đơn đầu hoàn tất' },
      { id: 'lt3', date: '2026-09-29', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 20, title: 'Giới thiệu Anh Hoàng', detail: 'Đơn đầu hoàn tất' },
      { id: 'lt4', date: '2026-11-18', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 355, title: 'Mua vật tư chuẩn bị vụ Tết', detail: 'HĐ 1118-412 · Hạng Vàng ×1,2' },
    ],
    myVouchers: [
      { id: 'g-khanh-1', title: 'Kỹ thuật viên thăm vườn VIP', source: VOUCHER_SOURCE.GIFT, code: 'VNM-VIP-9340', status: VOUCHER_STATUS.AVAILABLE, expires: '2027-02-28', desc: 'Tri ân hội viên Vàng kỳ cựu.' },
    ],
    missions: buildMissionsForUser({
      'ms-read-news': { progress: 2, completed: true, completedAt: '2026-10-12' },
      'ms-profile': { progress: 1, completed: true, completedAt: '2025-11-05' },
      'ms-refer': { progress: 1, completed: true, completedAt: '2026-08-12' },
      'ms-event': { progress: 1, completed: true, completedAt: '2026-11-20' },
      'ms-interact': { progress: 2, completed: true, completedAt: '2026-11-22' },
    }),
    recentActivities: [
      { id: 'at-1', date: '2026-11-20', text: 'Check-in hội thảo kỹ thuật Gặp gỡ nhà vườn tháng 11' },
      { id: 'at-2', date: '2026-11-18', text: 'Tích +355 điểm từ đơn vật tư chuẩn bị vụ Tết (+×1,2)' },
    ],
  },
]

export function findDemoUserById(id) {
  return DEMO_USERS.find((demoUser) => demoUser.id === id) || DEMO_USERS[0]
}

export function findDemoUserByCode(code) {
  const clean = String(code || '').trim().toUpperCase()
  return DEMO_USERS.find((demoUser) => demoUser.user.referralCode.toUpperCase() === clean) || null
}
