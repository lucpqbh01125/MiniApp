import { CHAT_TOPICS, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { PRODUCTS_MOCK } from '@/mocks/catalog.mock'
import { normalizeSearchText } from '@/utils'
import { findMatchedProduct, FOLLOWUP_PATTERN } from '../matcher'

const PRODUCT_FOLLOWUP_PATTERN = /\b(lieu|pha|phoi tron|an toan|gia|cach dung)\b/

export function formatProductConsultation(product, rawQuery, context) {
  const { shortName, crop, pickFresh } = context
  const guide = product.aiGuide || {}
  const normalizedQuery = normalizeSearchText(rawQuery)
  const specsSummary = (product.specs || [])
    .slice(0, 3)
    .map(([label, value]) => `${label}: ${value}`)
    .join(' · ')

  const actions = [
    { labelKey: 'chatbot.actProducts', to: `${ROUTE_PATHS.PRODUCTS}/${product.id}`, icon: 'grid' },
    product.category === 'Thuốc BVTV'
      ? { labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' }
      : { labelKey: 'chatbot.actAbout', to: ROUTE_PATHS.ABOUT, icon: 'store' },
  ]

  if (/\b(lieu|pha|bao nhieu|cach dung|phun|bon|tuoi)\b/.test(normalizedQuery) && (guide.dosage || guide.usage)) {
    const lead = pickFresh('prod_dose_lead', [
      `Liều chuẩn cho ${product.name} đây nha ${shortName} 🎯:`,
      `Ghi nhanh công thức dùng ${product.name} nè ${shortName} ✨:`,
      `Dùng ${product.name} đúng liều là cây mê liền ${shortName} ơi 🌱:`,
    ])
    const ask = pickFresh('prod_dose_ask', [
      `Vườn ${crop} nhà ${shortName} rộng cỡ mấy sào/hecta để em chia liều theo phuy cho gọn?`,
      `${shortName} định phun bằng bình 16L hay pha phuy 200L để em tính chuẩn từng ml nha?`,
      `Cây nhà ${shortName} đang ở giai đoạn lá non hay nuôi trái thế ạ?`,
    ])
    return {
      text: {
        vi: `${lead}\n• Liều tham khảo: ${guide.dosage || 'Theo hướng dẫn nhãn'}\n• Cách dùng: ${guide.usage || 'Pha đều, dùng sáng sớm hoặc chiều mát'}\n• Lưu ý phối trộn: ${guide.compatibility || 'Ưu tiên test lượng nhỏ trước khi pha chung'}\n\n${ask}`,
        en: `Quick dosage for ${product.name}:\n• Dosage: ${guide.dosage || 'Per label'}\n• How to use: ${guide.usage || 'Apply early morning or late afternoon'}\n\nWhat growth stage is your ${crop} in right now?`,
      },
      actions,
    }
  }

  if (/\b(phoi tron|pha chung|ket hop|ky|dung chung)\b/.test(normalizedQuery) && guide.compatibility) {
    const ask = pickFresh('prod_mix_ask', [
      `${shortName} đang tính pha chung với dòng phân hay thuốc nào nữa kể em nghe để em check giùm liền?`,
      `Vườn ${shortName} gần đây có mới đánh gốc đồng hay thuốc nấm hóa học không nè?`,
    ])
    return {
      text: {
        vi: `Chuyện phối trộn ${product.name} phải kỹ xíu nha ${shortName} 😉:\n• ${guide.compatibility}\n• Mẹo nhỏ: ${guide.faq || guide.safety}\n\n${ask}`,
        en: `Mixing guide for ${product.name}:\n• ${guide.compatibility}\n\nWhich other product are you planning to tank-mix with it?`,
      },
      actions,
    }
  }

  const opener = pickFresh(`prod_open_${product.id}`, [
    `Chọn trúng "chân ái" rồi đó ${shortName} ơi! 🌱 Đây là tóm gọn siêu nhanh về ${product.name}:`,
    `Em kéo hồ sơ ${product.name} ra ngay cho ${shortName} xem nè ✨:`,
    `${product.name} đang được nhiều nhà vườn chuộng lắm nha ${shortName} 😄:`,
  ])

  const closingAsk = pickFresh('prod_close_ask', [
    `${shortName} muốn em tính liều pha theo bình 16L/phuy 200L hay xem cách phối trộn với phân khác không?`,
    `Vườn ${crop} nhà ${shortName} hiện đang ở giai đoạn nào để em canh thời điểm dùng chuẩn nhất nè?`,
    `${shortName} có cần em so sánh nhanh em này với dòng sản phẩm khác trong kho không?`,
    `Nghe hợp ý chưa ${shortName} — hay muốn em bật mí thêm mẹo dùng tiết kiệm hơn nữa?`,
  ])

  const viLines = [
    opener,
    `• Điểm mạnh: ${guide.benefits || product.short}`,
    specsSummary ? `• Thông số: ${specsSummary}` : null,
    guide.stage ? `• Lúc dùng đẹp nhất: ${guide.stage}` : null,
    guide.dosage ? `• Liều tham khảo: ${guide.dosage}` : null,
    product.category === 'Thuốc BVTV'
      ? '• Nhắc nhẹ: Dùng đúng nguyên tắc 4 ĐÚNG & đảm bảo cách ly nha!'
      : guide.reward
        ? `• Ưu đãi điểm: ${guide.reward}`
        : null,
    '',
    closingAsk,
  ]
    .filter((line) => line !== null)
    .join('\n')

  const enLines = [
    `Here is the quick scoop on ${product.name} 🌱:`,
    `• Benefits: ${guide.benefits || product.short}`,
    guide.stage ? `• Best stage: ${guide.stage}` : null,
    guide.dosage ? `• Dosage: ${guide.dosage}` : null,
    '',
    `Want me to calculate exact tank dosage or mixing tips for your ${crop}? (${STORE_INFO.name})`,
  ]
    .filter((line) => line !== null)
    .join('\n')

  return { text: { vi: viLines, en: enLines }, actions }
}

export const productStrategy = {
  id: 'product',
  handle(context) {
    const matchedProduct = context.explicitProduct || findMatchedProduct(context.normalizedQuery)
    if (matchedProduct) {
      context.state.clearRiddle()
      context.chatState.lastTopic = CHAT_TOPICS.PRODUCT_DETAIL
      context.chatState.lastProductId = matchedProduct.id
      return formatProductConsultation(matchedProduct, context.rawInput, context)
    }

    if (
      context.chatState.lastTopic === CHAT_TOPICS.PRODUCT_DETAIL &&
      context.chatState.lastProductId &&
      (FOLLOWUP_PATTERN.test(context.normalizedQuery) || PRODUCT_FOLLOWUP_PATTERN.test(context.normalizedQuery))
    ) {
      const previousProduct = PRODUCTS_MOCK.find((product) => product.id === context.chatState.lastProductId)
      if (previousProduct?.aiGuide) {
        return formatProductConsultation(previousProduct, context.rawInput, context)
      }
    }

    return null
  },
}
