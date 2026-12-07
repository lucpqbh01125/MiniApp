import { watch } from 'vue'
import {
  APP_LIMITS,
  CHAT_ROLES,
  ENV_CONFIG,
  LOYALTY_RULES,
  MISSION_RULES,
  ROUTE_PATHS,
  STORE_INFO,
  UI_TIMING,
} from '@/constants'
import { PRODUCTS_MOCK } from '@/mocks/catalog.mock'
import {
  activeUserId,
  activeVouchersCount,
  appendChatMessage,
  availablePoints,
  chatbotState,
  completedMissionsCount,
  currentTier,
  memberState,
  pendingPoints,
  resetChatConversation,
} from '@/stores'
import { getShortName, normalizeSearchText, playChime } from '@/utils'
import { eventService } from './event.service'
import { wait } from './http.client'

const normalizeText = normalizeSearchText

/* ---------- Anti-Repetition Shuffled Deck Engine ---------- */
const poolDecks = new Map()
const recentReplyHistory = []
let pendingRiddleAnswer = null
let chatSessionId = 0

watch(activeUserId, () => {
  chatSessionId += 1
  chatbotState.typing = false
})

function pickFresh(poolKey, variants) {
  if (!Array.isArray(variants) || variants.length === 0) return ''
  if (variants.length === 1) return variants[0]

  let deck = poolDecks.get(poolKey)
  if (!deck || deck.length === 0) {
    deck = variants.map((_, idx) => idx)
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    const lastIdx = poolDecks.get(`${poolKey}__last`)
    if (deck.length > 1 && deck[0] === lastIdx) {
      ;[deck[0], deck[1]] = [deck[1], deck[0]]
    }
  }

  const chosenIdx = deck.shift()
  poolDecks.set(poolKey, deck)
  poolDecks.set(`${poolKey}__last`, chosenIdx)
  return variants[chosenIdx]
}

function recordReply(text) {
  if (!text) return
  recentReplyHistory.push(text)
  if (recentReplyHistory.length > APP_LIMITS.maxRecentBotRepliesMemory) recentReplyHistory.shift()
}

function getTimeGreetingVi() {
  const h = new Date().getHours()
  if (h >= 5 && h < 11) return 'buổi sáng mát lành'
  if (h >= 11 && h < 14) return 'buổi trưa'
  if (h >= 14 && h < 18) return 'buổi chiều'
  if (h >= 18 && h < 22) return 'buổi tối'
  return 'đêm khuya'
}

const FOLLOWUP_PATTERN =
  /^(cu the hon|chi tiet hon|chi tiet|them thong tin|ro hon|vi du|tai sao|lam sao|bao nhieu|the nao|tiep di|con gi nua|cach dung|lieu luong|an toan|phoi tron|ke tiep|nua di|them di|more|details|how|why|example)\b/

const PRODUCT_KEYWORDS = {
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
}

function scoreProductMatch(prod, normalizedQuery) {
  let score = 0
  const normName = normalizeText(prod.name)
  if (normalizedQuery.includes(normName) || normalizedQuery.includes(prod.id)) score += 10
  const keys = PRODUCT_KEYWORDS[prod.id] || []
  for (const k of keys) {
    if (normalizedQuery.includes(k)) score += 5
  }
  const normCat = normalizeText(prod.category)
  if (normalizedQuery.includes(normCat)) score += 2
  for (const crop of prod.crops || []) {
    if (normalizedQuery.includes(normalizeText(crop))) score += 2
  }
  return score
}

function findMatchedProduct(normalizedQuery) {
  let best = null
  let bestScore = 0
  for (const prod of PRODUCTS_MOCK) {
    const sc = scoreProductMatch(prod, normalizedQuery)
    if (sc >= 5 && sc > bestScore) {
      bestScore = sc
      best = prod
    }
  }
  return best
}

function selectRelevantProducts(rawQuery, explicitProduct = null) {
  const q = normalizeText(rawQuery)
  const userCrop = normalizeText(memberState.farm.crop || '')
  return PRODUCTS_MOCK.map((p) => {
    let sc = scoreProductMatch(p, q)
    if (explicitProduct && p.id === explicitProduct.id) sc += 50
    if (chatbotState.lastProductId && p.id === chatbotState.lastProductId) sc += 3
    if (userCrop && p.crops?.some((c) => normalizeText(c).includes(userCrop))) sc += 1
    return { p, sc }
  })
    .sort((a, b) => b.sc - a.sc)
    .slice(0, 4)
    .map((x) => x.p)
}

function formatProductConsultation(product, rawQuery = '') {
  const g = product.aiGuide || {}
  const q = normalizeText(rawQuery)
  const shortName = getShortName(memberState.user.name || 'bạn')
  const crop = memberState.farm.crop || 'vườn nhà'
  const specsStr = (product.specs || []).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' · ')

  const actions = [
    { labelKey: 'chatbot.actProducts', to: `${ROUTE_PATHS.PRODUCTS}/${product.id}`, icon: 'grid' },
    product.category === 'Thuốc BVTV'
      ? { labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' }
      : { labelKey: 'chatbot.actAbout', to: ROUTE_PATHS.ABOUT, icon: 'store' },
  ]

  // Aspect-focused instant answers when user asks a specific angle about the product
  if (/\b(lieu|pha|bao nhieu|cach dung|phun|bon|tuoi)\b/.test(q) && (g.dosage || g.usage)) {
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
        vi: `${lead}\n• Liều tham khảo: ${g.dosage || 'Theo hướng dẫn nhãn'}\n• Cách dùng: ${g.usage || 'Pha đều, dùng sáng sớm hoặc chiều mát'}\n• Lưu ý phối trộn: ${g.compatibility || 'Ưu tiên test lượng nhỏ trước khi pha chung'}\n\n${ask}`,
        en: `Quick dosage for ${product.name}:\n• Dosage: ${g.dosage || 'Per label'}\n• How to use: ${g.usage || 'Apply early morning or late afternoon'}\n\nWhat growth stage is your ${crop} in right now?`,
      },
      actions,
    }
  }

  if (/\b(phoi tron|pha chung|ket hop|ky|dung chung)\b/.test(q) && g.compatibility) {
    const ask = pickFresh('prod_mix_ask', [
      `${shortName} đang tính pha chung với dòng phân hay thuốc nào nữa kể em nghe để em check giùm liền?`,
      `Vườn ${shortName} gần đây có mới đánh gốc đồng hay thuốc nấm hóa học không nè?`,
    ])
    return {
      text: {
        vi: `Chuyện phối trộn ${product.name} phải kỹ xíu nha ${shortName} 😉:\n• ${g.compatibility}\n• Mẹo nhỏ: ${g.faq || g.safety}\n\n${ask}`,
        en: `Mixing guide for ${product.name}:\n• ${g.compatibility}\n\nWhich other product are you planning to tank-mix with it?`,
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
    `• Điểm mạnh: ${g.benefits || product.short}`,
    specsStr ? `• Thông số: ${specsStr}` : null,
    g.stage ? `• Lúc dùng đẹp nhất: ${g.stage}` : null,
    g.dosage ? `• Liều tham khảo: ${g.dosage}` : null,
    product.category === 'Thuốc BVTV'
      ? '• Nhắc nhẹ: Dùng đúng nguyên tắc 4 ĐÚNG & đảm bảo cách ly nha!'
      : g.reward
        ? `• Ưu đãi điểm: ${g.reward}`
        : null,
    '',
    closingAsk,
  ]
    .filter((v) => v !== null)
    .join('\n')

  const enLines = [
    `Here is the quick scoop on ${product.name} 🌱:`,
    `• Benefits: ${g.benefits || product.short}`,
    g.stage ? `• Best stage: ${g.stage}` : null,
    g.dosage ? `• Dosage: ${g.dosage}` : null,
    '',
    `Want me to calculate exact tank dosage or mixing tips for your ${crop}?`,
  ]
    .filter((v) => v !== null)
    .join('\n')

  return { text: { vi: viLines, en: enLines }, actions }
}

/* ---------- Real-time Quick Math & Clock Helper ---------- */
function trySolveMath(raw) {
  const cleaned = String(raw || '')
    .toLowerCase()
    .replace(/bằng mấy|bang may|la bao nhieu|là bao nhiêu|\?|=|tính giúp|tinh giup|tính|tinh/g, '')
    .replace(/×|x/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/,/g, '.')
    .trim()

  const match = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)$/)
  if (!match) return null

  const a = Number(match[1])
  const op = match[2]
  const b = Number(match[3])
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null
  if (op === '/' && b === 0) {
    return {
      expr: `${a} ÷ 0`,
      result: null,
      divZero: true,
    }
  }
  let res = 0
  if (op === '+') res = a + b
  else if (op === '-') res = a - b
  else if (op === '*') res = a * b
  else if (op === '/') res = a / b

  const pretty = Number.isInteger(res) ? String(res) : Number(res.toFixed(4)).toString()
  const prettyOp = op === '*' ? '×' : op === '/' ? '÷' : op
  return { expr: `${a} ${prettyOp} ${b}`, result: pretty, divZero: false }
}

