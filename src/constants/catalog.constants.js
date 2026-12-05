export const ALL_FILTER = 'Tất cả'

export const PRODUCT_CATEGORIES = Object.freeze([
  ALL_FILTER,
  'Phân bón',
  'Thuốc BVTV',
  'Hạt giống',
  'Chế phẩm sinh học',
  'Dụng cụ',
])

export const PRODUCT_CATEGORY_KEYS = Object.freeze({
  [ALL_FILTER]: 'common.all',
  'Phân bón': 'categories.product.fertilizer',
  'Thuốc BVTV': 'categories.product.pesticide',
  'Hạt giống': 'categories.product.seed',
  'Chế phẩm sinh học': 'categories.product.bio',
  'Dụng cụ': 'categories.product.tool',
})

export const PRODUCT_SORT_KEYS = Object.freeze({
  POPULAR: 'popular',
  POINTS: 'points',
  NAME: 'name',
})

export const PRODUCT_SORT_OPTIONS = Object.freeze([
  { value: PRODUCT_SORT_KEYS.POPULAR, labelKey: 'products.sortPopular' },
  { value: PRODUCT_SORT_KEYS.POINTS, labelKey: 'products.sortPoints' },
  { value: PRODUCT_SORT_KEYS.NAME, labelKey: 'products.sortName' },
])

export const NEWS_CATEGORIES = Object.freeze([
  ALL_FILTER,
  'Chăm sóc theo mùa',
  'Sâu bệnh',
  'Tin cửa hàng',
  'Kinh nghiệm nhà vườn',
])

export const NEWS_CATEGORY_KEYS = Object.freeze({
  [ALL_FILTER]: 'common.all',
  'Chăm sóc theo mùa': 'categories.news.seasonal',
  'Sâu bệnh': 'categories.news.pest',
  'Tin cửa hàng': 'categories.news.store',
  'Kinh nghiệm nhà vườn': 'categories.news.farmer',
})

export const CROPS = Object.freeze([
  'Lúa',
  'Sầu riêng',
  'Cà phê',
  'Cây ăn trái',
  'Rau màu',
  'Hồ tiêu',
  'Khác',
])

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

export const FARM_STAGES = Object.freeze([
  'Chuẩn bị đất / xuống giống',
  'Sinh trưởng thân lá',
  'Ra hoa / đậu trái',
  'Nuôi trái',
  'Sau thu hoạch / phục hồi',
])

export const FARM_NEEDS = Object.freeze([
  'Phân bón gốc',
  'Phân bón lá',
  'Thuốc phòng bệnh',
  'Thuốc trừ sâu',
  'Hạt giống',
  'Chế phẩm sinh học',
  'Dụng cụ',
])

export const CARE_MILESTONES = Object.freeze([
  { id: 1, titleKey: 'farm.milestones.m1', done: true },
  { id: 2, titleKey: 'farm.milestones.m2', done: true },
  { id: 3, titleKey: 'farm.milestones.m3', done: false },
  { id: 4, titleKey: 'farm.milestones.m4', done: false },
])

export const CROP_SYMPTOMS = Object.freeze([
  'Vàng lá',
  'Đốm lá',
  'Cháy mép lá',
  'Thối gốc / rễ',
  'Rụng trái',
  'Sâu / côn trùng',
  'Khác',
])

export const AFFECTED_AREAS = Object.freeze([
  'Vài cây lẻ',
  'Dưới 20% vườn',
  '20% – 50% vườn',
  'Trên 50% vườn',
])

export const REVIEW_STATUS = Object.freeze({
  APPROVED: 'approved',
  PENDING: 'pending',
  REJECTED: 'rejected',
})

export const REVIEW_TABS = Object.freeze({
  ALL: 'all',
  MINE: 'mine',
})

export const REVIEW_SORT_OPTIONS = Object.freeze([
  { value: 'newest', labelKey: 'reviews.sortNewest' },
  { value: 'helpful', labelKey: 'reviews.sortHelpful' },
  { value: 'high', labelKey: 'reviews.sortHigh' },
])

export const STAR_LABEL_KEYS = Object.freeze([
  'stars.s1',
  'stars.s2',
  'stars.s3',
  'stars.s4',
  'stars.s5',
])

export const EVENT_TABS = Object.freeze({
  UPCOMING: 'upcoming',
  MINE: 'mine',
  PAST: 'past',
})

export const REGISTRATION_STATUS = Object.freeze({
  REGISTERED: 'REGISTERED',
  CHECKED_IN: 'CHECKED_IN',
  COMPLETED: 'COMPLETED',
})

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
