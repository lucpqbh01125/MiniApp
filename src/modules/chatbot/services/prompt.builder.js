import { CHAT_ROLES, LOYALTY_RULES, STORE_INFO } from '@/constants'
import { PRODUCTS_MOCK } from '@/mocks/catalog.mock'
import {
  availablePoints,
  chatbotState,
  completedMissionsCount,
  memberState,
  pendingPoints,
} from '@/stores'
import { formatCurrency, getShortName } from '@/utils'
import { selectRelevantProducts } from './matcher'

/** Xây dựng system prompt gọn nhẹ nhưng giàu ngữ cảnh hồ sơ & sản phẩm liên quan */
export function buildCompactSystemPrompt(userText, explicitProduct = null) {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const shortCatalog = PRODUCTS_MOCK.map(
    (product) => `- ${product.name} [${product.category}] (${product.crops?.join('/') || 'Đa dụng'}): ${product.short}`,
  ).join('\n')

  const relevantProducts = selectRelevantProducts(userText, {
    explicitProduct,
    lastProductId: chatbotState.lastProductId,
    userCrop: memberState.farm.crop || '',
  })

  const deepDossiers = relevantProducts
    .map((product) => {
      const guide = product.aiGuide || {}
      return [
        `[${product.name}] (${product.category})`,
        guide.benefits ? `CD: ${guide.benefits}` : null,
        guide.stage ? `GD: ${guide.stage}` : null,
        guide.dosage ? `Liều: ${guide.dosage}` : null,
        guide.compatibility ? `Phối trộn: ${guide.compatibility}` : null,
        guide.safety ? `An toàn: ${guide.safety}` : null,
      ]
        .filter(Boolean)
        .join(' | ')
    })
    .join('\n')

  const pointUnitText = formatCurrency(LOYALTY_RULES.spendPerPoint)

  return [
    `Bạn là Trợ lý AI siêu nhanh, linh hoạt, nhí nhảnh và thân thiện của "${STORE_INFO.name}". Xưng "em", gọi khách là "${shortName}".`,
    'PHONG CÁCH BẮT BUỘC:',
    '1. Nhắn gì cũng trả lời duyên dáng được (từ nông nghiệp, vật tư, điểm thưởng đến chuyện đời thường, thời tiết, đố vui, tâm sự). KHÔNG BAO GIỜ từ chối cứng nhắc.',
    '2. Nhanh gọn súc tích (2–4 câu hoặc 3–4 ý ngắn, tối đa ~110 từ), dùng emoji tự nhiên vừa phải, không dùng dấu sao markdown (**).',
    '3. TUYỆT ĐỐI KHÔNG lặp lại câu mở đầu, cấu trúc hay từ ngữ đã dùng ở các lượt trước.',
    '4. LUÔN kết thúc bằng 1 câu hỏi gợi mở ngắn gọn, tự nhiên để kéo cuộc trò chuyện tiếp tục.',
    `Hồ sơ khách: ${memberState.user.name}, vườn ${memberState.farm.crop} ${memberState.farm.area}ha (${memberState.farm.province}), ${availablePoints.value}đ khả dụng, ${pendingPoints.value}đ chờ, NV ${completedMissionsCount.value}/${memberState.missions.length}, mã QR ${memberState.referral.code}. Quy tắc: ${pointUnitText} = 1 điểm theo hóa đơn.`,
    `Kho ${PRODUCTS_MOCK.length} SP (không niêm yết giá bán):`,
    shortCatalog,
    'Chi tiết SP liên quan:',
    deepDossiers,
    'Lưu ý thuốc BVTV: luôn nhắc nguyên tắc 4 ĐÚNG & gợi ý gửi ảnh Báo cáo tình trạng cây.',
  ].join('\n')
}

/** Chuẩn hóa lịch sử hội thoại gửi lên Gemini (đảm bảo luôn kết thúc bằng lượt user hiện tại) */
export function buildConversationContents(userText) {
  const recentHistory = chatbotState.messages
    .slice(-8)
    .filter((message) => message.id !== 'm-welcome' && (typeof message.text === 'string' ? message.text : message.text?.vi))
    .slice(0, -1)
    .map((message) => ({
      role: message.role === CHAT_ROLES.USER ? 'user' : 'model',
      parts: [{ text: typeof message.text === 'string' ? message.text : message.text.vi }],
    }))

  // Nếu lịch sử mở đầu bằng lượt 'model' (vd tin nhắn proactive), bỏ phần đầu để giữ cấu trúc user -> model chuẩn Gemini
  while (recentHistory.length > 0 && recentHistory[0].role === 'model') {
    recentHistory.shift()
  }

  return [...recentHistory, { role: 'user', parts: [{ text: userText }] }]
}
