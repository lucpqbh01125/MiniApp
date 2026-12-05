import { CHAT_ROLES, ENV_CONFIG, ROUTE_PATHS, STORE_INFO, VOUCHER_STATUS } from '@/constants'
import { PRODUCTS_MOCK } from '@/mocks'
import {
  appendChatMessage,
  availablePoints,
  chatbotState,
  completedMissionsCount,
  currentTier,
  memberState,
  pendingPoints,
  resetChatConversation,
} from '@/stores'
import { getShortName, playChime } from '@/utils'
import { eventService } from './event.service'
import { wait } from './http.client'

function normalizeText(raw) {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

const FOLLOWUP_PATTERN =
  /^(cu the hon|chi tiet hon|chi tiet|them thong tin|ro hon|vi du|tai sao|lam sao|bao nhieu|the nao|tiep di|con gi nua|cach dung|lieu luong|an toan|phoi tron|more|details|how|why|example)\b/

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
  'binh-xit': ['binh xit', 'deo vai', '16 lit', 'dung cu phun', 'hai pro 16'],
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

/**
 * Compact RAG selector: picks top 4 most relevant products for deep context so Gemini
 * knows ALL 16 products in full agronomic depth while keeping prompt tokens tiny & fast.
 */
function selectRelevantProducts(rawQuery, explicitProduct = null) {
  const q = normalizeText(rawQuery)
  const userCrop = normalizeText(memberState.farm.crop || '')
  const scored = PRODUCTS_MOCK.map((p) => {
    let sc = scoreProductMatch(p, q)
    if (explicitProduct && p.id === explicitProduct.id) sc += 50
    if (chatbotState.lastProductId && p.id === chatbotState.lastProductId) sc += 3
    if (userCrop && p.crops?.some((c) => normalizeText(c).includes(userCrop))) sc += 1
    return { p, sc }
  })
    .sort((a, b) => b.sc - a.sc)
    .slice(0, 4)
    .map((x) => x.p)

  return scored
}

function formatProductConsultation(product) {
  const g = product.aiGuide || {}
  const specsStr = (product.specs || []).slice(0, 4).map(([k, v]) => `${k}: ${v}`).join(' · ')
  const cropsStr = product.crops?.length ? product.crops.join(', ') : 'Đa dạng cây trồng / vườn hộ'

  const viLines = [
    `📦 Tư vấn chi tiết: ${product.name}`,
    `• Nhóm: ${product.category} (${product.brand})`,
    specsStr ? `• Thông số chính: ${specsStr}` : null,
    `• Cây trồng phù hợp: ${cropsStr}`,
    g.benefits ? `• Công dụng: ${g.benefits}` : null,
    g.stage ? `• Giai đoạn khuyên dùng: ${g.stage}` : null,
    g.dosage ? `• Liều lượng tham khảo: ${g.dosage}` : null,
    g.usage ? `• Cách dùng: ${g.usage}` : null,
    g.compatibility ? `• Phối trộn: ${g.compatibility}` : null,
    g.safety ? `• An toàn: ${g.safety}` : null,
    g.reward ? `• Điểm thưởng: ${g.reward}` : null,
    '💬 Lưu ý: Không niêm yết giá bán — bấm "Hỏi cửa hàng" để kỹ thuật viên báo giá & phác đồ theo diện tích vườn.',
  ]
    .filter(Boolean)
    .join('\n')

  const enLines = [
    `📦 Product Guide: ${product.name}`,
    `• Category: ${product.category} (${product.brand})`,
    specsStr ? `• Key specs: ${specsStr}` : null,
    `• Suitable crops: ${cropsStr}`,
    g.benefits ? `• Benefits: ${g.benefits}` : null,
    g.stage ? `• Stage: ${g.stage}` : null,
    g.dosage ? `• Dosage: ${g.dosage}` : null,
    g.safety ? `• Safety: ${g.safety}` : null,
  ]
    .filter(Boolean)
    .join('\n')

  const actions = [
    { labelKey: 'chatbot.actProducts', to: `${ROUTE_PATHS.PRODUCTS}/${product.id}`, icon: 'grid' },
  ]
  if (product.category === 'Thuốc BVTV') {
    actions.push({ labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' })
  } else {
    actions.push({ labelKey: 'chatbot.actAbout', to: ROUTE_PATHS.ABOUT, icon: 'store' })
  }

  return {
    text: { vi: viLines, en: enLines },
    actions,
  }
}

function buildKnowledgeTopics() {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const avail = availablePoints.value
  const pend = pendingPoints.value
  const tierVi = currentTier.value.code === 'gold' ? 'Vàng' : currentTier.value.code === 'silver' ? 'Bạc' : 'Thành viên'
  const mult = currentTier.value.multiplier || '×1,0'
  const activeVouchers = memberState.myVouchers.filter((v) => v.status === VOUCHER_STATUS.AVAILABLE).length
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
          vi: `${shortName} hiện có ${avail} điểm khả dụng và ${pend} điểm đang chờ xác nhận (Hạng ${tierVi}, hệ số ${mult}). Trong ví đang có ${activeVouchers} voucher còn hiệu lực.`,
          en: `${shortName}, you currently have ${avail} available pts and ${pend} pending pts (${currentTier.value.code} tier, ${mult}) plus ${activeVouchers} active voucher(s).`,
        },
        actions: [
          { labelKey: 'chatbot.actPoints', to: ROUTE_PATHS.POINTS, icon: 'coin' },
          { labelKey: 'chatbot.actVouchers', to: ROUTE_PATHS.VOUCHERS, icon: 'gift' },
        ],
      }),
      followup: () => ({
        text: {
          vi: `Cách tích điểm nhanh tại ${STORE_INFO.name}: (1) Mua hàng theo hóa đơn: cứ 10.000đ = 1 điểm tính trên tổng 1 hóa đơn / 1 lần mua (nhân hệ số ${mult}); (2) Đọc bài tin 30s (+10đ/bài); (3) Điểm danh mỗi ngày (+15đ); (4) Đánh giá sản phẩm (+10đ / +20đ SP mới); (5) Quét mã QR giới thiệu.`,
          en: `Quick ways to earn: (1) In-store invoice: 10,000 VND = 1 pt per single invoice total (${mult}); (2) Read news 30s (+10 pts); (3) Daily check-in (+15 pts); (4) Product reviews (+10/+20 pts); (5) Referral QR.`,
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
          vi: `Bạn đã hoàn thành ${doneMissions}/${totalMissions} nhiệm vụ. ${
            nextMission
              ? `Gợi ý tiếp theo: "${nextMission.title.vi}" (+${nextMission.rewardPoints}đ — ${nextMission.condition.vi}).`
              : 'Tuyệt vời! Bạn đã hoàn thành toàn bộ nhiệm vụ hiện có!'
          }`,
          en: `You have completed ${doneMissions}/${totalMissions} missions. ${
            nextMission ? `Next up: "${nextMission.title.en}" (+${nextMission.rewardPoints} pts).` : 'All missions completed!'
          }`,
        },
        actions: [{ labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' }],
      }),
      followup: () => ({
        text: {
          vi: 'Đủ 8 nhiệm vụ: Điểm danh hằng ngày (+15đ), Đọc tin 30s (+25đ), Hoàn thiện hồ sơ (+30đ), Cập nhật avatar (+20đ), Giới thiệu bạn bè (+40đ), Quét mã QR (+25đ), Tham gia sự kiện (+30đ) và Tương tác cộng đồng (+20đ).',
          en: 'All 8 mission types: Daily check-in, Read news, Complete profile, Update avatar, Refer friend, Scan QR, Join event, and Community interaction.',
        },
        actions: [{ labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' }],
      }),
    },
    {
      id: 'qr_referral',
      patterns: [/\b(qr|quet ma|gioi thieu|ma moi|referral|invite|chia se ma|vnm-)\b/],
      reply: () => ({
        text: {
          vi: `Mã giới thiệu của ${shortName} là ${refCode} (đã mời ${invitedCount} người). Mở trang Tài khoản để đưa mã QR cho bạn bè quét hoặc bấm "Quét mã QR" để nhận thưởng.`,
          en: `Your referral code is ${refCode} (${invitedCount} invited). Open Account to show or scan a QR code.`,
        },
        actions: [
          { labelKey: 'chatbot.actAccount', to: ROUTE_PATHS.ACCOUNT, icon: 'qr' },
          { labelKey: 'chatbot.actReferral', to: ROUTE_PATHS.REFERRAL, icon: 'users' },
        ],
      }),
      followup: () => ({
        text: {
          vi: 'Nếu không mở camera, trong cửa sổ Quét mã QR có sẵn ô nhập tay mã thành viên khác để nhận +15 điểm và hoàn tất nhiệm vụ Quét QR.',
          en: 'You can also enter a member referral code manually inside the Scan QR sheet.',
        },
        actions: [{ labelKey: 'chatbot.actAccount', to: ROUTE_PATHS.ACCOUNT, icon: 'qr' }],
      }),
    },
    {
      id: 'news_reading',
      patterns: [/\b(doc tin|tin tuc|bai viet|30 giay|30s|5 giay|5s|kien thuc|news|article)\b/],
      reply: () => ({
        text: {
          vi: 'Mở bài viết trong mục Tin tức, vòng tròn đồng xu nổi chạy đủ 30 giây sẽ tự cộng ngay +10 điểm khả dụng (1 lần/bài, lưu bền khi F5) và tăng tiến độ nhiệm vụ Đọc tin.',
          en: 'Open any News article — the floating coin ring completes in 30s and awards +10 available points once per article.',
        },
        actions: [{ labelKey: 'chatbot.actNews', to: `${ROUTE_PATHS.NEWS}/sau-dot-mua`, icon: 'book' }],
      }),
      followup: () => ({
        text: {
          vi: 'Bấm thêm nút Thích (♥) cuối bài viết để tăng tiến độ nhiệm vụ "Tương tác cộng đồng (+20đ)".',
          en: 'Tap Like (♥) at the end of an article to advance your Community Interaction (+20 pts) mission.',
        },
        actions: [{ labelKey: 'chatbot.actNews', to: ROUTE_PATHS.NEWS, icon: 'book' }],
      }),
    },
    {
      id: 'crop_disease',
      patterns: [/\b(vang la|dom la|sau benh|thoi re|benh|chay la|xi mu|ray nau|rep sap|nhen do|yellow|disease|pest|symptom|ky thuat)\b/],
      reply: () => ({
        text: {
          vi: 'Khi cây có dấu hiệu vàng lá, đốm lá, nhện đỏ hoặc thối rễ, Nông Dược HAI khuyến nghị KHÔNG phun theo cảm tính. Hãy chụp rõ mặt trên/dưới lá và cổ rễ gửi mục Báo cáo tình trạng cây (+5đ/báo cáo) để kỹ thuật viên chẩn đoán chính xác.',
          en: 'For leaf yellowing, spots, or root rot, avoid blind spraying. Send clear photos via Crop Condition Report (+5 pts) for accurate agronomy advice.',
        },
        actions: [
          { labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' },
          { labelKey: 'chatbot.actNews', to: `${ROUTE_PATHS.NEWS}/sau-dot-mua`, icon: 'book' },
        ],
      }),
      followup: () => ({
        text: {
          vi: 'Nguyên tắc an toàn 4 ĐÚNG khi dùng thuốc BVTV: Đúng thuốc – Đúng lúc – Đúng liều lượng – Đúng cách, luôn mang bảo hộ và đảm bảo thời gian cách ly.',
          en: 'Always follow the 4-Right principles with protective gear and pre-harvest intervals.',
        },
        actions: [{ labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' }],
      }),
    },
    {
      id: 'fertilizer_products',
      patterns: [/\b(sau rieng|ca phe|lua|ho tieu|phan bon|san pham|vat tu|durian|coffee|rice|fertilizer|product|tu van san pham)\b/],
      reply: () => ({
        text: {
          vi: `Với vườn ${crop} ${area} ha tại ${province}, ${STORE_INFO.name} hiện có đủ ${PRODUCTS_MOCK.length} sản phẩm vật tư chủ lực (NPK 16-16-8+TE, Hữu cơ HAI Bio-Humic, Kali trắng K₂SO₄, Canxi Bo Sữa, Chelate TE, Humic Amino, Rong biển Root-Boost, Trichoderma, Leaf Shield 72WP, Rice Guard 250SC, Dầu khoáng Bio-Oil 99, Giống ST25, Dưa leo F1, Bình xịt 16L, Kéo SK5). Bạn nhập tên bất kỳ sản phẩm nào để em tư vấn liều lượng & phối trộn ngay nhé!`,
          en: `For your ${area} ha ${crop} farm in ${province}, ${STORE_INFO.name} offers ${PRODUCTS_MOCK.length} core products. Ask about any item for dosage, stage & mixing tips!`,
        },
        actions: [
          { labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' },
          { labelKey: 'chatbot.actOrganic', to: `${ROUTE_PATHS.PRODUCTS}/huu-co-a`, icon: 'sprout' },
        ],
      }),
      followup: () => ({
        text: {
          vi: 'Quy trình tham khảo cây ăn trái: (1) Phục hồi sau thu hoạch: Hữu cơ HAI Bio-Humic + Trichoderma + Humic Amino; (2) Kéo cơi xanh lá: NPK 16-16-8+TE + Chelate TE; (3) Đậu & nuôi trái: Canxi Bo Sữa + Kali trắng K₂SO₄.',
          en: 'Reference orchard cycle: Recovery (HAI Bio-Humic + Trichoderma + Humic Amino) → Shoots (NPK 16-16-8+TE + Chelate TE) → Fruiting (Calci-Bo + White Potassium).',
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
            ? `Sự kiện gần nhất là "${nextEv.title}" lúc ${nextEv.time} tại ${nextEv.place}. Đăng ký tham gia giúp cập nhật nhiệm vụ Sự kiện (+30đ) và nhận +20đ khi check-in QR tại hội trường!`
            : 'Hiện chưa có hội thảo mới mở đăng ký. Bạn theo dõi mục Sự kiện để nhận lịch sớm nhất nhé.',
          en: nextEv
            ? `Next workshop: "${nextEv.title}" at ${nextEv.time}. Register for +30 mission pts and +20 pts at QR check-in!`
            : 'No open workshops right now.',
        },
        actions: [{ labelKey: 'chatbot.actEvents', to: ROUTE_PATHS.EVENTS, icon: 'calendar' }],
      }),
      followup: () => ({
        text: {
          vi: 'Sau khi đăng ký, mã QR check-in hiển thị ngay trong chi tiết sự kiện — đưa nhân viên quét để mở khóa điểm khả dụng.',
          en: 'After registering, show your QR code on the event page at check-in.',
        },
        actions: [{ labelKey: 'chatbot.actEvents', to: ROUTE_PATHS.EVENTS, icon: 'calendar' }],
      }),
    },
    {
      id: 'store_info',
      patterns: [/\b(gio mo cua|dia chi|lien he|sdt|hotline|zalo|cua hang|address|hours|contact|phone|store|huong dan|su dung app|hai)\b/],
      reply: () => ({
        text: {
          vi: `${STORE_INFO.name} mở cửa ${STORE_INFO.hours.vi} tại ${STORE_INFO.address.vi}. Hotline tư vấn: ${STORE_INFO.phone} · Zalo OA: "${STORE_INFO.zaloOA}".`,
          en: `${STORE_INFO.name} is open ${STORE_INFO.hours.en} at ${STORE_INFO.address.en}. Hotline: ${STORE_INFO.phone} · Zalo OA: "${STORE_INFO.zaloOA}".`,
        },
        actions: [{ labelKey: 'chatbot.actAbout', to: ROUTE_PATHS.ABOUT, icon: 'store' }],
      }),
      followup: () => ({
        text: {
          vi: `${STORE_INFO.name} có điểm thu gom bao bì thuốc BVTV đã súc rửa ngay tại quầy để đổi điểm xanh bảo vệ đồng ruộng!`,
          en: `${STORE_INFO.name} runs a used pesticide packaging collection point for green bonus points.`,
        },
        actions: [{ labelKey: 'chatbot.actAbout', to: ROUTE_PATHS.ABOUT, icon: 'store' }],
      }),
    },
    {
      id: 'policy_localfirst',
      patterns: [/\b(chinh sach|bao mat|du lieu|local|f5|tai khoan|am thanh|mo phong|policy|privacy|faq)\b/],
      reply: () => ({
        text: {
          vi: 'Ứng dụng vận hành theo mô hình Local-First: điểm thưởng, nhiệm vụ, tin đã đọc, hồ sơ và thông báo lưu bền vững trên thiết bị (F5 không mất).',
          en: 'This app runs Local-First: points, missions, read news, profile, and alerts persist locally across reloads.',
        },
        actions: [{ labelKey: 'chatbot.actAccount', to: ROUTE_PATHS.ACCOUNT, icon: 'user' }],
      }),
      followup: () => ({
        text: {
          vi: 'Mỗi bài tin 30s, mỗi nhiệm vụ, mỗi đánh giá sản phẩm và mỗi mã giới thiệu đều áp dụng quy tắc thưởng minh bạch, chống cộng trùng.',
          en: 'Every 30s article, mission, product review, and referral code rewards strictly once.',
        },
        actions: [{ labelKey: 'chatbot.actPoints', to: ROUTE_PATHS.POINTS, icon: 'coin' }],
      }),
    },
  ]
}

function buildLocalBotReply(rawInput, explicitProduct = null) {
  const q = normalizeText(rawInput)

  const matchedProd = explicitProduct || findMatchedProduct(q)
  if (matchedProd) {
    chatbotState.lastTopic = 'product_detail'
    chatbotState.lastProductId = matchedProd.id
    return formatProductConsultation(matchedProd)
  }

  if (chatbotState.lastTopic === 'product_detail' && chatbotState.lastProductId && FOLLOWUP_PATTERN.test(q)) {
    const prevProd = PRODUCTS_MOCK.find((p) => p.id === chatbotState.lastProductId)
    if (prevProd?.aiGuide) {
      return {
        text: {
          vi: `Thông tin bổ sung cho ${prevProd.name}:\n• Liều dùng: ${prevProd.aiGuide.dosage || prevProd.aiGuide.usage}\n• Phối trộn: ${prevProd.aiGuide.compatibility || 'Theo hướng dẫn kỹ thuật viên'}\n• An toàn: ${prevProd.aiGuide.safety}\n• Lưu ý nhanh: ${prevProd.aiGuide.faq || prevProd.aiGuide.reward}`,
          en: `More on ${prevProd.name}:\n• Dosage: ${prevProd.aiGuide.dosage || prevProd.aiGuide.usage}\n• Safety: ${prevProd.aiGuide.safety}`,
        },
        actions: [{ labelKey: 'chatbot.actProducts', to: `${ROUTE_PATHS.PRODUCTS}/${prevProd.id}`, icon: 'grid' }],
      }
    }
  }

  if (/^(xin chao|chao|hello|hi|alo|hey)\b/.test(q) && q.length < 28) {
    const shortName = getShortName(memberState.user.name || 'bạn')
    return {
      text: {
        vi: `Chào ${shortName}! Bạn cần em tư vấn sản phẩm nào trong ${PRODUCTS_MOCK.length} vật tư của ${STORE_INFO.name}, hay kiểm tra điểm thưởng & nhiệm vụ hôm nay ạ?`,
        en: `Hi ${shortName}! Which of our ${PRODUCTS_MOCK.length} ${STORE_INFO.name} products or loyalty perks can I help with today?`,
      },
      actions: [
        { labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' },
        { labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' },
      ],
    }
  }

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
    chatbotState.lastTopic = bestTopic.id
    return bestTopic.reply()
  }

  return {
    text: {
      vi: `Xin lỗi, em chưa có đủ dữ liệu xác thực cho nội dung này. Em hỗ trợ tốt nhất các chủ đề của ${STORE_INFO.name}: tư vấn chuyên sâu đủ ${PRODUCTS_MOCK.length} sản phẩm vật tư, phối trộn phân thuốc, điểm thưởng & voucher, 8 nhiệm vụ, đọc tin 30s, mã QR và lịch hội thảo.`,
      en: `Sorry, I don't have verified data for that. I can best assist with all ${PRODUCTS_MOCK.length} ${STORE_INFO.name} supplies, dosage & mixing, loyalty points, missions, and workshops.`,
    },
    actions: [
      { labelKey: 'chatbot.actProducts', to: ROUTE_PATHS.PRODUCTS, icon: 'grid' },
      { labelKey: 'chatbot.actMissions', to: ROUTE_PATHS.MISSIONS, icon: 'sparkle' },
      { labelKey: 'chatbot.actCropReport', to: ROUTE_PATHS.CROP_REPORT, icon: 'camera' },
    ],
  }
}

function resolveRuntimeApiKey() {
  return String(chatbotState.sessionApiKey || ENV_CONFIG.geminiApiKey || '').trim()
}

function buildCompactSystemPrompt(userText, explicitProduct = null) {
  const shortCatalog = PRODUCTS_MOCK.map(
    (p) => `- ${p.name} [${p.category}] (${p.crops?.join('/') || 'Đa dụng'}): ${p.short}`,
  ).join('\n')

  const relevant = selectRelevantProducts(userText, explicitProduct)
  const deepDossiers = relevant
    .map((p) => {
      const g = p.aiGuide || {}
      return [
        `[${p.name}] (${p.category})`,
        g.ingredients ? `TP: ${g.ingredients}` : null,
        g.benefits ? `CD: ${g.benefits}` : null,
        g.stage ? `GD: ${g.stage}` : null,
        g.dosage ? `Liều: ${g.dosage}` : null,
        g.usage ? `Dùng: ${g.usage}` : null,
        g.compatibility ? `Phối trộn: ${g.compatibility}` : null,
        g.safety ? `An toàn: ${g.safety}` : null,
        g.faq ? `FAQ: ${g.faq}` : null,
        g.reward ? `Điểm: ${g.reward}` : null,
      ]
        .filter(Boolean)
        .join(' | ')
    })
    .join('\n')

  return [
    `Trợ lý kỹ thuật nông nghiệp AI của "${STORE_INFO.name}" (Nông Dược HAI). Trả lời SIÊU NHANH, súc tích, rõ ý (gạch đầu dòng ngắn, tối đa ~140 từ trừ khi hỏi sâu), tự nhiên bằng tiếng Việt (hoặc tiếng Anh nếu khách hỏi tiếng Anh).`,
    `Khách hàng: ${memberState.user.name}, vườn ${memberState.farm.crop} ${memberState.farm.area}ha (${memberState.farm.province}), ${availablePoints.value}đ khả dụng, ${pendingPoints.value}đ chờ, NV ${completedMissionsCount.value}/${memberState.missions.length}, mã QR ${memberState.referral.code}. Quy tắc mua hàng: cứ 10.000 VNĐ = 1 điểm tính trên tổng 1 hóa đơn / 1 lần mua (làm tròn xuống, nhân hệ số hạng ×1,0 / ×1,1 / ×1,2).`,
    `Danh mục đủ ${PRODUCTS_MOCK.length} SP (KHÔNG niêm yết giá bán):`,
    shortCatalog,
    `Hồ sơ kỹ thuật chi tiết các SP liên quan nhất:`,
    deepDossiers,
    'Quy tắc: Ưu tiên bám sát hồ sơ kỹ thuật trên (thành phần, giai đoạn, liều tham khảo, phối trộn). Với thuốc BVTV luôn nhắc nguyên tắc 4 ĐÚNG & gợi ý gửi ảnh Báo cáo tình trạng cây.',
  ].join('\n')
}

/**
 * Streams reply live from Gemini SSE (`streamGenerateContent?alt=sse`) directly into the bot message
 * so the user sees the first words in ~0.8–1.2s instead of waiting for full completion.
 */
async function streamGeminiReply(userText, product = null, onChunk = null) {
  const apiKey = resolveRuntimeApiKey()
  if (!apiKey) return null

  const systemPrompt = buildCompactSystemPrompt(userText, product)
  const recentHistory = chatbotState.messages
    .slice(-5)
    .filter((m) => m.id !== 'm-welcome' && (typeof m.text === 'string' ? m.text : m.text?.vi))
    .slice(0, -1) // exclude the just-appended user msg because we append it cleanly below
    .map((m) => ({
      role: m.role === CHAT_ROLES.USER ? 'user' : 'model',
      parts: [{ text: typeof m.text === 'string' ? m.text : m.text.vi }],
    }))

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [...recentHistory, { role: 'user', parts: [{ text: userText }] }],
    generationConfig: { temperature: 0.4, maxOutputTokens: 320 },
  })

  let lastErr = ''
  for (const model of ENV_CONFIG.geminiModels) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 12000)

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
        let msg = `HTTP ${res.status}`
        try {
          const errJson = await res.json()
          msg = `HTTP ${res.status}: ${errJson?.error?.message || res.statusText}`
        } catch {
          // ignore
        }
        lastErr = `${model} (${msg})`
        continue
      }

      if (!res.body || typeof res.body.getReader !== 'function') {
        clearTimeout(timer)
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
        if (combined.trim()) {
          if (onChunk) onChunk(combined.trim())
          chatbotState.activeModel = model
          chatbotState.lastApiError = ''
          return combined.trim()
        }
        continue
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
              if (onChunk) onChunk(fullText)
            }
          } catch {
            // partial JSON line, wait for next chunk
          }
        }
      }

      clearTimeout(timer)
      const trimmed = fullText.trim()
      if (!trimmed) {
        lastErr = `${model} (phản hồi rỗng)`
        continue
      }

      chatbotState.activeModel = model
      chatbotState.lastApiError = ''
      return trimmed
    } catch (err) {
      clearTimeout(timer)
      lastErr = `${model} (${err?.name === 'AbortError' ? 'Quá thời gian' : err?.message || 'Lỗi mạng'})`
    }
  }

  chatbotState.lastApiError = lastErr
  return null
}

