import { IMAGE_ASSETS, REVIEW_STATUS } from '@/constants'

export const EVENTS_MOCK = [
  {
    id: 'hoi-thao-ca-phe',
    image: IMAGE_ASSETS.EVENTS.E1,
    title: 'Hội thảo chăm sóc cà phê cuối năm',
    date: '2026-12-18',
    time: '8:00 – 11:00',
    place: 'Hội trường cửa hàng',
    capacity: 60,
    registered: 41,
    points: { register: 20, complete: 30 },
    summary: 'Kỹ thuật viên chia sẻ cách chăm sóc cà phê sau thu hoạch và chuẩn bị mùa mới.',
    agenda: ['Tình hình sâu bệnh cuối năm', 'Dinh dưỡng phục hồi sau thu hoạch', 'Hỏi đáp trực tiếp'],
  },
  {
    id: 'ngay-hoi-thanh-vien',
    image: IMAGE_ASSETS.EVENTS.E2,
    title: 'Ngày hội khách hàng thân thiết',
    date: '2027-01-06',
    time: '7:30 – 12:00',
    place: 'Sân cửa hàng',
    capacity: 120,
    registered: 76,
    points: { register: 20, complete: 30 },
    summary: 'Gặp gỡ nhà vườn, trải nghiệm sản phẩm mới, đổi quà bằng điểm.',
    agenda: ['Trải nghiệm sản phẩm mới', 'Đổi quà tại chỗ', 'Bốc thăm may mắn'],
  },
  {
    id: 'lop-sau-rieng',
    image: IMAGE_ASSETS.EVENTS.E3,
    title: 'Lớp kỹ thuật nuôi trái sầu riêng',
    date: '2027-01-15',
    time: '14:00 – 16:30',
    place: 'Vườn thực nghiệm Nông Dược HAI · Mỹ Tân, Đồng Tháp',
    capacity: 30,
    registered: 30,
    points: { register: 20, complete: 30 },
    summary: 'Thực hành tại vườn mẫu: bón phân, tỉa trái, phòng bệnh mùa mưa.',
    agenda: ['Thực hành tại vườn', 'Lập lịch chăm sóc'],
  },
  {
    id: 'gap-go-nha-vuon',
    image: IMAGE_ASSETS.EVENTS.E4,
    title: 'Gặp gỡ nhà vườn tháng 11',
    date: '2026-11-20',
    time: '8:00 – 10:00',
    place: 'Hội trường cửa hàng',
    capacity: 50,
    registered: 50,
    points: { register: 20, complete: 30 },
    summary: 'Sự kiện đã diễn ra.',
    agenda: ['Chia sẻ kinh nghiệm'],
  },
]

export const REVIEWS_SEED = [
  { id: 'r1', productId: 'huu-co-a', author: 'Anh Hùng · Đắk Lắk', crop: 'Sầu riêng', rating: 5, date: '2026-11-30', text: 'Đất tơi hơn sau 2 lần bón, rễ non ra nhiều. Sẽ dùng tiếp vụ sau.', helpful: 12, status: REVIEW_STATUS.APPROVED },
  { id: 'r2', productId: 'huu-co-a', author: 'Chị Lan · Lâm Đồng', crop: 'Cà phê', rating: 4, date: '2026-11-22', text: 'Dễ bón, không mùi nặng. Hiệu quả cần thêm thời gian theo dõi.', helpful: 5, status: REVIEW_STATUS.APPROVED },
  { id: 'r3', productId: 'npk-16', author: 'Chú Năm · Đồng Tháp', crop: 'Lúa', rating: 5, date: '2026-11-18', text: 'Hạt tan đều, lúa xanh tốt. Nhân viên tư vấn liều lượng kỹ.', helpful: 9, status: REVIEW_STATUS.APPROVED },
  { id: 'r4', productId: 'sinh-hoc-x', author: 'Chị Hoa · Bình Phước', crop: 'Sầu riêng', rating: 4, date: '2026-11-20', text: 'Dùng thử 3 tuần, lá xanh đậm hơn. Mong cửa hàng có hướng dẫn chi tiết hơn.', helpful: 7, status: REVIEW_STATUS.APPROVED },
  { id: 'r5', productId: 'sinh-hoc-x', author: 'Anh Phúc · Đồng Nai', crop: 'Cà phê', rating: 3, date: '2026-11-12', text: 'Chưa thấy khác biệt rõ, sẽ theo dõi thêm một tháng.', helpful: 3, status: REVIEW_STATUS.APPROVED },
  { id: 'r6', productId: 'binh-xit', author: 'Anh Tư · Long An', crop: 'Rau màu', rating: 5, date: '2026-11-09', text: 'Đổi bằng điểm, bình chắc chắn, van áp tốt.', helpful: 4, status: REVIEW_STATUS.APPROVED },
  { id: 'r7', productId: 'kali-trang', author: 'Cô Sáu · Tiền Giang', crop: 'Cây ăn trái', rating: 4, date: '2026-11-05', text: 'Trái đẹp màu, dễ tan khi pha.', helpful: 2, status: REVIEW_STATUS.APPROVED },
  { id: 'r8', productId: 'tru-ray', author: 'Chú Bảy · An Giang', crop: 'Lúa', rating: 4, date: '2026-10-29', text: 'Được hướng dẫn kỹ về thời gian cách ly, rất yên tâm.', helpful: 6, status: REVIEW_STATUS.APPROVED },
]

export const DEFAULT_USER_SEED = {
  name: 'Đào Tuấn Minh',
  phone: '0900000286',
  linked: true,
  memberSince: '2026-08-12',
  qualifyingSpend: 7_200_000,
}

export const DEFAULT_FARM_SEED = {
  crop: 'Sầu riêng',
  area: '2',
  province: 'Đắk Lắk',
  stage: 'Nuôi trái',
  nextPurchase: '',
  needs: [],
  agreePhoto: false,
}

export const DEFAULT_REFERRAL_SEED = {
  code: 'VNM-MINH286',
  invited: [{ name: 'Anh B', status: 'Chờ đơn đầu' }],
}