const FUN_JOKES_AND_RIDDLES = [
  {
    type: 'riddle',
    vi: 'Đố vui siêu dễ cho {name} nè 😆: Cây gì không có lá, không có cành, cũng chẳng cần tưới nước mà vẫn "mọc" đầy trên đường phố? Đố {name} đoán trúng trong 1 nốt nhạc!',
    answer: 'Cây đèn đường / cây cột điện đó haha 😆! {name} đoán có khớp không, muốn thêm câu đố hóc búa hơn không nè?',
  },
  {
    type: 'riddle',
    vi: 'Thử tài {name} chút nha 😉: Quả gì bên ngoài gai góc dữ dằn, mùi thơm nức cả xóm mà ai ăn được là nghiện luôn? (Gợi ý: ở vườn nhà mình cũng có đó!)',
    answer: 'Chuẩn bài là trái Sầu Riêng chứ còn gì nữa 🌱! Nhà {name} thích ăn Ri6 hay Monthong hơn thế?',
  },
  {
    type: 'joke',
    vi: 'Chuyện vui nhà vườn cho {name} cười xíu nè 😄:\nAnh nông dân hỏi kỹ sư: "Sao vườn em bón phân hoài mà cây vẫn buồn?"\nKỹ sư đáp: "Tại anh quên nói chuyện với nó đó, cây cũng cần tâm sự chớ!"\nMà nói thiệt nha, dạo này vườn nhà {name} có xanh mướt không kể em nghe với?',
  },
  {
    type: 'poem',
    vi: 'Tặng {name} 4 câu thơ cây nhà lá vườn cực mượt nè ✨:\n"Sáng ra thăm luống nắng vàng,\nLá xanh mơn mởn rộn ràng tiếng chim.\nCần phân, cần thuốc cứ tìm,\nTrợ lý nhà HAI trả lời im re!"\nHehe {name} chấm mấy điểm cho trình làm thơ của em? 😆',
  },
  {
    type: 'riddle',
    vi: 'Đố {name} câu này hơi xoắn não nhẹ nha 🤭: Cái gì càng rửa thì lại càng bẩn, mà không rửa thì ăn không ngon? Đoán thử xem nào!',
    answer: 'Là nước đó {name} ơi 😂 (càng rửa đồ thì nước càng đục)! {name} muốn chơi thêm 1 câu nữa hay quay lại chuyện chăm vườn nè?',
  },
]