export const chatbotService = {
  async send(text, { product = null } = {}) {
    const clean = String(text || '').trim()
    if (!clean || chatbotState.typing) return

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
    setTimeout(() => {
      userMsg.status = 'received'
    }, 120)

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

    if (resolveRuntimeApiKey()) {
      finalStreamText = await streamGeminiReply(clean, matched, (partialText) => {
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
      })
    }

    userMsg.status = 'received'
    chatbotState.typing = false

    if (finalStreamText) {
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
      await wait(180)
      const localReply = buildLocalBotReply(clean, matched)
      appendChatMessage({
        role: CHAT_ROLES.BOT,
        ...localReply,
      })
    }

    if (!chatbotState.open) {
      chatbotState.unreadCount += 1
      playChime('chat')
    }
  },

  async askAboutProduct(product) {
    if (!product) return
    chatbotState.open = true
    chatbotState.unreadCount = 0
    const prompt = `Tư vấn chi tiết công dụng, giai đoạn, liều dùng và lưu ý phối trộn của "${product.name}"`
    await this.send(prompt, { product })
  },

  setSessionApiKey(key) {
    chatbotState.sessionApiKey = String(key || '').trim()
    chatbotState.lastApiError = ''
    chatbotState.activeModel = resolveRuntimeApiKey() ? ENV_CONFIG.geminiModels[0] : ''
  },

  reset() {
    resetChatConversation()
  },
}
