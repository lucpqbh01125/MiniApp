/**
 * Danh mục sản phẩm, chuyên mục tin tức, thông tin nông nghiệp (cây trồng, khu vực, giai đoạn),
 * trạng thái đánh giá, sự kiện và nội dung giới thiệu cửa hàng.
 */

/** Nhãn tùy chọn mặc định cho bộ lọc "Tất cả" */
export const ALL_FILTER = 'Tất cả'

/** Danh sách nhóm sản phẩm vật tư nông nghiệp */
export const PRODUCT_CATEGORIES = Object.freeze([
  ALL_FILTER,
  'Phân bón',
  'Thuốc BVTV',
  'Hạt giống',
  'Chế phẩm sinh học',
  'Dụng cụ',
])

/** Ánh xạ tên nhóm sản phẩm sang khóa dịch đa ngôn ngữ (i18n) */
export const PRODUCT_CATEGORY_KEYS = Object.freeze({
  [ALL_FILTER]: 'common.all',
  'Phân bón': 'categories.product.fertilizer',
  'Thuốc BVTV': 'categories.product.pesticide',
  'Hạt giống': 'categories.product.seed',
  'Chế phẩm sinh học': 'categories.product.bio',
  'Dụng cụ': 'categories.product.tool',
})

/** Khóa sắp xếp danh sách sản phẩm */
export const PRODUCT_SORT_KEYS = Object.freeze({
  POPULAR: 'popular', // Nổi bật
  POINTS: 'points', // Ưu tiên sản phẩm có ưu đãi điểm
  NAME: 'name', // Theo tên A -> Z
})

/** Tùy chọn dropdown sắp xếp sản phẩm */
export const PRODUCT_SORT_OPTIONS = Object.freeze([
  { value: PRODUCT_SORT_KEYS.POPULAR, labelKey: 'products.sortPopular' },
  { value: PRODUCT_SORT_KEYS.POINTS, labelKey: 'products.sortPoints' },
  { value: PRODUCT_SORT_KEYS.NAME, labelKey: 'products.sortName' },
])

/** Danh sách chuyên mục Tin nhà vườn */
export const NEWS_CATEGORIES = Object.freeze([
  ALL_FILTER,
  'Chăm sóc theo mùa',
  'Sâu bệnh',
  'Tin cửa hàng',
  'Kinh nghiệm nhà vườn',
])

/** Ánh xạ chuyên mục tin tức sang khóa dịch đa ngôn ngữ (i18n) */
export const NEWS_CATEGORY_KEYS = Object.freeze({
  [ALL_FILTER]: 'common.all',
  'Chăm sóc theo mùa': 'categories.news.seasonal',
  'Sâu bệnh': 'categories.news.pest',
  'Tin cửa hàng': 'categories.news.store',
  'Kinh nghiệm nhà vườn': 'categories.news.farmer',
})

/** Danh sách cây trồng chính cho bộ lọc và hồ sơ vườn */
export const CROPS = Object.freeze([
  'Lúa',
  'Sầu riêng',
  'Cà phê',
  'Cây ăn trái',
  'Rau màu',
  'Hồ tiêu',
  'Khác',
])

/** Danh sách tỉnh / khu vực phục vụ */
export const PROVINCES = Object.freeze([
  'Đắk Lắk',
  'Lâm Đồng',
  'Đồng Tháp',
  'Tiền Giang',
  'Bình Phước',
  'Đồng Nai',
  'Long An',
  'An Giang',
  'Khác',
])

/** Các giai đoạn sinh trưởng của cây trồng trong khảo sát mùa vụ */
export const FARM_STAGES = Object.freeze([
  'Chuẩn bị đất / xuống giống',
  'Sinh trưởng thân lá',
  'Ra hoa / đậu trái',
  'Nuôi trái',
  'Sau thu hoạch / phục hồi',
])

/** Danh sách nhu cầu vật tư sắp tới trong biểu mẫu khảo sát */
export const FARM_NEEDS = Object.freeze([
  'Phân bón gốc',
  'Phân bón lá',
  'Thuốc phòng bệnh',
  'Thuốc trừ sâu',
  'Hạt giống',
  'Chế phẩm sinh học',
  'Dụng cụ',
])

/** Các mốc lộ trình chương trình chăm sóc cây theo vụ */
export const CARE_MILESTONES = Object.freeze([
  { id: 1, titleKey: 'farm.milestones.m1', done: true },
  { id: 2, titleKey: 'farm.milestones.m2', done: true },
  { id: 3, titleKey: 'farm.milestones.m3', done: false },
  { id: 4, titleKey: 'farm.milestones.m4', done: false },
])

