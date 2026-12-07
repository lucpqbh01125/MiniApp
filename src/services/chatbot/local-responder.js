import { LOYALTY_RULES, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { PRODUCTS_MOCK } from '@/mocks/catalog.mock'
import { chatbotState, memberState } from '@/stores'
import { getShortName, normalizeSearchText } from '@/utils'
import { createReplyDeck, getTimeGreetingVi, trySolveMath } from './deck.util'
import { FUN_JOKES_AND_RIDDLES } from './fun-prompts.data'
import { buildKnowledgeTopics } from './knowledge.topics'
import { findMatchedProduct, FOLLOWUP_PATTERN } from './matcher'

const replyDeck = createReplyDeck()
let pendingRiddleAnswer = null

export function resetLocalResponderState() {
  pendingRiddleAnswer = null
  replyDeck.clear()
}

function pickFresh(poolKey, variants) {
  return replyDeck.pick(poolKey, variants)
}

function formatProductConsultation(product, rawQuery = '') {
  const guide = product.aiGuide || {}
  const normalizedQuery = normalizeSearchText(rawQuery)
  const shortName = getShortName(memberState.user.name || 'bạn')
  const crop = memberState.farm.crop || 'vườn nhà'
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
    `Want me to calculate exact tank dosage or mixing tips for your ${crop}?`,
  ]
    .filter((line) => line !== null)
    .join('\n')

  return { text: { vi: viLines, en: enLines }, actions }
}

