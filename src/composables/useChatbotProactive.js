import { onBeforeUnmount, onMounted, watch } from 'vue'
import { CHAT_ROLES, LOYALTY_RULES, MISSION_RULES, ROUTE_PATHS, STORAGE_KEYS, UI_TIMING } from '@/constants'
import {
  activeUserId,
  activeVouchersCount,
  appendChatMessage,
  availablePoints,
  chatbotState,
  completedMissionsCount,
  memberState,
} from '@/stores'
import { playChime, showBrowserNotification } from '@/infra'
import { getShortName, safeStorageGet, safeStorageSet } from '@/utils'

/**
 * Proactive Chatbot Check-in Engine with exponential backoff (1m -> 2m -> 4m -> 8m -> 16m...):
 * - NEVER repeats messages across open/close cycles or F5 reloads (persisted usedIds per user).
 * - If the user has NOT replied to the previous proactive ping, gently & briefly nods to it
 *   before asking a completely different fresh question.
 * - Accumulates unreadCount (1, 2, 3, 4...) when chat is closed + plays Web Audio chime.
 */
const BASE_DELAY_MS = UI_TIMING.proactiveChatBaseDelayMs
const MAX_DELAY_MS = UI_TIMING.proactiveChatMaxDelayMs

function storageKeyFor(userId) {
  return `${STORAGE_KEYS.chatbotPrefix}proactive-${userId}`
}

function loadHistory(userId) {
  const saved = safeStorageGet(storageKeyFor(userId))
  if (saved && typeof saved === 'object') {
    return {
      usedIds: Array.isArray(saved.usedIds) ? saved.usedIds : [],
      lastId: saved.lastId || '',
    }
  }
  return { usedIds: [], lastId: '' }
}

function saveHistory(userId, history) {
  safeStorageSet(storageKeyFor(userId), history)
}