/** Các biểu hiện sâu bệnh thường gặp trong form Báo cáo tình trạng cây */
export const CROP_SYMPTOMS = Object.freeze([
  'Vàng lá',
  'Đốm lá',
  'Cháy mép lá',
  'Thối gốc / rễ',
  'Rụng trái',
  'Sâu / côn trùng',
  'Khác',
])

/** Mức độ diện tích vườn bị ảnh hưởng */
export const AFFECTED_AREAS = Object.freeze([
  'Vài cây lẻ',
  'Dưới 20% vườn',
  '20% – 50% vườn',
  'Trên 50% vườn',
])

/** Trạng thái kiểm duyệt đánh giá sản phẩm */
export const REVIEW_STATUS = Object.freeze({
  APPROVED: 'approved', // Đã duyệt hiển thị
  PENDING: 'pending', // Đang chờ duyệt
  REJECTED: 'rejected', // Bị từ chối
})

/** Các tab lọc trên trang Đánh giá sản phẩm */
export const REVIEW_TABS = Object.freeze({
  ALL: 'all', // Tất cả đánh giá
  MINE: 'mine', // Đánh giá của tôi
})

/** Khóa sắp xếp danh sách đánh giá */
export const REVIEW_SORT_KEYS = Object.freeze({
  NEWEST: 'newest',
  HELPFUL: 'helpful',
  HIGH: 'high',
})

/** Tùy chọn sắp xếp danh sách đánh giá */
export const REVIEW_SORT_OPTIONS = Object.freeze([
  { value: REVIEW_SORT_KEYS.NEWEST, labelKey: 'reviews.sortNewest' },
  { value: REVIEW_SORT_KEYS.HELPFUL, labelKey: 'reviews.sortHelpful' },
  { value: REVIEW_SORT_KEYS.HIGH, labelKey: 'reviews.sortHigh' },
])

/** Khóa dịch nhãn mô tả mức sao từ 1★ đến 5★ */
export const STAR_LABEL_KEYS = Object.freeze([
  'stars.s1',
  'stars.s2',
  'stars.s3',
  'stars.s4',
  'stars.s5',
])

/** Các tab lọc trên trang Sự kiện & Hội thảo */
export const EVENT_TABS = Object.freeze({
  UPCOMING: 'upcoming', // Sắp diễn ra
  MINE: 'mine', // Đã đăng ký
  PAST: 'past', // Đã diễn ra
})

/** Trạng thái tham gia sự kiện của thành viên */
export const REGISTRATION_STATUS = Object.freeze({
  REGISTERED: 'REGISTERED', // Đã giữ chỗ
  CHECKED_IN: 'CHECKED_IN', // Đã check-in tại sự kiện
  COMPLETED: 'COMPLETED', // Đã hoàn tất trọn buổi
})

/** Dữ liệu tĩnh cho trang Giới thiệu cửa hàng (thống kê, cam kết, cột mốc, đội ngũ) */
export const ABOUT_CONTENT = Object.freeze({
  stats: [
    { value: '12+', labelKey: 'about.stats.years' },
    { value: '3.000+', labelKey: 'about.stats.members' },
    { value: '400+', labelKey: 'about.stats.products' },
    { value: '24', labelKey: 'about.stats.workshops' },
  ],
  commitments: [
    { icon: 'shield', titleKey: 'about.commitments.authentic.title', descKey: 'about.commitments.authentic.desc' },
    { icon: 'chat', titleKey: 'about.commitments.advice.title', descKey: 'about.commitments.advice.desc' },
    { icon: 'truck', titleKey: 'about.commitments.delivery.title', descKey: 'about.commitments.delivery.desc' },
    { icon: 'recycle', titleKey: 'about.commitments.recycle.title', descKey: 'about.commitments.recycle.desc' },
  ],
  timeline: [
    { year: '2014', textKey: 'about.timeline.y2014' },
    { year: '2019', textKey: 'about.timeline.y2019' },
    { year: '2023', textKey: 'about.timeline.y2023' },
    { year: '2026', textKey: 'about.timeline.y2026' },
  ],
  team: [
    { name: 'Anh Minh', roleKey: 'about.team.owner' },
    { name: 'Chị Thảo', roleKey: 'about.team.agronomist' },
    { name: 'Anh Khoa', roleKey: 'about.team.fieldTech' },
    { name: 'Chị Ngân', roleKey: 'about.team.support' },
  ],
})
