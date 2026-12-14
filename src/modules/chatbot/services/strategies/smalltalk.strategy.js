import { LOYALTY_RULES, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { formatCurrency } from '@/utils'
import { getTimeGreetingVi } from '../deck.util'

export const smalltalkStrategy = {
  id: 'smalltalk',
  handle(context) {
    const { normalizedQuery, shortName, crop, province, pickFresh } = context
    const timeSlot = getTimeGreetingVi()

    if (/\b(may gio|gio roi|hom nay thu may|ngay bao nhieu|ngay may|what time|what date)\b/.test(normalizedQuery)) {
      const now = new Date()
      const hoursPadded = String(now.getHours()).padStart(2, '0')
      const minutesPadded = String(now.getMinutes()).padStart(2, '0')
      const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
      const dayStr = days[now.getDay()]
      const dateStr = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`
      const vi = pickFresh('intent_time', [
        `Đồng hồ đang điểm ${hoursPadded}:${minutesPadded}, hôm nay là ${dayStr}, ngày ${dateStr} nha ${shortName} ⏰! Giờ này ${shortName} đang nghỉ ngơi hay chuẩn bị ra thăm vườn thế?`,
        `Bây giờ là ${hoursPadded}:${minutesPadded} (${dayStr} · ${dateStr}) nè ${shortName} ✨! Tranh thủ giờ này hỏi em vài mẹo chăm ${crop} hay điểm danh nhận +${LOYALTY_RULES.dailyCheckinPoints}đ không?`,
      ])
      return { text: { vi, en: `It's ${hoursPadded}:${minutesPadded} on ${dateStr}. How is your day going, ${shortName}?` }, actions: [] }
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
      const pointUnitText = formatCurrency(LOYALTY_RULES.spendPerPoint)
      const vi = pickFresh('intent_price', [
        `Bật mí nhẹ cho ${shortName} nha 😉: Trên app tụi em không niêm yết giá cứng vì giá vật tư hay có ưu đãi theo mùa vụ & số lượng! ${shortName} bấm liên hệ cửa hàng hoặc nhắn Zalo OA là có báo giá đẹp nhất kèm tích điểm ${pointUnitText} = 1 điểm luôn.\n\n${shortName} đang quan tâm món nào và định lấy cỡ bao nhiêu bao/chai để em gợi ý combo tiết kiệm nhất?`,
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
  },
}
