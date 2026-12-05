import { LEDGER_TYPES, POINT_BUCKETS, VOUCHER_SOURCE, VOUCHER_STATUS } from '@/constants'

export const REWARDS_MOCK = [
  {
    id: 'v-cham-vuon',
    type: 'Voucher',
    title: 'Voucher chăm sóc vườn',
    points: 200,
    stock: 35,
    validDays: 30,
    desc: 'Ưu đãi cho đơn mua phân bón tiếp theo đạt điều kiện. Không quy đổi tiền mặt.',
    tint: 'green',
  },
  {
    id: 'v-binh-xit',
    type: 'Quà tặng',
    title: 'Bình xịt đeo vai 16 lít',
    points: 500,
    stock: 8,
    validDays: 30,
    desc: 'Nhận quà tại quầy, xuất trình mã trong Ví của tôi.',
    tint: 'sand',
  },
  {
    id: 'v-tham-vuon',
    type: 'Dịch vụ',
    title: 'Kỹ thuật viên thăm vườn',
    points: 800,
    stock: 5,
    validDays: 60,
    desc: 'Một buổi kỹ thuật viên khảo sát và tư vấn trực tiếp tại vườn trong khu vực phục vụ.',
    tint: 'teal',
  },
  {
    id: 'v-mua-vu',
    type: 'Voucher',
    title: 'Voucher mùa vụ',
    points: 1200,
    stock: 0,
    validDays: 30,
    desc: 'Ưu đãi lớn cho đơn đầu vụ. Đã hết lượt trong đợt này.',
    tint: 'gold',
  },
]

export const GIFT_VOUCHERS_SEED = [
  {
    id: 'g-thang-12',
    title: 'Voucher chăm vườn tháng 12',
    source: VOUCHER_SOURCE.GIFT,
    code: 'VNM-GT12-4821',
    status: VOUCHER_STATUS.AVAILABLE,
    expires: '2026-12-31',
    desc: 'Cửa hàng gửi tặng – không trừ điểm.',
  },
  {
    id: 'g-chao-mung',
    title: 'Quà chào hội viên',
    source: VOUCHER_SOURCE.GIFT,
    code: 'VNM-HELLO-1035',
    status: VOUCHER_STATUS.USED,
    expires: '2026-11-30',
    desc: 'Đã sử dụng tại quầy ngày 12/11/2026.',
  },
]

export const LEDGER_SEED = [
  { id: 'l1', date: '2026-08-12', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 80, title: 'Mua hàng tại cửa hàng', detail: 'HĐ 0812-031 · Cơ bản +80' },
  { id: 'l2', date: '2026-09-05', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 100, title: 'Khảo sát lần đầu', detail: 'Hồ sơ vườn được xác nhận' },
  { id: 'l3', date: '2026-10-02', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 145, title: 'Mua hàng tại cửa hàng', detail: 'HĐ 1002-118 · Cơ bản +125 · HAI Bio-Humic +20' },
  { id: 'l4', date: '2026-10-20', type: LEDGER_TYPES.REDEEM, bucket: POINT_BUCKETS.AVAILABLE, points: -200, title: 'Đổi voucher chăm sóc vườn', detail: 'Mã VNM-R-2210' },
  { id: 'l5', date: '2026-11-20', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 50, title: 'Tham gia sự kiện', detail: 'Gặp gỡ nhà vườn tháng 11 · Đăng ký +20 · Hoàn thành +30' },
  { id: 'l6', date: '2026-11-28', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.AVAILABLE, points: 120, title: 'Mua hàng tại cửa hàng', detail: 'HĐ 1128-207 · Cơ bản +100 · Hạng Bạc +10 · Mùa vụ +10' },
  { id: 'l7', date: '2026-11-30', type: LEDGER_TYPES.ADJUST, bucket: POINT_BUCKETS.AVAILABLE, points: -20, title: 'Điều chỉnh điểm', detail: 'Trả 1 bao phân · Thu hồi theo giao dịch gốc' },
  { id: 'l8', date: '2026-12-02', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.PENDING, points: 50, title: 'Khảo sát sau mua', detail: 'Chờ hết hạn đổi trả (dự kiến 09/12)' },
  { id: 'l9', date: '2026-12-03', type: LEDGER_TYPES.EARN, bucket: POINT_BUCKETS.PENDING, points: 20, title: 'Giới thiệu khách mới', detail: 'Chờ đơn đầu của người được giới thiệu' },
]
