/**
 * Hằng số vai trò hội thoại và các câu hỏi gợi ý nhanh của Trợ lý AI.
 */

/** Vai trò người gửi tin nhắn trong khung chat */
export const CHAT_ROLES = Object.freeze({
  BOT: 'bot', // Tin nhắn từ trợ lý AI
  USER: 'user', // Tin nhắn từ người dùng
})

/** Trạng thái gửi/nhận tin nhắn của người dùng */
export const CHAT_MESSAGE_STATUS = Object.freeze({
  SENT: 'sent',
  RECEIVED: 'received',
})

/** Chủ đề ngữ cảnh hội thoại gần nhất */
export const CHAT_TOPICS = Object.freeze({
  PRODUCT_DETAIL: 'product_detail',
})

/** Danh sách chip câu hỏi gợi ý nhanh phía trên ô nhập tin nhắn */
export const CHAT_QUICK_PROMPTS = Object.freeze([
  { id: 'qp-points', labelKey: 'chatbot.qpPoints' }, // Hỏi điểm & ưu đãi
  { id: 'qp-missions', labelKey: 'chatbot.qpMissions' }, // Hỏi cách làm nhiệm vụ
  { id: 'qp-qr', labelKey: 'chatbot.qpQr' }, // Hỏi cách quét mã QR giới thiệu
  { id: 'qp-durian', labelKey: 'chatbot.qpDurian' }, // Hỏi phân bón cho sầu riêng
  { id: 'qp-yellow', labelKey: 'chatbot.qpYellow' }, // Hỏi cây bị vàng lá / đốm lá
  { id: 'qp-events', labelKey: 'chatbot.qpEvents' }, // Hỏi lịch hội thảo sắp tới
])
