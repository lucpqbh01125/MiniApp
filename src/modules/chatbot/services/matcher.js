import { PRODUCTS_MOCK } from '@/mocks/catalog.mock'
import { normalizeSearchText } from '@/utils'

/** Mẫu câu hỏi tiếp nối ý trước đó */
export const FOLLOWUP_PATTERN =
  /^(cu the hon|chi tiet hon|chi tiet|them thong tin|ro hon|vi du|tai sao|lam sao|bao nhieu|the nao|tiep di|con gi nua|cach dung|lieu luong|an toan|phoi tron|ke tiep|nua di|them di|more|details|how|why|example)\b/

/** Từ khóa đồng nghĩa giúp nhận diện chính xác từng sản phẩm trong kho */
export const PRODUCT_KEYWORDS = Object.freeze({
  'npk-16': ['npk', '16-16-8', '16 16 8', 'phan hon hop', 'bon thuc'],
  'huu-co-a': ['huu co vi sinh', 'bio-humic', 'hai organic', 'phan huu co', 'cai tao dat'],
  'kali-trang': ['kali trang', 'nuoi trai', 'kali', 'len com', 'suong com', 'k2so4'],
  'canxi-bo-sua': ['canxi bo', 'calci-bo', 'calci bo', 'rung trai', 'nut trai', 'thoi dit trai', 'dai cuong'],
  'amino-kich-re': ['humic', 'amino', 'kich re', 'bung dot', 'root pro', 'giai doc phen'],
  'vi-luong-chelate': ['chelate', 'vi luong', 'vang la gan xanh', 'day la', 'kem', 'sat', 'magie'],
  'sinh-hoc-x': ['root-boost', 'root boost', 'hai seaweed', 'rong bien', 'giai soc'],
  trichoderma: ['trichoderma', 'nam doi khang', 'u phan', 'thoi re', 'phytophthora', 'bio-soil'],
  'phong-nam': ['phong nam', 'leaf shield', 'nam la', 'benh nam', 'than thu', 'dom la', 'suong mai'],
  'tru-ray': ['tru ray', 'rice guard', 'ray nau', 'ray lung trang', 'thuoc ray'],
  'dau-khoang-sinh-hoc': ['dau khoang', 'bio-oil', 'nhen do', 'rep sap', 've bua'],
  'lua-dx': ['giong lua', 'dong xuan', 'lua dx', 'st25', 'om18'],
  'rau-an-la': ['rau an la', 'hat giong rau', 'leafy seeds', 'cai ngot', 'xa lach'],
  'hat-giong-dua-leo': ['dua leo', 'cucumber', 'giong dua', 'hat giong f1'],
  'binh-xit': ['binh xit', 'deo vai', '16 lit', '16l', 'dung cu phun', 'hai pro'],
  'keo-cat-canh': ['keo cat canh', 'cat canh', 'sk5', 'tia tan', 'tia canh'],
})

/** Tính điểm khớp giữa một sản phẩm và câu hỏi đã chuẩn hóa */
export function scoreProductMatch(product, normalizedQuery) {
  let score = 0
  const normalizedName = normalizeSearchText(product.name)
  if (normalizedQuery.includes(normalizedName) || normalizedQuery.includes(product.id)) {
    score += 10
  }
  const keywordList = PRODUCT_KEYWORDS[product.id] || []
  for (const keyword of keywordList) {
    if (normalizedQuery.includes(keyword)) score += 5
  }
  const normalizedCategory = normalizeSearchText(product.category)
  if (normalizedQuery.includes(normalizedCategory)) score += 2
  for (const crop of product.crops || []) {
    if (normalizedQuery.includes(normalizeSearchText(crop))) score += 2
  }
  return score
}

/** Tìm sản phẩm khớp mạnh nhất với truy vấn người dùng */
export function findMatchedProduct(normalizedQuery) {
  let bestProduct = null
  let bestScore = 0
  for (const product of PRODUCTS_MOCK) {
    const score = scoreProductMatch(product, normalizedQuery)
    if (score >= 5 && score > bestScore) {
      bestScore = score
      bestProduct = product
    }
  }
  return bestProduct
}

/** Chọn tối đa 4 sản phẩm liên quan nhất để đưa vào ngữ cảnh hệ thống cho AI */
export function selectRelevantProducts(rawQuery, { explicitProduct = null, lastProductId = '', userCrop = '' } = {}) {
  const normalizedQuery = normalizeSearchText(rawQuery)
  const normalizedCrop = normalizeSearchText(userCrop)

  return PRODUCTS_MOCK.map((product) => {
    let score = scoreProductMatch(product, normalizedQuery)
    if (explicitProduct && product.id === explicitProduct.id) score += 50
    if (lastProductId && product.id === lastProductId) score += 3
    if (normalizedCrop && product.crops?.some((crop) => normalizeSearchText(crop).includes(normalizedCrop))) {
      score += 1
    }
    return { product, score }
  })
    .sort((left, right) => right.score - left.score)
    .slice(0, 4)
    .map((entry) => entry.product)
}