function buildProactivePool() {
  const memberName = getShortName(memberState.user.name || 'bạn')
  const cropName = memberState.farm.crop || 'vườn nhà'
  const farmAreaHa = memberState.farm.area || 2
  const provinceName = memberState.farm.province || ''
  const completedCount = completedMissionsCount.value
  const totalMissions = memberState.missions.length
  const availableBalance = availablePoints.value
  const activeVouchers = activeVouchersCount.value
  const referralCode = memberState.referral.code
  const checkinPoints = LOYALTY_RULES.dailyCheckinPoints
  const newsReadPoints = LOYALTY_RULES.newsReadRewardPoints
  const newsReadSeconds = LOYALTY_RULES.newsReadDurationSeconds
  const standardReviewPoints = LOYALTY_RULES.standardReviewPoints
  const newProductReviewPoints = LOYALTY_RULES.newProductReviewPoints
  const cropReportPoints = LOYALTY_RULES.cropReportPoints
  const joinEventMissionPoints = MISSION_RULES.joinEvent.rewardPoints
  const promoBonusPoints = LOYALTY_RULES.promoProductBonusPoints
  const preOrderPoints = LOYALTY_RULES.preOrderBonusPoints

  return [
    {
      id: 'pr-crop-check',
      shortTopic: { vi: `tình hình vườn ${cropName}`, en: `your ${cropName} farm` },
      text: {
        vi: `${memberName} ơi, vườn ${cropName}${provinceName ? ` ở ${provinceName}` : ''} hôm nay phát triển ổn chứ? Cần em gợi ý phân bón đúng giai đoạn cứ nhắn nhé!`,
        en: `Hi ${memberName}, how is your ${cropName} farm doing today? Let me know if you need stage-based fertilizer tips!`,
      },
      actions: [{ labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' }],
    },
    {
      id: 'pr-daily-checkin',
      shortTopic: { vi: `điểm danh nhận +${checkinPoints}đ`, en: `+${checkinPoints} pt daily check-in` },
      text: {
        vi: `Hôm nay ${memberName} đã chấm điểm danh nhận +${checkinPoints} điểm chưa? Hiện bạn đã xong ${completedCount}/${totalMissions} nhiệm vụ rồi đó!`,
        en: `Have you claimed today's +${checkinPoints} pt check-in yet, ${memberName}? You're at ${completedCount}/${totalMissions} missions!`,
      },
      actions: [{ labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' }],
    },
    {
      id: 'pr-read-news',
      shortTopic: { vi: `đọc tin ${newsReadSeconds} giây nhận +${newsReadPoints}đ`, en: `${newsReadSeconds}s reading rewards` },
      text: {
        vi: `Có bài hướng dẫn chăm vườn sau mưa khá hay — ${memberName} mở đọc ${newsReadSeconds} giây là tự cộng +${newsReadPoints} điểm khả dụng luôn đó!`,
        en: `We have a handy post-rain care guide — read for ${newsReadSeconds}s to earn +${newsReadPoints} available points automatically!`,
      },
      actions: [{ labelKey: 'chatbot.actNews', to: `${ROUTE_PATHS.NEWS}/sau-dot-mua`, icon: 'book' }],
    },
    {
      id: 'pr-review-bonus',
      shortTopic: { vi: 'đánh giá sản phẩm nhận điểm', en: 'product review points' },
      text: {
        vi: `${memberName} đã dùng thử vật tư nào của Nông Dược HAI chưa? Viết vài dòng đánh giá thực tế là được cộng ngay +${standardReviewPoints} đến +${newProductReviewPoints} điểm khả dụng nhé!`,
        en: `Tried any Nông Dược HAI supply lately, ${memberName}? Share a real review to earn +${standardReviewPoints} to +${newProductReviewPoints} available points!`,
      },
      actions: [{ labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.REVIEWS, icon: 'star' }],
    },
    {
      id: 'pr-points-voucher',
      shortTopic: { vi: 'đổi ưu đãi bằng điểm', en: 'redeeming rewards' },
      text: {
        vi: `Ví của ${memberName} đang có ${availableBalance} điểm khả dụng và ${activeVouchers} voucher hiệu lực. Bạn có muốn xem quà nào đổi được ngay không?`,
        en: `You have ${availableBalance} available pts and ${activeVouchers} active voucher(s). Want to check what rewards you can redeem?`,
      },
      actions: [{ labelKey: 'chatbot.actVouchers', to: ROUTE_PATHS.VOUCHERS, icon: 'gift' }],
    },
    {
      id: 'pr-trichoderma',
      shortTopic: { vi: 'ủ phân với nấm Trichoderma', en: 'Trichoderma composting' },
      text: {
        vi: `Đất vườn ${cropName} ${farmAreaHa} ha của ${memberName} có cần cải tạo độ tơi xốp không? Em có công thức ủ phân hữu cơ cùng Trichoderma rất dễ làm!`,
        en: `Looking to boost soil health on your ${farmAreaHa} ha ${cropName} farm? Ask me for our Trichoderma compost ratio!`,
      },
      actions: [{ labelKey: 'chatbot.actNews', to: `${ROUTE_PATHS.NEWS}/u-phan-trichoderma`, icon: 'book' }],
    },
    {
      id: 'pr-leaf-symptoms',
      shortTopic: { vi: 'kiểm tra dấu hiệu lá cây', en: 'checking leaf symptoms' },
      text: {
        vi: `Thời tiết dạo này ẩm, nếu ${memberName} thấy lá có vết đốm hay vàng rễ thì gửi ảnh qua mục Hỏi kỹ thuật (+${cropReportPoints}đ) để kỹ sư xem giúp trước khi phun nhé.`,
        en: `Humid weather lately — if you spot leaf yellowing or spots, send photos via Ask Technician (+${cropReportPoints} pts) before spraying.`,
      },
      actions: [{ labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' }],
    },
    {
      id: 'pr-qr-referral',
      shortTopic: { vi: 'chia sẻ mã QR giới thiệu', en: 'sharing your referral QR' },
      text: {
        vi: `${memberName} biết chưa: đưa mã QR ${referralCode} cho nhà vườn quen quét hoặc bạn quét mã của họ đều nhận thưởng điểm ngay!`,
        en: `Did you know? Sharing your QR code ${referralCode} or scanning a fellow grower's code unlocks bonus points!`,
      },
      actions: [{ labelKey: 'chatbot.actAccount', to: ROUTE_PATHS.ACCOUNT, icon: 'qr' }],
    },
    {
      id: 'pr-workshops',
      shortTopic: { vi: 'lịch hội thảo nhà vườn', en: 'upcoming grower workshops' },
      text: {
        vi: `Tháng này Nông Dược HAI có lịch hội thảo kỹ thuật thực tế — đăng ký trước giúp hoàn thành nhiệm vụ +${joinEventMissionPoints}đ và nhận thêm quà check-in đó ${memberName}!`,
        en: `Nông Dược HAI has upcoming field workshops this month — register to unlock +${joinEventMissionPoints} mission pts and check-in perks!`,
      },
      actions: [{ labelKey: 'chatbot.actEvents', to: ROUTE_PATHS.EVENTS, icon: 'calendar' }],
    },
    {
      id: 'pr-organic-vs-npk',
      shortTopic: { vi: 'phối hợp hữu cơ và NPK', en: 'combining organic & NPK' },
      text: {
        vi: `Bạn có muốn em so sánh nhanh giữa Phân hữu cơ vi sinh HAI Bio-Humic (+${promoBonusPoints}đ/bao) và NPK 16-16-8+TE xem loại nào hợp với đợt bón tới của vườn ${cropName} không?`,
        en: `Want a quick comparison between HAI Bio-Humic Organic and NPK 16-16-8+TE for your next ${cropName} feeding?`,
      },
      actions: [{ labelKey: 'chatbot.actOrganic', to: `${ROUTE_PATHS.PRODUCTS}/huu-co-a`, icon: 'sprout' }],
    },
    {
      id: 'pr-kali-fruiting',
      shortTopic: { vi: 'dưỡng trái bằng Kali trắng', en: 'fruit-filling with White Potassium' },
      text: {
        vi: `Nếu vườn đang chuẩn bị vào giai đoạn nuôi trái hoặc vô gạo, ${memberName} có thể hỏi em về dòng Kali trắng không Clo (đang ưu đãi ×2 điểm mùa vụ) nhé!`,
        en: `Entering fruit-fill or grain-fill stage? Ask me about chlorine-free White Potassium (2× seasonal points)!`,
      },
      actions: [{ labelKey: 'chatbot.actProducts', to: `${ROUTE_PATHS.PRODUCTS}/kali-trang`, icon: 'grid' }],
    },
    {
      id: 'pr-rice-preseed',
      shortTopic: { vi: 'đặt trước giống lúa Đông Xuân', en: 'Winter-Spring rice pre-order' },
      text: {
        vi: `Vụ Đông Xuân đang mở đăng ký đặt trước giống lúa xác nhận (tặng thêm +${preOrderPoints}đ khi nhận hàng) — ${memberName} hoặc người quen cần giữ suất thì hỏi em cách đăng ký nhé!`,
        en: `Winter-Spring certified rice seed pre-orders are open (+${preOrderPoints} bonus pts on pickup) — ask me how to reserve!`,
      },
      actions: [{ labelKey: 'chatbot.actNews', to: `${ROUTE_PATHS.NEWS}/dat-truoc-dong-xuan`, icon: 'book' }],
    },
    {
      id: 'pr-bioproduct-new',
      shortTopic: { vi: 'trải nghiệm Chế phẩm rong biển HAI Root-Boost', en: 'trying HAI Root-Boost Seaweed' },
      text: {
        vi: `Nông Dược HAI vừa có Chế phẩm rong biển HAI Root-Boost chuyên dưỡng rễ cám (đánh giá kèm ảnh vườn thưởng +${newProductReviewPoints}đ). ${memberName} muốn xem chi tiết công dụng không?`,
        en: `Check out our new HAI Root-Boost Seaweed for feeder root health (+${newProductReviewPoints} pts for photo reviews). Want full details?`,
      },
      actions: [{ labelKey: 'chatbot.actProducts', to: `${ROUTE_PATHS.PRODUCTS}/sinh-hoc-x`, icon: 'sprout' }],
    },
    {
      id: 'pr-packaging-green',
      shortTopic: { vi: 'thu gom vỏ bao bì đổi điểm xanh', en: 'packaging recycling points' },
      text: {
        vi: `Sau mỗi đợt phun chăm vườn, ${memberName} nhớ súc rửa sạch vỏ bao bì mang về quầy Nông Dược HAI để vừa sạch vườn vừa tích thêm điểm xanh nhé!`,
        en: `After spraying, rinse and drop off empty containers at Nông Dược HAI to keep fields clean and earn green points!`,
      },
      actions: [{ labelKey: 'chatbot.actNews', to: `${ROUTE_PATHS.NEWS}/bao-bi-thuoc`, icon: 'book' }],
    },
  ]
}

const REMINDER_PREFIXES = [
  {
    vi: (topic) => `Chắc bạn đang bận chưa kịp xem tin trước về ${topic}. Sẵn tiện, `,
    en: (topic) => `Looks like you missed my earlier note on ${topic}. Meanwhile, `,
  },
  {
    vi: (topic) => `Lúc nào rảnh bạn xem lại gợi ý về ${topic} nhé — còn bây giờ em nhắn thêm ý mới: `,
    en: (topic) => `Whenever you're free, check my earlier tip on ${topic} — here's a fresh idea: `,
  },
  {
    vi: (topic) => `Em nhắc nhẹ xíu tin trước (${topic}) vẫn ở trên nhé. Ngoài ra, `,
    en: (topic) => `Quick nudge on ${topic} above — also, `,
  },
]

function lowercaseFirst(str) {
  if (!str) return ''
  // Keep proper names / acronyms uppercase, lowercase ordinary Vietnamese starter words
  const keepUpper = /^(Nông|Hôm|Tháng|Vụ|Nếu|Có|Đất|Ví|Thời|Bạn|Sau|Lúc|Em)/
  if (!keepUpper.test(str)) return str
  return str.charAt(0).toLowerCase() + str.slice(1)
}

export function useChatbotProactive() {
  let timer = null
  let step = 0
  let reminderCursor = 0

  function clear() {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  function pickFreshMessage() {
    const userId = activeUserId.value
    const history = loadHistory(userId)
    const pool = buildProactivePool()

    // Collect every proactiveId already visible in current chat messages + persisted history
    const inChatIds = new Set(chatbotState.messages.map((m) => m.proactiveId).filter(Boolean))
    const usedSet = new Set([...history.usedIds, ...inChatIds])

    let candidates = pool.filter((item) => !usedSet.has(item.id) && item.id !== history.lastId)

    // Only reset cycle after ALL 14 distinct templates have been shown, excluding the last 3 used
    if (!candidates.length) {
      const recent3 = new Set(history.usedIds.slice(-3))
      history.usedIds = []
      candidates = pool.filter((item) => !recent3.has(item.id) && item.id !== history.lastId)
    }

    const picked = candidates[Math.floor(Math.random() * candidates.length)] || pool[0]

    // Check if the previous message in chat was an unanswered proactive prompt
    const lastMsg = chatbotState.messages[chatbotState.messages.length - 1]
    const unansweredPrev = Boolean(lastMsg && lastMsg.role === CHAT_ROLES.BOT && lastMsg.proactiveId)

    let viText = picked.text.vi
    let enText = picked.text.en

    if (unansweredPrev && lastMsg.shortTopic) {
      const prefix = REMINDER_PREFIXES[reminderCursor % REMINDER_PREFIXES.length]
      reminderCursor += 1
      viText = `${prefix.vi(lastMsg.shortTopic.vi)}${lowercaseFirst(viText)}`
      enText = `${prefix.en(lastMsg.shortTopic.en)}${enText}`
    }

    history.usedIds.push(picked.id)
    history.lastId = picked.id
    saveHistory(userId, history)

    return {
      proactiveId: picked.id,
      shortTopic: picked.shortTopic,
      text: { vi: viText, en: enText },
      actions: picked.actions,
    }
  }

  function scheduleNext() {
    clear()
    if (chatbotState.open) return
    if (typeof document !== 'undefined' && document.hidden) return

    // Exponential backoff: 1m -> 2m -> 4m -> 8m -> 16m -> 32m -> 60m
    const delay = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** step)

    timer = setTimeout(() => {
      if (chatbotState.open || (typeof document !== 'undefined' && document.hidden)) return
      const payload = pickFreshMessage()
      appendChatMessage({
        role: CHAT_ROLES.BOT,
        ...payload,
      })
      chatbotState.unreadCount += 1
      playChime('chat')
      showBrowserNotification({
        title: { vi: 'Trợ lý Nông Dược HAI', en: 'Nông Dược HAI Assistant' },
        body: payload.text,
        tag: `chat-${payload.proactiveId}`,
      })
      step += 1
      scheduleNext()
    }, delay)
  }

  watch(
    () => chatbotState.open,
    (isOpen) => {
      if (isOpen) {
        clear()
        // Reset timing cadence only — history stays persisted so prompts NEVER repeat!
        step = 0
      } else {
        scheduleNext()
      }
    },
  )

  function onVisibility() {
    if (document.hidden) clear()
    else scheduleNext()
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibility)
    scheduleNext()
  })

  onBeforeUnmount(() => {
    clear()
    document.removeEventListener('visibilitychange', onVisibility)
  })
}