function tryConversationalIntents(rawInput, normalizedQuery) {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const crop = memberState.farm.crop || 'vườn nhà'
  const province = memberState.farm.province || 'chỗ bạn'
  const timeSlot = getTimeGreetingVi()

  if (pendingRiddleAnswer && !/\b(do vui|ke chuyen|tho|tinh|gia|diem|phan|thuoc)\b/.test(normalizedQuery)) {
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

  const mathResult = trySolveMath(rawInput)
  if (mathResult) {
    if (mathResult.divZero) {
      return {
        text: {
          vi: `Á à ${shortName} định hack não em bằng phép chia cho 0 hả 😆! Phép này máy tính cũng bó tay luôn đó — thử đổi số khác xem em tính nhanh cỡ nào nè?`,
          en: `Haha trying to divide by zero ${shortName}? Give me another calculation and watch how fast I solve it!`,
        },
        actions: [],
      }
    }
    const vi = pickFresh('intent_math', [
      `Bấm máy trong 0,01 giây nè ${shortName} ⚡: ${mathResult.expr} = ${mathResult.result}! Chuẩn không cần chỉnh luôn — ${shortName} đang tính tiền phân bón, diện tích vườn hay thử độ nhanh của em đó? 😉`,
      `Dễ ợt luôn ${shortName} ơi 😎! ${mathResult.expr} = ${mathResult.result} nha. Còn phép tính nào hay cần em tính luôn lượng phân theo diện tích vườn không?`,
      `Ting! Đáp án là ${mathResult.result} (${mathResult.expr}) nha ${shortName} ✨! Tính nhanh vậy xứng đáng mấy điểm nè, hay cần em tính tiếp bài khác?`,
    ])
    return { text: { vi, en: `${mathResult.expr} = ${mathResult.result}! Need another quick calculation?` }, actions: [] }
  }

  if (/\b(may gio|gio roi|hom nay thu may|ngay bao nhieu|ngay may|what time|what date)\b/.test(normalizedQuery)) {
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

  if (/\b(ke chuyen|chuyen cuoi|do vui|lam tho|doc tho|hat di|chem gio|vui ve|hai huoc|joke|riddle|poem)\b/.test(normalizedQuery)) {
    const funItem = pickFresh('intent_fun', FUN_JOKES_AND_RIDDLES)
    if (funItem.type === 'riddle') pendingRiddleAnswer = funItem.answer
    return {
      text: {
        vi: funItem.vi.replace(/\{name\}/g, shortName),
        en: `Here's a quick smile for you ${shortName} 😄: Why did the farmer win an award? Because he was outstanding in his field! Want another one?`,
      },
      actions: [],
    }
  }

  if (/^(xin chao|chao|hello|hi|hii+|helo|alo|a lo|hey|yo|e|oi|chao buoi|good morning|good evening)\b/.test(normalizedQuery) && normalizedQuery.length < 36) {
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

  if (/\b(ten gi|la ai|ai tao|may tuoi|nam hay nu|gioi tinh|nguoi yeu|ny chua|o dau ra|bot hay nguoi|who are you|your name)\b/.test(normalizedQuery)) {
    const vi = pickFresh('intent_identity', [
      `Em là Trợ lý AI nhà ${STORE_INFO.name} — không tuổi, không biết buồn ngủ, sạc pin bằng niềm vui của nhà vườn đó ${shortName} 😆! Còn ${shortName} nay tâm trạng thế nào, có chuyện gì vui kể em hóng với?`,
      `Gọi em là Bé AI Nông Dược HAI cho thân thương nha ${shortName} 🌱! Điểm mạnh của em là rep tin nhắn siêu tốc và rành rọt chuyện cây trồng lẫn tích điểm. ${shortName} muốn test độ thông minh của em bằng câu nào nữa không?`,
      `Em là AI chính hiệu, sinh ra để đồng hành 24/7 cùng ${shortName} chứ chưa có người yêu đâu nha 🤭! Mà thôi chuyển qua chuyện chính — nay ${shortName} cần em giúp việc gì nè?`,
    ])
    return { text: { vi, en: `I'm the ${STORE_INFO.name} AI Assistant — awake 24/7 and super fast! What would you like to ask me next, ${shortName}?` }, actions: [] }
  }

  if (/\b(mua to|troi mua|mua roi|nang nong|troi nang|nang qua|nong qua|lanh qua|gio to|bao|thoi tiet|weather|rain|hot)\b/.test(normalizedQuery)) {
    const vi = pickFresh('intent_weather', [
      `Thời tiết dạo này "sáng nắng chiều mưa" y như tâm trạng tuổi mới lớn ha ${shortName} 🌦️! Mà nếu trời mưa ẩm kéo dài, ${shortName} nhớ kiểm tra thoát nước gốc cây cho đỡ úng rễ nha. Chỗ ${province} nhà ${shortName} hôm nay mưa hay nắng thế?`,
      `Nghe tới thời tiết là em lo cho vườn ${crop} liền đó ${shortName} ☀️💧! Trời nắng gắt thì tránh phun thuốc buổi trưa, còn mưa xong thì ưu tiên dưỡng rễ sinh học. Bên ${shortName} mấy hôm nay thời tiết có dễ chịu không?`,
      `Trời đất thay đổi thất thường thiệt chứ ${shortName} ơi 😅! Nhớ giữ sức khỏe cho mình trước rồi mới chăm cây khỏe được nha. Thời tiết kiểu này vườn nhà ${shortName} có bị sốc lá hay rụng trái không?`,
    ])
    return { text: { vi, en: `Weather has been wild lately! How is it over in ${province} today — rain or sunshine for your ${crop}?` }, actions: [] }
  }

  if (/\b(an com|an gi|doi bung|uong nuoc|ca phe|tra sua|ngu chua|di ngu|met qua|chan qua|buon qua|vui qua|stress|ap luc|khoe khong|lam gi do|dang lam gi)\b/.test(normalizedQuery)) {
    if (/\b(buon|met|chan|stress|ap luc)\b/.test(normalizedQuery)) {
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

  if (/\b(gia bao nhieu|bao nhieu tien|gia sao|mac khong|re khong|mua o dau|dat hang|ship|giao hang|khuyen mai|giam gia|price|cost|buy)\b/.test(normalizedQuery)) {
    const pointUnitText = LOYALTY_RULES.spendPerPoint.toLocaleString('vi-VN')
    const vi = pickFresh('intent_price', [
      `Bật mí nhẹ cho ${shortName} nha 😉: Trên app tụi em không niêm yết giá cứng vì giá vật tư hay có ưu đãi theo mùa vụ & số lượng! ${shortName} bấm liên hệ cửa hàng hoặc nhắn Zalo OA là có báo giá đẹp nhất kèm tích điểm ${pointUnitText}đ = 1đ luôn.\n\n${shortName} đang quan tâm món nào và định lấy cỡ bao nhiêu bao/chai để em gợi ý combo tiết kiệm nhất?`,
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

  if (/\b(gioi qua|thong minh|xuat sac|tuyet voi|xin xo|de thuong|cute|ngu|ngoc|cham qua|sai roi|xao|chan the|te qua|do hoi)\b/.test(normalizedQuery)) {
    if (/\b(ngu|ngoc|cham|sai|xao|te|do hoi)\b/.test(normalizedQuery)) {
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

  if (/\b(cam on|thank|tks|tk|bye|tam biet|hen gap|ngu ngon|good night|see ya)\b/.test(normalizedQuery)) {
    const vi = pickFresh('intent_thanks_bye', [
      `Không có chi đâu ${shortName} ơi 💛! Bất cứ lúc nào cần hỏi chuyện vườn tược hay tán gẫu cứ gõ em liền nha. Trước khi đi, ${shortName} có muốn điểm danh nhẹ lấy +${LOYALTY_RULES.dailyCheckinPoints}đ không nè?`,
      `Rất vui được hỗ trợ ${shortName} nha ✨! Chúc ${shortName} luôn vui khỏe, vườn cây xanh tốt bội thu 🌱 — lúc nào rảnh quay lại tám tiếp với em nhé!`,
      `Dạ vâng, em luôn trực sẵn ở góc màn hình chờ ${shortName} 😉! Có nhớ ra câu hỏi nào bất chợt thì cứ nhắn liền nha?`,
    ])
    return { text: { vi, en: `Anytime ${shortName}! Wishing you a great day and thriving crops — ping me whenever you're back!` }, actions: [] }
  }

  if (
    /^(ok|oke|okay|uk|u|uh|um|da|vang|roi|duoc|dc|hay|ngon|xin|dep|haha+|hihi+|hehe+|kkk+|lol|test|123+|alo+|\.+|\?+|!+)$/.test(normalizedQuery) ||
    normalizedQuery.length <= 2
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

  return { text: { vi, en }, actions: [] }
}

/** Bộ trả lời nội bộ (fallback nhanh khi AI offline/bận) */
export function buildLocalBotReply(rawInput, explicitProduct = null) {
  const normalizedQuery = normalizeSearchText(rawInput)

  const matchedProduct = explicitProduct || findMatchedProduct(normalizedQuery)
  if (matchedProduct) {
    pendingRiddleAnswer = null
    chatbotState.lastTopic = 'product_detail'
    chatbotState.lastProductId = matchedProduct.id
    return formatProductConsultation(matchedProduct, rawInput)
  }

  if (
    chatbotState.lastTopic === 'product_detail' &&
    chatbotState.lastProductId &&
    (FOLLOWUP_PATTERN.test(normalizedQuery) || /\b(lieu|pha|phoi tron|an toan|gia|cach dung)\b/.test(normalizedQuery))
  ) {
    const previousProduct = PRODUCTS_MOCK.find((product) => product.id === chatbotState.lastProductId)
    if (previousProduct?.aiGuide) {
      return formatProductConsultation(previousProduct, rawInput)
    }
  }

  const conversationalReply = tryConversationalIntents(rawInput, normalizedQuery)
  if (conversationalReply) return conversationalReply

  const topics = buildKnowledgeTopics(pickFresh)
  if (chatbotState.lastTopic && FOLLOWUP_PATTERN.test(normalizedQuery)) {
    const previousTopic = topics.find((topic) => topic.id === chatbotState.lastTopic)
    if (previousTopic?.followup) return previousTopic.followup()
  }

  let bestTopic = null
  let bestScore = 0
  for (const topic of topics) {
    let score = 0
    for (const pattern of topic.patterns) {
      const matches = normalizedQuery.match(new RegExp(pattern.source, 'g'))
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

  return buildDynamicCatchAll(rawInput)
}
