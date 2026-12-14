import { chatbotState, memberState } from '@/stores'
import { getShortName, normalizeSearchText } from '@/utils'
import { createReplyDeck } from './deck.util'
import { createDefaultChatbotStrategies } from './strategies'

const replyDeck = createReplyDeck()
let pendingRiddleAnswer = null

const responderState = {
  getPendingRiddle: () => pendingRiddleAnswer,
  setPendingRiddle: (answer) => {
    pendingRiddleAnswer = answer
  },
  clearRiddle: () => {
    pendingRiddleAnswer = null
  },
}

export function resetLocalResponderState() {
  pendingRiddleAnswer = null
  replyDeck.clear()
}

function pickFresh(poolKey, variants) {
  return replyDeck.pick(poolKey, variants)
}

function buildDynamicCatchAll(rawInput, context) {
  const { shortName, crop } = context
  const trimmedInput = String(rawInput || '').trim()
  const chars = Array.from(trimmedInput)
  const cleanSnippet = chars.slice(0, 60).join('')
  const quoted = chars.length > 60 ? `${cleanSnippet}…` : cleanSnippet

  const vi = pickFresh('catchall_dynamic', [
    `Ồ, chủ đề "${quoted}" nghe hay ho ghê nha ${shortName} 😄! Em ghi nhận liền — nếu xoay quanh chuyện chăm vườn ${crop}, phân thuốc hay mẹo dùng app thì em trả lời trong 1 nốt nhạc. Ý cụ thể của ${shortName} về chuyện này là gì kể thêm em nghe với?`,
    `Haha ${shortName} hỏi câu "${quoted}" làm em tò mò theo luôn á ✨! Bạn muốn em gợi ý theo hướng đời sống vui vẻ, hay liên hệ tới chuyện chăm cây & tích điểm nhà Nông Dược HAI nè?`,
    `Nghe "${quoted}" thú vị đó ${shortName} 😉! Em có thể nói chuyện đủ thứ từ tâm sự, đố vui, tính nhẩm nhanh cho tới tư vấn 16 loại vật tư nông nghiệp luôn. ${shortName} đang muốn tìm đáp án nhanh hay thích tám sâu thêm về chuyện này?`,
    `Chà chà, "${quoted}" đúng gu câu hỏi mở luôn ${shortName} ơi 🌱! Nói nhỏ em nghe xem điều bạn đang băn khoăn nhất lúc này là gì để em tư vấn trúng phóc không trật phát nào nha?`,
    `Bắt được tín hiệu "${quoted}" từ ${shortName} rồi nè ⚡! Chuyện này bạn muốn giải quyết gấp hay chỉ đang hỏi dạo chơi cho vui — bật mí thêm 1 câu nữa để em tung chiêu chuẩn ý bạn nha?`,
    `U là trời, câu "${quoted}" nghe mới lạ thiệt nha ${shortName} 😆! Nếu là về cây trồng/vật tư thì bạn nhắn thêm tên cây hoặc tình trạng lá/rễ, còn nếu muốn giải trí thì nhắn "đố vui" em chiều tới bến — bạn chọn hướng nào nè?`,
  ])

  const en = pickFresh('catchall_dynamic_en', [
    `Ooh "${quoted}" sounds interesting ${shortName} 😄! Tell me a tiny bit more about what you're looking for so I can give you the sharpest answer?`,
    `Got your note on "${quoted}" ${shortName} ✨! Are you thinking about farm care, loyalty perks, or just chatting for fun?`,
  ])

  return { text: { vi, en }, actions: [] }
}

const defaultStrategies = createDefaultChatbotStrategies()

/**
 * Bộ điều phối trả lời nội bộ theo Strategy Pipeline (OCP):
 * Dễ dàng tiêm danh sách strategies tùy biến khi mở rộng hoặc viết unit test.
 */
export function buildLocalBotReply(rawInput, explicitProduct = null, strategies = defaultStrategies) {
  const context = {
    rawInput,
    normalizedQuery: normalizeSearchText(rawInput),
    explicitProduct,
    shortName: getShortName(memberState.user.name || 'bạn'),
    crop: memberState.farm.crop || 'vườn nhà',
    province: memberState.farm.province || 'chỗ bạn',
    chatState: chatbotState,
    state: responderState,
    pickFresh,
  }

  for (const strategy of strategies) {
    const reply = strategy.handle(context)
    if (reply) return reply
  }

  return buildDynamicCatchAll(rawInput, context)
}