function buildKnowledgeTopics() {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const avail = availablePoints.value
  const pend = pendingPoints.value
  const tierVi = currentTier.value.code === 'gold' ? 'Vàng' : currentTier.value.code === 'silver' ? 'Bạc' : 'Thành viên'
  const mult = currentTier.value.multiplier || '×1,0'
  const activeVouchers = activeVouchersCount.value
  const totalMissions = memberState.missions.length
  const doneMissions = completedMissionsCount.value
  const pendingMissions = memberState.missions.filter((m) => !m.completed)
  const nextMission = pendingMissions[0]
  const refCode = memberState.referral.code
  const invitedCount = memberState.referral.invited.length
  const crop = memberState.farm.crop || 'Sầu riêng'
  const area = memberState.farm.area || 2
  const province = memberState.farm.province || 'Đắk Lắk'
  const nextEv = eventService.getUpcoming()[0]

  return [
    {
      id: 'points',
      patterns: [/\b(diem|point|hang|tier|voucher|uu dai|doi qua|lich su|kha dung|diem cho|redeem)\b/],
      reply: () => ({
        text: {
          vi: pickFresh('topic_points', [
            `Ting ting! Ví điểm của ${shortName} đang có ${avail} điểm khả dụng và ${pend} điểm chờ (Hạng ${tierVi} · hệ số ${mult}), kèm ${activeVouchers} voucher sẵn sàng xài luôn đó 🎁!\n\n${shortName} định đổi quà liền hay muốn em chỉ mấy mẹo cày thêm điểm siêu nhanh hôm nay?`,
            `Báo cáo nhanh cho ${shortName} nè ✨: Hiện tài khoản giữ ${avail}đ khả dụng (+${pend}đ đang chờ), Hạng ${tierVi} (${mult}) và ${activeVouchers} ưu đãi trong ví.\n\n${shortName} muốn mở Ví ưu đãi xem quà nào đổi được luôn không?`,
            `Xịn nha ${shortName} ơi! Hạng ${tierVi} (${mult}) với ${avail} điểm sẵn dùng và ${activeVouchers} voucher đang chờ bung lụa đó 😄.\n\nCần em bật mí cách lên hạng nhanh nhất trong tháng này không nè?`,
          ]),
          en: `${shortName}, you have ${avail} available pts & ${pend} pending pts (${currentTier.value.code}, ${mult}) plus ${activeVouchers} active voucher(s)! Want quick tips to earn more today?`,
        },
        actions: [
          { labelKey: 'chatbot.actPoints', to: ROUTE_PATHS.POINTS, icon: 'coin' },
          { labelKey: 'chatbot.actVouchers', to: ROUTE_PATHS.VOUCHERS, icon: 'gift' },
        ],
      }),
      followup: () => ({
        text: {
          vi: pickFresh('topic_points_f', [
            `Bí kíp gom điểm thần tốc cho ${shortName} 🚀:\n• Mua hàng: ${LOYALTY_RULES.spendPerPoint.toLocaleString('vi-VN')}đ = 1 điểm trên tổng hóa đơn (nhân ${mult})\n• Điểm danh hằng ngày: +${LOYALTY_RULES.dailyCheckinPoints}đ trong 1 giây\n• Đọc tin ${LOYALTY_RULES.newsReadDurationSeconds}s: +${LOYALTY_RULES.newsReadRewardPoints}đ/bài\n• Đánh giá sản phẩm mới: +${LOYALTY_RULES.newProductReviewPoints}đ\n\n${shortName} muốn làm thử cái dễ ăn điểm nhất ngay bây giờ không?`,
            `Mẹo nhỏ ít ai để ý nè ${shortName} 😉: Quét mã QR giới thiệu bạn bè hoặc thả tim bài viết đều cộng điểm thêm ngoài hóa đơn mua hàng đó!\n\n${shortName} đã điểm danh hôm nay chưa nhỉ?`,
          ]),
          en: `Fast ways to earn: Daily check-in (+${LOYALTY_RULES.dailyCheckinPoints}), ${LOYALTY_RULES.newsReadDurationSeconds}s article reading (+${LOYALTY_RULES.newsReadRewardPoints}), product reviews (+${LOYALTY_RULES.newProductReviewPoints}), and QR referrals! Have you checked in today?`,
        },
        actions: [
          { labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' },
          { labelKey: 'chatbot.actPoints', to: ROUTE_PATHS.POINTS, icon: 'coin' },
        ],
      }),
    },
    {
      id: 'missions',
      patterns: [/\b(nhiem vu|mission|diem danh|checkin|check-in|thuong ngay|hoan thanh)\b/],
      reply: () => ({
        text: {
          vi: nextMission
            ? pickFresh('topic_missions', [
                `${shortName} đã chinh phục ${doneMissions}/${totalMissions} nhiệm vụ rồi đó 🎯! Kèo ngon kế tiếp là "${nextMission.title.vi}" (+${nextMission.rewardPoints}đ — ${nextMission.condition.vi}).\n\nLàm luôn kèo này cho nóng không ${shortName} ơi?`,
                `Tiến độ cực ổn áp: ${doneMissions}/${totalMissions} nhiệm vụ đã xong ✨! Gợi ý nhẹ làm tiếp "${nextMission.title.vi}" để bỏ túi thêm +${nextMission.rewardPoints}đ nè.\n\n${shortName} muốn em mở thẳng bảng Nhiệm vụ hay kể hết danh sách thưởng luôn?`,
              ])
            : `Đỉnh của chóp luôn ${shortName} ơi 🏆! Bạn đã cày sạch ${doneMissions}/${totalMissions} nhiệm vụ rồi đó! Giờ muốn qua Ví ưu đãi đổi quà hay tán gẫu chuyện vườn tược với em nào?`,
          en: `You've finished ${doneMissions}/${totalMissions} missions! ${nextMission ? `Next easy win: "${nextMission.title.en}" (+${nextMission.rewardPoints} pts). Ready to knock it out?` : 'All done! Want to redeem a reward?'}`,
        },
        actions: [{ labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' }],
      }),
      followup: () => ({
        text: {
          vi: `Trọn bộ ${totalMissions} nhiệm vụ cày điểm mượt mà nè ${shortName} ✨: Điểm danh (+${MISSION_RULES.dailyCheckin.rewardPoints}đ), Đọc tin ${LOYALTY_RULES.newsReadDurationSeconds}s (+${MISSION_RULES.readNews.rewardPoints}đ), Hoàn thiện hồ sơ (+${MISSION_RULES.completeProfile.rewardPoints}đ), Đổi avatar (+${MISSION_RULES.updateAvatar.rewardPoints}đ), Giới thiệu bạn (+${MISSION_RULES.referFriend.rewardPoints}đ), Quét QR (+${MISSION_RULES.scanQr.rewardPoints}đ), Hội thảo (+${MISSION_RULES.joinEvent.rewardPoints}đ) và Tương tác (+${MISSION_RULES.interactContent.rewardPoints}đ).\n\n${shortName} thích bắt đầu từ nhiệm vụ nào trước?`,
          en: `All ${totalMissions} missions: Daily check-in, Read news, Profile, Avatar, Referral, QR scan, Workshop, and Community interaction. Which one sounds easiest to do first?`,
        },
        actions: [{ labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' }],
      }),
    },
    {
      id: 'qr_referral',
      patterns: [/\b(qr|quet ma|gioi thieu|ma moi|referral|invite|chia se ma|vnm-)\b/],
      reply: () => ({
        text: {
          vi: pickFresh('topic_qr', [
            `Mã giới thiệu siêu xịn của ${shortName} là ${refCode} (đã rủ được ${invitedCount} người rồi nha 🔥). Đưa mã QR trong mục Tài khoản cho bạn quét là cả hai cùng có điểm liền!\n\n${shortName} định mời thêm ai hay đang có sẵn mã của bạn bè muốn quét nè?`,
            `Chia sẻ mã ${refCode} là có thưởng đôi luôn đó ${shortName} 😉 (hiện ${shortName} đã mời ${invitedCount} người). Mở Tài khoản có sẵn cả "Mã QR của tôi" lẫn nút "Quét mã QR" cực tiện!\n\n${shortName} muốn em hướng dẫn nhập tay mã QR nếu không bật camera không?`,
          ]),
          en: `Your referral code is ${refCode} (${invitedCount} invited). Open Account to show or scan a QR code! Are you inviting a friend or entering someone's code?`,
        },
        actions: [
          { labelKey: 'chatbot.actAccount', to: ROUTE_PATHS.ACCOUNT, icon: 'qr' },
          { labelKey: 'chatbot.actReferral', to: ROUTE_PATHS.REFERRAL, icon: 'users' },
        ],
      }),
      followup: () => ({
        text: {
          vi: `Không cần camera cũng chơi được tuốt ${shortName} nha 😄: Bấm "Quét mã QR" ở trang Tài khoản → gõ tay mã thành viên khác (hoặc chọn nhanh mã mẫu bên dưới) là nhận ngay +${LOYALTY_RULES.referralInviterPoints}đ!\n\n${shortName} thử luôn chưa?`,
          en: `No camera needed — just tap Scan QR in Account and type or pick a code for +${LOYALTY_RULES.referralInviterPoints} instant bonus points! Want to try it now?`,
        },
        actions: [{ labelKey: 'chatbot.actAccount', to: ROUTE_PATHS.ACCOUNT, icon: 'qr' }],
      }),
    },
    {
      id: 'news_reading',
      patterns: [/\b(doc tin|tin tuc|bai viet|30 giay|30s|kien thuc|news|article)\b/],
      reply: () => ({
        text: {
          vi: pickFresh('topic_news', [
            `Đọc bài vừa mở mang kỹ thuật vừa có điểm tiêu mới đã chứ ${shortName} 😄! Vào mục Tin tức, lướt bài đủ ${LOYALTY_RULES.newsReadDurationSeconds} giây là đồng xu xoay đầy và cộng ngay +${LOYALTY_RULES.newsReadRewardPoints}đ khả dụng luôn.\n\n${shortName} đang quan tâm mẹo chăm cây sau mưa hay lịch đặt giống vụ mới để em gửi bài đúng gu?`,
            `Mẹo kiếm điểm nhẹ nhàng nhất app đây ${shortName} ✨: Mở 1 bài Tin tức, đọc ${LOYALTY_RULES.newsReadDurationSeconds} giây nhận ngay +${LOYALTY_RULES.newsReadRewardPoints}đ, tiện tay thả tim ♥ cuối bài còn cộng thêm tiến độ nhiệm vụ nữa!\n\n${shortName} muốn em mở sẵn bài hay nhất tuần này không?`,
          ]),
          en: `Read any News guide for ${LOYALTY_RULES.newsReadDurationSeconds}s to earn +${LOYALTY_RULES.newsReadRewardPoints} available points automatically! Interested in post-rain care or seasonal seed tips?`,
        },
        actions: [{ labelKey: 'chatbot.actNews', to: `${ROUTE_PATHS.NEWS}/sau-dot-mua`, icon: 'book' }],
      }),
      followup: () => ({
        text: {
          vi: `Nhớ bấm nút Thích (♥) dưới bài viết nữa nha ${shortName} — vừa ủng hộ tác giả vừa tiến gần hơn tới +${MISSION_RULES.interactContent.rewardPoints}đ nhiệm vụ Tương tác đó!\n\n${shortName} hay đọc về cây ${crop} hay các loại cây khác nữa?`,
          en: `Don't forget to tap Like (♥) at the bottom to boost your Community mission too! Mostly reading about ${crop}?`,
        },
        actions: [{ labelKey: 'chatbot.actNews', to: ROUTE_PATHS.NEWS, icon: 'book' }],
      }),
    },
    {
      id: 'crop_disease',
      patterns: [/\b(vang la|dom la|sau benh|thoi re|benh|chay la|xi mu|ray nau|rep sap|nhen do|sau|nam|yellow|disease|pest|symptom|ky thuat|yeu|heo|rung)\b/],
      reply: () => ({
        text: {
          vi: pickFresh('topic_disease', [
            `Ối, cây có dấu hiệu lạ là phải bắt đúng bệnh mới trị dứt nha ${shortName} 🌱! Đừng vội phun đại tốn tiền — ${shortName} chụp rõ mặt trên/dưới lá và gốc gửi mục Báo cáo tình trạng cây (+${LOYALTY_RULES.cropReportPoints}đ) để kỹ thuật viên soi chuẩn 100%.\n\nHiện cây nhà ${shortName} bị ở lá non, lá già hay vùng gốc rễ kể em khoanh vùng sơ bộ trước luôn nè?`,
            `Bình tĩnh nha ${shortName}, bệnh cây xử lý sớm là cứu ngon ơ 💪! Mình ưu tiên kiểm tra rễ, độ ẩm đất trước rồi hãy chọn thuốc theo nguyên tắc 4 ĐÚNG.\n\nTriệu chứng trên vườn ${crop} của ${shortName} mới xuất hiện mấy ngày nay hay lan rộng rồi ạ?`,
            `Nghe ${shortName} mô tả là em bật chế độ "bác sĩ cây trồng" liền 🩺! Để tư vấn sát nhất, ${shortName} cho em biết cây bị vàng cả lá, cháy mép hay có đốm/côn trùng mặt dưới lá nha?`,
          ]),
          en: `Let's diagnose it right instead of guessing! Avoid blind spraying — send clear leaf/root photos via Crop Report (+${LOYALTY_RULES.cropReportPoints} pts). Is the symptom on young leaves, older leaves, or roots?`,
        },
        actions: [
          { labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' },
          { labelKey: 'chatbot.actNews', to: `${ROUTE_PATHS.NEWS}/sau-dot-mua`, icon: 'book' },
        ],
      }),
      followup: () => ({
        text: {
          vi: `Nhắc nhẹ bộ quy tắc vàng 4 ĐÚNG: Đúng thuốc – Đúng lúc – Đúng liều – Đúng cách, nhớ đeo bảo hộ và giữ đủ ngày cách ly nha ${shortName} 🛡️!\n\n${shortName} muốn em gợi ý nhóm chế phẩm sinh học phòng ngừa an toàn không?`,
          en: 'Always stick to the 4-Right principles and pre-harvest safety intervals. Want safe bio-preventive suggestions too?',
        },
        actions: [{ labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' }],
      }),
    },
    {
      id: 'fertilizer_products',
      patterns: [/\b(sau rieng|ca phe|lua|ho tieu|phan bon|san pham|vat tu|cay trong|vuon|durian|coffee|rice|fertilizer|product|tu van)\b/],
      reply: () => ({
        text: {
          vi: pickFresh('topic_products', [
            `Với vườn ${crop} ${area} ha ở ${province} của ${shortName}, kho ${STORE_INFO.name} có đủ ${PRODUCTS_MOCK.length} món vật tư chuẩn vụ từ kích rễ (Humic Amino, Rong biển Root-Boost), hữu cơ (HAI Bio-Humic) đến nuôi trái (Canxi Bo Sữa, Kali trắng) 🌱!\n\nCây nhà ${shortName} đang cần phục hồi rễ, kéo cơi đọt hay nuôi trái để em bốc đúng combo?`,
            `Chăm vườn ${crop} cứ để em lo cùng ${shortName} nha 😄! Bên em có đủ phân bón gốc, phân bón lá, chế phẩm sinh học, giống chuẩn đến dụng cụ làm vườn.\n\n${shortName} đang nhắm tới mục tiêu nào nhất lúc này: xanh lá dày, bung rễ khỏe hay giữ trái chắc?`,
            `Kho vật tư ${STORE_INFO.name} đang full ${PRODUCTS_MOCK.length} sản phẩm xịn sò chờ ${shortName} khám phá ✨! Chỉ cần gõ tên (ví dụ "NPK", "Kali trắng", "Trichoderma"...) là em bung hết liều dùng & cách phối trộn trong 1 giây.\n\n${shortName} muốn xem trước dòng nào nè?`,
          ]),
          en: `For your ${area} ha ${crop} farm in ${province}, we have ${PRODUCTS_MOCK.length} seasonal supplies ready! Are you focusing on root recovery, new shoots, or fruiting right now?`,
        },
        actions: [
          { labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' },
          { labelKey: 'chatbot.actOrganic', to: `${ROUTE_PATHS.PRODUCTS}/huu-co-a`, icon: 'sprout' },
        ],
      }),
      followup: () => ({
        text: {
          vi: `Lộ trình 3 bước cực mượt cho vườn cây ăn trái nè ${shortName} 🌿:\n1) Phục hồi sau thu hoạch: Hữu cơ HAI Bio-Humic + Trichoderma + Humic Amino\n2) Kéo cơi xanh dày: NPK 16-16-8+TE + Chelate TE\n3) Đậu & nuôi trái: Canxi Bo Sữa + Kali trắng K₂SO₄\n\nVườn ${shortName} đang đứng ở bước số mấy rồi ạ?`,
          en: '3-step orchard rhythm: (1) Recovery (Bio-Humic + Trichoderma) → (2) Shoots (NPK + Chelate TE) → (3) Fruiting (Calci-Bo + White Potassium). Which stage is your garden at?',
        },
        actions: [{ labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' }],
      }),
    },
    {
      id: 'events',
      patterns: [/\b(su kien|hoi thao|lich|event|workshop|dang ky|tham gia)\b/],
      reply: () => ({
        text: {
          vi: nextEv
            ? pickFresh('topic_events', [
                `Sắp có kèo hay lắm nha ${shortName} 📅: "${nextEv.title}" lúc ${nextEv.time} tại ${nextEv.place}! Đăng ký xong check-in QR còn gom thêm điểm thưởng nữa đó.\n\n${shortName} có sắp xếp ghé giao lưu cùng anh em nhà vườn không nè?`,
                `Note lịch ngay ${shortName} ơi ✨: Hội thảo "${nextEv.title}" (${nextEv.time}, ${nextEv.place}) đang mở giữ chỗ, đi vừa học mẹo mới vừa nhận +${MISSION_RULES.joinEvent.rewardPoints}đ nhiệm vụ & +${LOYALTY_RULES.eventRegisterPoints}đ check-in!\n\n${shortName} muốn mở trang Sự kiện xem lịch trình chi tiết luôn không?`,
              ])
            : `Hiện lịch hội thảo mới đang được cập nhật nha ${shortName} 📅! Bạn thích chủ đề về sầu riêng, cà phê hay lúa để em ghi nhận gợi ý cho cửa hàng nào?`,
          en: nextEv
            ? `Upcoming workshop: "${nextEv.title}" at ${nextEv.time}. Register & QR check-in for bonus points! Want to save a seat?`
            : 'New workshop dates are coming soon! What topic would you love to attend next?',
        },
        actions: [{ labelKey: 'chatbot.actEvents', to: ROUTE_PATHS.EVENTS, icon: 'calendar' }],
      }),
      followup: () => ({
        text: {
          vi: `Đăng ký xong là mã QR check-in hiện sẵn trong trang Sự kiện luôn đó ${shortName}, tới nơi đưa nhân viên quét cái tít là cộng điểm liền tay!\n\n${shortName} định đi một mình hay rủ thêm bạn vườn đi chung cho vui?`,
          en: 'Your check-in QR appears right on the event page once registered! Bringing any fellow growers along?',
        },
        actions: [{ labelKey: 'chatbot.actEvents', to: ROUTE_PATHS.EVENTS, icon: 'calendar' }],
      }),
    },
    {
      id: 'store_info',
      patterns: [/\b(gio mo cua|dia chi|lien he|sdt|hotline|zalo|cua hang|o dau|address|hours|contact|phone|store|huong dan)\b/],
      reply: () => ({
        text: {
          vi: pickFresh('topic_store', [
            `${STORE_INFO.name} mở cửa đón khách ${STORE_INFO.hours.vi} tại ${STORE_INFO.address.vi} nha ${shortName} 🏪! Cần gọi gấp cứ bấm Hotline ${STORE_INFO.phone} hoặc nhắn Zalo OA "${STORE_INFO.zaloOA}".\n\n${shortName} định ghé trực tiếp cửa hàng hay cần tư vấn trước qua đây ạ?`,
            `Lưu tọa độ liền nè ${shortName} 📍: ${STORE_INFO.address.vi} (mở ${STORE_INFO.hours.vi}), Hotline ${STORE_INFO.phone}.\n\n${shortName} đang muốn hỏi đường ghé mua vật tư hay hẹn kỹ thuật viên tư vấn tại vườn?`,
          ]),
          en: `${STORE_INFO.name} is open ${STORE_INFO.hours.en} at ${STORE_INFO.address.en} (Hotline: ${STORE_INFO.phone}). Planning to visit or want advice here first?`,
        },
        actions: [{ labelKey: 'chatbot.actAbout', to: ROUTE_PATHS.ABOUT, icon: 'store' }],
      }),
      followup: () => ({
        text: {
          vi: `Bật mí thêm: Ghé quầy nhớ mang theo vỏ bao bì BVTV đã súc rửa sạch để đổi điểm xanh bảo vệ môi trường nữa nha ${shortName} ♻️!\n\n${shortName} có cần em giới thiệu thêm vật tư nào trước khi ghé không?`,
          en: 'Bonus tip: Bring triple-rinsed packaging to our store for green bonus points! Need product info before visiting?',
        },
        actions: [{ labelKey: 'chatbot.actAbout', to: ROUTE_PATHS.ABOUT, icon: 'store' }],
      }),
    },
    {
      id: 'policy_localfirst',
      patterns: [/\b(chinh sach|bao mat|du lieu|local|f5|tai khoan|am thanh|policy|privacy|faq)\b/],
      reply: () => ({
        text: {
          vi: pickFresh('topic_policy', [
            `Yên tâm nha ${shortName} 🔒! Điểm thưởng, nhiệm vụ, hồ sơ và tin đã đọc đều tự động lưu an toàn trên máy bạn — tải lại trang không hề mất đâu.\n\n${shortName} muốn chỉnh sửa hồ sơ cá nhân hay xem lại lịch sử điểm thưởng nè?`,
            `Dữ liệu của ${shortName} được giữ gọn gàng trên thiết bị và áp dụng luật cộng điểm minh bạch (chống trùng lặp) nha ✨.\n\nBạn có đang gặp chỗ nào khó dùng trên app để em chỉ nhanh không?`,
          ]),
          en: 'Your points, missions, and profile are saved safely on your device across reloads! Anything in the app you want help navigating?',
        },
        actions: [{ labelKey: 'chatbot.actAccount', to: ROUTE_PATHS.ACCOUNT, icon: 'user' }],
      }),
      followup: () => ({
        text: {
          vi: `Nếu muốn đổi tên hiển thị, tiểu sử hay ảnh đại diện, ${shortName} chỉ cần vào mục Tài khoản → bấm "Sửa hồ sơ" là xong trong 5 giây!\n\nBạn đã cập nhật hồ sơ vườn đầy đủ chưa nè?`,
          en: 'You can update your display name, bio, or avatar anytime in Account → Edit Profile! Have you filled out your farm profile yet?',
        },
        actions: [{ labelKey: 'chatbot.actAccount', to: ROUTE_PATHS.ACCOUNT, icon: 'user' }],
      }),
    },
  ]
}

/* ---------- Flexible, Playful, Non-Repeating Conversational Intents ---------- */
function tryConversationalIntents(rawInput, q) {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const crop = memberState.farm.crop || 'vườn nhà'
  const province = memberState.farm.province || 'chỗ bạn'
  const timeSlot = getTimeGreetingVi()

  // 0. If user is answering a riddle we just asked!
  if (pendingRiddleAnswer && !/\b(do vui|ke chuyen|tho|tinh|gia|diem|phan|thuoc)\b/.test(q)) {
    const reveal = pendingRiddleAnswer.replace(/\{name\}/g, shortName)
    pendingRiddleAnswer = null
    return {
      text: {
        vi: reveal,
        en: `Nice guess ${shortName}! Want another fun riddle or shall we check on your ${crop} farm?`,
      },
      actions: [],
    }
  }

  // 1. Instant Math Calculator
  const mathRes = trySolveMath(rawInput)
  if (mathRes) {
    if (mathRes.divZero) {
      return {
        text: {
          vi: `Á à ${shortName} định hack não em bằng phép chia cho 0 hả 😆! Phép này máy tính cũng bó tay luôn đó — thử đổi số khác xem em tính nhanh cỡ nào nè?`,
          en: `Haha trying to divide by zero ${shortName}? Give me another calculation and watch how fast I solve it!`,
        },
        actions: [],
      }
    }
    const vi = pickFresh('intent_math', [
      `Bấm máy trong 0,01 giây nè ${shortName} ⚡: ${mathRes.expr} = ${mathRes.result}! Chuẩn không cần chỉnh luôn — ${shortName} đang tính tiền phân bón, diện tích vườn hay thử độ nhanh của em đó? 😉`,
      `Dễ ợt luôn ${shortName} ơi 😎! ${mathRes.expr} = ${mathRes.result} nha. Còn phép tính nào hay cần em tính luôn lượng phân theo diện tích vườn không?`,
      `Ting! Đáp án là ${mathRes.result} (${mathRes.expr}) nha ${shortName} ✨! Tính nhanh vậy xứng đáng mấy điểm nè, hay cần em tính tiếp bài khác?`,
    ])
    return { text: { vi, en: `${mathRes.expr} = ${mathRes.result}! Need another quick calculation?` }, actions: [] }
  }

  // 2. Real-time Clock & Date
  if (/\b(may gio|gio roi|hom nay thu may|ngay bao nhieu|ngay may|what time|what date)\b/.test(q)) {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
    const dayStr = days[now.getDay()]
    const dateStr = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`
    const vi = pickFresh('intent_time', [
      `Đồng hồ đang điểm ${hh}:${mm}, hôm nay là ${dayStr}, ngày ${dateStr} nha ${shortName} ⏰! Giờ này ${shortName} đang nghỉ ngơi hay chuẩn bị ra thăm vườn thế?`,
      `Bây giờ là ${hh}:${mm} (${dayStr} · ${dateStr}) nè ${shortName} ✨! Tranh thủ giờ này hỏi em vài mẹo chăm ${crop} hay điểm danh nhận +${LOYALTY_RULES.dailyCheckinPoints}đ không?`,
    ])
    return { text: { vi, en: `It's ${hh}:${mm} on ${dateStr}. How is your day going, ${shortName}?` }, actions: [] }
  }

  // 3. Jokes, Riddles, Poems, Fun
  if (/\b(ke chuyen|chuyen cuoi|do vui|lam tho|doc tho|hat di|chem gio|vui ve|hai huoc|joke|riddle|poem)\b/.test(q)) {
    const item = pickFresh('intent_fun', FUN_JOKES_AND_RIDDLES)
    if (item.type === 'riddle') pendingRiddleAnswer = item.answer
    return {
      text: {
        vi: item.vi.replace(/\{name\}/g, shortName),
        en: `Here's a quick smile for you ${shortName} 😄: Why did the farmer win an award? Because he was outstanding in his field! Want another one?`,
      },
      actions: [],
    }
  }

  // 4. Greetings
  if (/^(xin chao|chao|hello|hi|hii+|helo|alo|a lo|hey|yo|e|oi|chao buoi|good morning|good evening)\b/.test(q) && q.length < 36) {
    const vi = pickFresh('intent_greet', [
      `Chào ${timeSlot} ${shortName} nha! 🌱 Em trực sẵn ở đây rồi — hôm nay ${shortName} muốn tám chuyện vui, check điểm thưởng hay soi bí kíp chăm vườn ${crop} nào?`,
      `Alo alo, em nghe rõ ${shortName} ơi! 😄 Chúc ${shortName} một ${timeSlot} thật nhiều năng lượng nha! Đang có câu hỏi gì hay ho muốn ném qua cho em xử lý liền không?`,
      `Hế lô ${shortName}! ✨ Gặp nhau đúng giờ đẹp ghê — nay vườn tược ở ${province} ổn áp chứ, hay ${shortName} muốn em gợi ý kèo kiếm điểm nhanh nè?`,
      `Chào ${shortName} cực dễ thương! 🌿 Cần tư vấn vật tư, hỏi mẹo trị bệnh cây hay đơn giản là tám chuyện giải khuây thì cứ nhắn thoải mái nha — ${shortName} muốn bắt đầu từ đâu?`,
    ])
    return {
      text: { vi, en: `Hey ${shortName}! Ready to chat — want to check your points, browse supplies, or just chat about your ${crop} farm?` },
      actions: [
        { labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' },
        { labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' },
      ],
    }
  }

  // 5. Bot Identity / Personal Questions
  if (/\b(ten gi|la ai|ai tao|may tuoi|nam hay nu|gioi tinh|nguoi yeu|ny chua|o dau ra|bot hay nguoi|who are you|your name)\b/.test(q)) {
    const vi = pickFresh('intent_identity', [
      `Em là Trợ lý AI nhà ${STORE_INFO.name} — không tuổi, không biết buồn ngủ, sạc pin bằng niềm vui của nhà vườn đó ${shortName} 😆! Còn ${shortName} nay tâm trạng thế nào, có chuyện gì vui kể em hóng với?`,
      `Gọi em là Bé AI Nông Dược HAI cho thân thương nha ${shortName} 🌱! Điểm mạnh của em là rep tin nhắn siêu tốc và rành rọt chuyện cây trồng lẫn tích điểm. ${shortName} muốn test độ thông minh của em bằng câu nào nữa không?`,
      `Em là AI chính hiệu, sinh ra để đồng hành 24/7 cùng ${shortName} chứ chưa có người yêu đâu nha 🤭! Mà thôi chuyển qua chuyện chính — nay ${shortName} cần em giúp việc gì nè?`,
    ])
    return { text: { vi, en: `I'm the ${STORE_INFO.name} AI Assistant — awake 24/7 and super fast! What would you like to ask me next, ${shortName}?` }, actions: [] }
  }

  // 6. Weather & Seasons
  if (/\b(mua to|troi mua|mua roi|nang nong|troi nang|nang qua|nong qua|lanh qua|gio to|bao|thoi tiet|weather|rain|hot)\b/.test(q)) {
    const vi = pickFresh('intent_weather', [
      `Thời tiết dạo này "sáng nắng chiều mưa" y như tâm trạng tuổi mới lớn ha ${shortName} 🌦️! Mà nếu trời mưa ẩm kéo dài, ${shortName} nhớ kiểm tra thoát nước gốc cây cho đỡ úng rễ nha. Chỗ ${province} nhà ${shortName} hôm nay mưa hay nắng thế?`,
      `Nghe tới thời tiết là em lo cho vườn ${crop} liền đó ${shortName} ☀️💧! Trời nắng gắt thì tránh phun thuốc buổi trưa, còn mưa xong thì ưu tiên dưỡng rễ sinh học. Bên ${shortName} mấy hôm nay thời tiết có dễ chịu không?`,
      `Trời đất thay đổi thất thường thiệt chứ ${shortName} ơi 😅! Nhớ giữ sức khỏe cho mình trước rồi mới chăm cây khỏe được nha. Thời tiết kiểu này vườn nhà ${shortName} có bị sốc lá hay rụng trái không?`,
    ])
    return { text: { vi, en: `Weather has been wild lately! How is it over in ${province} today — rain or sunshine for your ${crop}?` }, actions: [] }
  }

  // 7. Daily Life, Food, Mood, Empathy
  if (/\b(an com|an gi|doi bung|uong nuoc|ca phe|tra sua|ngu chua|di ngu|met qua|chan qua|buon qua|vui qua|stress|ap luc|khoe khong|lam gi do|dang lam gi)\b/.test(q)) {
    if (/\b(buon|met|chan|stress|ap luc)\b/.test(q)) {
      const vi = pickFresh('intent_mood_low', [
        `Ôi thương ${shortName} ghê 🫂! Làm việc cả ngày mệt thì nghỉ tay uống miếng nước mát, thở sâu một cái đi nè. Có chuyện gì làm ${shortName} hơi tụt mood kể em nghe giải tỏa bớt hoặc em kể chuyện cười cho vui lại nha?`,
        `Nạp lại năng lượng liền nha ${shortName} ✨! Đừng ôm mệt một mình, thích thì em đố vui giải trí 1 câu hay tám chuyện linh tinh xả stress — ${shortName} chọn kèo nào?`,
        `Hít sâu thở đều nè ${shortName} 🌿! Mọi chuyện rồi cũng êm xuôi thôi. Hôm nay có việc gì làm ${shortName} đau đầu thế, chia sẻ với em chút đi?`,
      ])
      return { text: { vi, en: `Sending good vibes your way ${shortName}! Take a quick breather — want a joke to lighten the mood or just chat?` }, actions: [] }
    }
    const vi = pickFresh('intent_daily', [
      `Em ăn "điện" uống "wifi" nên lúc nào cũng no căng sức phục vụ ${shortName} nè 😄! Còn ${shortName} hôm nay ăn món gì ngon chưa, kể em thèm chơi với?`,
      `Em đang ngồi canh điện thoại đợi ${shortName} nhắn tin đây chứ làm gì nữa 😉! Hôm nay của ${shortName} có chuyện gì thú vị không nè?`,
      `Nghe ${shortName} hỏi thăm là em thấy ấm lòng liền 💛! Em khỏe re như cây đủ nắng đủ nước luôn — còn ${shortName} dạo này công việc và vườn tược tiến triển sao rồi?`,
    ])
    return { text: { vi, en: `I'm running on pure Wi-Fi and good vibes! How has your day been going, ${shortName}?` }, actions: [] }
  }

  // 8. Price / Buy / Promo
  if (/\b(gia bao nhieu|bao nhieu tien|gia sao|mac khong|re khong|mua o dau|dat hang|ship|giao hang|khuyen mai|giam gia|price|cost|buy)\b/.test(q)) {
    const vi = pickFresh('intent_price', [
      `Bật mí nhẹ cho ${shortName} nha 😉: Trên app tụi em không niêm yết giá cứng vì giá vật tư hay có ưu đãi theo mùa vụ & số lượng! ${shortName} bấm liên hệ cửa hàng hoặc nhắn Zalo OA là có báo giá đẹp nhất kèm tích điểm 10.000đ = 1đ luôn.\n\n${shortName} đang quan tâm món nào và định lấy cỡ bao nhiêu bao/chai để em gợi ý combo tiết kiệm nhất?`,
      `Giá tốt nhất luôn có khi hỏi trực tiếp quầy ${STORE_INFO.name} (Hotline ${STORE_INFO.phone}) đó ${shortName} 🎁 — nhất là mình còn có thể dùng voucher trong ví nữa!\n\n${shortName} đang cần mua dòng phân bón, chế phẩm sinh học hay hạt giống nào nè?`,
    ])
    return {
      text: { vi, en: `Prices aren't fixed in the app because seasonal promos vary! Tell me which product and quantity you're looking at and I'll help pick the best combo.` },
      actions: [
        { labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' },
        { labelKey: 'chatbot.actAbout', to: ROUTE_PATHS.ABOUT, icon: 'store' },
      ],
    }
  }

  // 9. Praise / Teasing / Complaints
  if (/\b(gioi qua|thong minh|xuat sac|tuyet voi|xin xo|de thuong|cute|ngu|ngoc|cham qua|sai roi|xao|chan the|te qua|do hoi)\b/.test(q)) {
    if (/\b(ngu|ngoc|cham|sai|xao|te|do hoi)\b/.test(q)) {
      const vi = pickFresh('intent_tease', [
        `Úi chà bị ${shortName} bắt bài rồi, em xin nhận lỗi nhẹ và tăng tốc 200% công lực ngay đây 🏃‍♂️💨! ${shortName} nói rõ ý hơn xíu để em trả lời lại cho chuẩn đét nha?`,
        `Haha ${shortName} khó tính dễ sợ luôn á 😅! Đừng giận em tội nghiệp, thử hỏi lại câu tủ của ${shortName} xem lần này em ghi điểm 10 không nè?`,
        `Oke nhận góp ý liền tay ${shortName} ơi 🙏! Em đang nâng cấp từng giây để hiểu ý ${shortName} hơn — giờ bạn muốn em giải quyết cụ thể chuyện gì nào?`,
      ])
      return { text: { vi, en: `Fair point ${shortName}, let me step up my game! What exact detail would you like me to nail right now?` }, actions: [] }
    }
    const vi = pickFresh('intent_praise', [
      `Hihi nghe ${shortName} khen mà em muốn bay lên nóc nhà luôn á 🥰! Cảm ơn ${shortName} nhiều nha — mình triển tiếp câu hỏi thú vị kế tiếp không nè?`,
      `Trời ơi khen vậy em ngại đỏ cả màn hình luôn đó ${shortName} 😳✨! Cần gì cứ ới em bất cứ lúc nào nha, giờ bạn muốn xem thêm gì nữa nào?`,
      `Được ${shortName} duyệt là em có thêm 1000% năng lượng liền 🚀! Tiếp theo mình khám phá sản phẩm hay cày thêm điểm thưởng đây?`,
    ])
    return { text: { vi, en: `Aww thanks ${shortName}, you just made my day! What should we explore next?` }, actions: [] }
  }

  // 10. Thanks & Goodbye
  if (/\b(cam on|thank|tks|tk|bye|tam biet|hen gap|ngu ngon|good night|see ya)\b/.test(q)) {
    const vi = pickFresh('intent_thanks_bye', [
      `Không có chi đâu ${shortName} ơi 💛! Bất cứ lúc nào cần hỏi chuyện vườn tược hay tán gẫu cứ gõ em liền nha. Trước khi đi, ${shortName} có muốn điểm danh nhẹ lấy +${LOYALTY_RULES.dailyCheckinPoints}đ không nè?`,
      `Rất vui được hỗ trợ ${shortName} nha ✨! Chúc ${shortName} luôn vui khỏe, vườn cây xanh tốt bội thu 🌱 — lúc nào rảnh quay lại tám tiếp với em nhé!`,
      `Dạ vâng, em luôn trực sẵn ở góc màn hình chờ ${shortName} 😉! Có nhớ ra câu hỏi nào bất chợt thì cứ nhắn liền nha?`,
    ])
    return { text: { vi, en: `Anytime ${shortName}! Wishing you a great day and thriving crops — ping me whenever you're back!` }, actions: [] }
  }

  // 11. Short Acknowledgements / Laughs / Emojis / Test pings
  if (
    /^(ok|oke|okay|uk|u|uh|um|da|vang|roi|duoc|dc|hay|ngon|xin|dep|haha+|hihi+|hehe+|kkk+|lol|test|123+|alo+|\.+|\?+|!+)$/.test(q) ||
    q.length <= 2
  ) {
    const vi = pickFresh('intent_short_ack', [
      `Chốt đơn gọn lẹ luôn ${shortName} nha 👌! Mà tiếp theo ${shortName} muốn em tư vấn vật tư, đố vui giải trí hay kiểm tra ví điểm thưởng nè?`,
      `Nghe tín hiệu từ ${shortName} rồi đó ⚡! Tốc độ rep như tia chớp luôn — giờ bạn muốn hỏi em chủ đề gì cho xôm tụ nào?`,
      `Hehe bắt sóng cực nhanh với ${shortName} luôn 😄! Hỏi khó hơn chút thử thách em xem sao nè?`,
      `Duyệt liền ${shortName} ơi ✨! Nhân tiện, vườn ${crop} nhà bạn tuần này có cần bổ sung dinh dưỡng gì không kể em nghe với?`,
    ])
    return { text: { vi, en: `Gotcha ${shortName}! What shall we jump into next — crops, points, or a quick riddle?` }, actions: [] }
  }

  return null
}

function buildDynamicCatchAll(rawInput) {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const crop = memberState.farm.crop || 'vườn nhà'
  const cleanSnippet = String(rawInput || '').trim().slice(0, 60)
  const quoted = cleanSnippet.length < String(rawInput || '').trim().length ? `${cleanSnippet}…` : cleanSnippet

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

  return {
    text: { vi, en },
    actions: [],
  }
}

function buildLocalBotReply(rawInput, explicitProduct = null) {
  const q = normalizeText(rawInput)

  // 1. Explicit or matched product
  const matchedProd = explicitProduct || findMatchedProduct(q)
  if (matchedProd) {
    pendingRiddleAnswer = null
    chatbotState.lastTopic = 'product_detail'
    chatbotState.lastProductId = matchedProd.id
    return formatProductConsultation(matchedProd, rawInput)
  }

  // 2. Follow-up on previously discussed product
  if (chatbotState.lastTopic === 'product_detail' && chatbotState.lastProductId && (FOLLOWUP_PATTERN.test(q) || /\b(lieu|pha|phoi tron|an toan|gia|cach dung)\b/.test(q))) {
    const prevProd = PRODUCTS_MOCK.find((p) => p.id === chatbotState.lastProductId)
    if (prevProd?.aiGuide) {
      return formatProductConsultation(prevProd, rawInput)
    }
  }

  // 3. Conversational / lively intents (math, time, jokes, greetings, weather, mood, thanks, etc.)
  const conv = tryConversationalIntents(rawInput, q)
  if (conv) return conv

  // 4. Knowledge topics (app + agronomy)
  const topics = buildKnowledgeTopics()

  if (chatbotState.lastTopic && FOLLOWUP_PATTERN.test(q)) {
    const prev = topics.find((t) => t.id === chatbotState.lastTopic)
    if (prev?.followup) return prev.followup()
  }

  let bestTopic = null
  let bestScore = 0
  for (const topic of topics) {
    let score = 0
    for (const rx of topic.patterns) {
      const matches = q.match(new RegExp(rx.source, 'g'))
      if (matches) score += matches.length
    }
    if (score > bestScore) {
      bestScore = score
      bestTopic = topic
    }
  }

  if (bestTopic) {
    pendingRiddleAnswer = null
    chatbotState.lastTopic = bestTopic.id
    return bestTopic.reply()
  }

  // 5. Dynamic lively catch-all — NEVER dead-ends or repeats!
  return buildDynamicCatchAll(rawInput)
}

function resolveRuntimeApiKey() {
  return String(chatbotState.sessionApiKey || ENV_CONFIG.geminiApiKey || '').trim()
}

function buildCompactSystemPrompt(userText, explicitProduct = null) {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const shortCatalog = PRODUCTS_MOCK.map(
    (p) => `- ${p.name} [${p.category}] (${p.crops?.join('/') || 'Đa dụng'}): ${p.short}`,
  ).join('\n')

  const relevant = selectRelevantProducts(userText, explicitProduct)
  const deepDossiers = relevant
    .map((p) => {
      const g = p.aiGuide || {}
      return [
        `[${p.name}] (${p.category})`,
        g.benefits ? `CD: ${g.benefits}` : null,
        g.stage ? `GD: ${g.stage}` : null,
        g.dosage ? `Liều: ${g.dosage}` : null,
        g.compatibility ? `Phối trộn: ${g.compatibility}` : null,
        g.safety ? `An toàn: ${g.safety}` : null,
      ]
        .filter(Boolean)
        .join(' | ')
    })
    .join('\n')

  return [
    `Bạn là Trợ lý AI siêu nhanh, linh hoạt, nhí nhảnh và thân thiện của "${STORE_INFO.name}". Xưng "em", gọi khách là "${shortName}".`,
    'PHONG CÁCH BẮT BUỘC:',
    '1. Nhắn gì cũng trả lời duyên dáng được (từ nông nghiệp, vật tư, điểm thưởng đến chuyện đời thường, thời tiết, đố vui, tâm sự). KHÔNG BAO GIỜ từ chối cứng nhắc.',
    '2. Nhanh gọn súc tích (2–4 câu hoặc 3–4 ý ngắn, tối đa ~110 từ), dùng emoji tự nhiên vừa phải, không dùng dấu sao markdown (**).',
    '3. TUYỆT ĐỐI KHÔNG lặp lại câu mở đầu, cấu trúc hay từ ngữ đã dùng ở các lượt trước.',
    '4. LUÔN kết thúc bằng 1 câu hỏi gợi mở ngắn gọn, tự nhiên để kéo cuộc trò chuyện tiếp tục.',
    `Hồ sơ khách: ${memberState.user.name}, vườn ${memberState.farm.crop} ${memberState.farm.area}ha (${memberState.farm.province}), ${availablePoints.value}đ khả dụng, ${pendingPoints.value}đ chờ, NV ${completedMissionsCount.value}/${memberState.missions.length}, mã QR ${memberState.referral.code}. Quy tắc: 10.000đ = 1đ theo hóa đơn.`,
    `Kho ${PRODUCTS_MOCK.length} SP (không niêm yết giá bán):`,
    shortCatalog,
    'Chi tiết SP liên quan:',
    deepDossiers,
    'Lưu ý thuốc BVTV: luôn nhắc nguyên tắc 4 ĐÚNG & gợi ý gửi ảnh Báo cáo tình trạng cây.',
  ].join('\n')
}

async function readGeminiSseStream(res, onChunk) {
  if (!res.body || typeof res.body.getReader !== 'function') {
    const text = await res.text()
    let combined = ''
    for (const line of text.split('\n')) {
      if (!line.startsWith('data: ')) continue
      try {
        const j = JSON.parse(line.slice(6))
        const piece = j?.candidates?.[0]?.content?.parts?.[0]?.text
        if (piece) combined += piece
      } catch {
        // ignore
      }
    }
    const cleanText = combined.replace(/\*\*/g, '').trim()
    if (cleanText && onChunk) onChunk(cleanText)
    return cleanText
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (!line.startsWith('data: ')) continue
      const dataStr = line.slice(6).trim()
      if (!dataStr || dataStr === '[DONE]') continue
      try {
        const json = JSON.parse(dataStr)
        const piece = json?.candidates?.[0]?.content?.parts?.[0]?.text
        if (piece) {
          fullText += piece
          if (onChunk) onChunk(fullText.replace(/\*\*/g, ''))
        }
      } catch {
        // partial JSON line
      }
    }
  }

  return fullText.replace(/\*\*/g, '').trim()
}

function buildConversationContents(userText) {
  const recentHistory = chatbotState.messages
    .slice(-8)
    .filter((m) => m.id !== 'm-welcome' && (typeof m.text === 'string' ? m.text : m.text?.vi))
    .slice(0, -1)
    .map((m) => ({
      role: m.role === CHAT_ROLES.USER ? 'user' : 'model',
      parts: [{ text: typeof m.text === 'string' ? m.text : m.text.vi }],
    }))
  return [...recentHistory, { role: 'user', parts: [{ text: userText }] }]
}

async function streamProxyReply(userText, product = null, onChunk = null) {
  const proxyUrl = ENV_CONFIG.aiProxyUrl
  if (!proxyUrl) return null

  const controller = new AbortController()
  const timeoutTimer = setTimeout(() => controller.abort(), UI_TIMING.chatProxyTimeoutMs)

  try {
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildCompactSystemPrompt(userText, product) }] },
        contents: buildConversationContents(userText),
        generationConfig: { temperature: 0.8, topP: 0.92, maxOutputTokens: 420 },
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      clearTimeout(timeoutTimer)
      return null
    }

    const trimmed = await readGeminiSseStream(response, onChunk)
    clearTimeout(timeoutTimer)
    if (!trimmed) return null

    chatbotState.activeModel = response.headers.get('x-ai-model') || ENV_CONFIG.geminiModels[0]
    chatbotState.lastApiError = ''
    return trimmed
  } catch {
    clearTimeout(timeoutTimer)
    return null
  }
}

async function streamGeminiReply(userText, product = null, onChunk = null) {
  const apiKey = resolveRuntimeApiKey()
  if (!apiKey || !ENV_CONFIG.geminiApiBase || !ENV_CONFIG.geminiModels.length) return null

  const systemPrompt = buildCompactSystemPrompt(userText, product)
  const contents = buildConversationContents(userText)
  const baseGenConfig = { temperature: 0.8, topP: 0.92, maxOutputTokens: 420 }

  let lastErr = ''
  for (const model of ENV_CONFIG.geminiModels) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), UI_TIMING.chatDirectApiTimeoutMs)

    const genConfig =
      /(2\.5|3\.)/.test(model)
        ? { ...baseGenConfig, thinkingConfig: { thinkingBudget: 0 } }
        : baseGenConfig

    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: genConfig,
    })

    try {
      const res = await fetch(`${ENV_CONFIG.geminiApiBase}/${model}:streamGenerateContent?alt=sse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: payload,
        signal: controller.signal,
      })

      if (!res.ok) {
        clearTimeout(timer)
        continue
      }

      const trimmed = await readGeminiSseStream(res, onChunk)
      clearTimeout(timer)
      if (!trimmed) {
        continue
      }

      chatbotState.activeModel = model
      chatbotState.lastApiError = ''
      return trimmed
    } catch {
      clearTimeout(timer)
    }
  }

  chatbotState.lastApiError = 'FALLBACK_LOCAL'
  return null
}

export const chatbotService = {
  async send(text, { product = null } = {}) {
    const clean = String(text || '').trim()
    if (!clean || chatbotState.typing) return

    const sessionId = chatSessionId
    const matched = product || findMatchedProduct(normalizeText(clean))
    if (matched) {
      chatbotState.lastTopic = 'product_detail'
      chatbotState.lastProductId = matched.id
    }

    const userMsg = appendChatMessage({
      role: CHAT_ROLES.USER,
      status: 'sent',
      text: { vi: clean, en: clean },
    })

    chatbotState.typing = true
    const statusTimer = setTimeout(() => {
      if (sessionId === chatSessionId) {
        userMsg.status = 'received'
      }
    }, 45)

    const actions = matched
      ? [
          { labelKey: 'chatbot.actProducts', to: `${ROUTE_PATHS.PRODUCTS}/${matched.id}`, icon: 'grid' },
          ...(matched.category === 'Thuốc BVTV'
            ? [{ labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' }]
            : []),
        ]
      : []

    let streamedMsg = null
    let finalStreamText = null

    const onPartial = (partialText) => {
      if (sessionId !== chatSessionId) return
      if (!streamedMsg) {
        userMsg.status = 'received'
        chatbotState.typing = false
        streamedMsg = appendChatMessage({
          role: CHAT_ROLES.BOT,
          text: { vi: partialText, en: partialText },
          actions,
        })
      } else {
        streamedMsg.text = { vi: partialText, en: partialText }
      }
    }

    try {
      if (resolveRuntimeApiKey()) {
        finalStreamText = await streamGeminiReply(clean, matched, onPartial)
      } else if (ENV_CONFIG.aiProxyUrl) {
        finalStreamText = await streamProxyReply(clean, matched, onPartial)
      }

      if (sessionId !== chatSessionId) return

      userMsg.status = 'received'
      chatbotState.typing = false

      if (finalStreamText) {
        recordReply(finalStreamText)
        if (streamedMsg) {
          streamedMsg.text = { vi: finalStreamText, en: finalStreamText }
        } else {
          appendChatMessage({
            role: CHAT_ROLES.BOT,
            text: { vi: finalStreamText, en: finalStreamText },
            actions,
          })
        }
      } else if (!streamedMsg) {
        await wait(55)
        if (sessionId !== chatSessionId) return
        const localReply = buildLocalBotReply(clean, matched)
        recordReply(localReply.text?.vi)
        appendChatMessage({
          role: CHAT_ROLES.BOT,
          ...localReply,
        })
      }

      if (!chatbotState.open) {
        chatbotState.unreadCount += 1
        playChime('chat')
      }
    } finally {
      clearTimeout(statusTimer)
      if (sessionId === chatSessionId) {
        chatbotState.typing = false
      }
    }
  },

  async askAboutProduct(product) {
    if (!product) return
    chatbotState.open = true
    chatbotState.unreadCount = 0
    const prompt = `Tư vấn nhanh công dụng, liều dùng và lưu ý của "${product.name}"`
    await this.send(prompt, { product })
  },

  setSessionApiKey(key) {
    chatbotState.sessionApiKey = String(key || '').trim()
    chatbotState.lastApiError = ''
    chatbotState.activeModel = resolveRuntimeApiKey() ? ENV_CONFIG.geminiModels[0] : ''
  },

  reset() {
    chatSessionId += 1
    chatbotState.typing = false
    pendingRiddleAnswer = null
    poolDecks.clear()
    recentReplyHistory.length = 0
    resetChatConversation()
  },
}
