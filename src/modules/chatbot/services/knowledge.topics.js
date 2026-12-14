import { LOYALTY_RULES, MISSION_RULES, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { formatCurrency } from '@/utils'
import { PRODUCTS_MOCK } from '@/mocks/catalog.mock'
import {
  activeVouchersCount,
  availablePoints,
  completedMissionsCount,
  currentTier,
  memberState,
  pendingPoints,
} from '@/stores'
import { getShortName } from '@/utils'
import { eventService } from '@/services/event.service'

/** Xây dựng danh sách chủ đề nghiệp vụ (điểm, nhiệm vụ, QR, tin tức, bệnh cây, sản phẩm, sự kiện, cửa hàng) */
export function buildKnowledgeTopics(pickFresh) {
  const shortName = getShortName(memberState.user.name || 'bạn')
  const avail = availablePoints.value
  const pend = pendingPoints.value
  const tierVi = currentTier.value.code === 'gold' ? 'Vàng' : currentTier.value.code === 'silver' ? 'Bạc' : 'Thành viên'
  const mult = currentTier.value.multiplier || '×1,0'
  const activeVouchers = activeVouchersCount.value
  const totalMissions = memberState.missions.length
  const doneMissions = completedMissionsCount.value
  const nextMission = memberState.missions.find((mission) => !mission.completed)
  const refCode = memberState.referral.code
  const invitedCount = memberState.referral.invited.length
  const crop = memberState.farm.crop || 'Sầu riêng'
  const area = memberState.farm.area || 2
  const province = memberState.farm.province || 'Đắk Lắk'
  const nextEvent = eventService.getUpcoming()[0]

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
            `Bí kíp gom điểm thần tốc cho ${shortName} 🚀:\n• Mua hàng: ${formatCurrency(LOYALTY_RULES.spendPerPoint)} = 1 điểm trên tổng hóa đơn (nhân ${mult})\n• Điểm danh hằng ngày: +${LOYALTY_RULES.dailyCheckinPoints}đ trong 1 giây\n• Đọc tin ${LOYALTY_RULES.newsReadDurationSeconds}s: +${LOYALTY_RULES.newsReadRewardPoints}đ/bài\n• Đánh giá sản phẩm mới: +${LOYALTY_RULES.newProductReviewPoints}đ\n\n${shortName} muốn làm thử cái dễ ăn điểm nhất ngay bây giờ không?`,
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
          vi: nextEvent
            ? pickFresh('topic_events', [
                `Sắp có kèo hay lắm nha ${shortName} 📅: "${nextEvent.title}" lúc ${nextEvent.time} tại ${nextEvent.place}! Đăng ký xong check-in QR còn gom thêm điểm thưởng nữa đó.\n\n${shortName} có sắp xếp ghé giao lưu cùng anh em nhà vườn không nè?`,
                `Note lịch ngay ${shortName} ơi ✨: Hội thảo "${nextEvent.title}" (${nextEvent.time}, ${nextEvent.place}) đang mở giữ chỗ, đi vừa học mẹo mới vừa nhận +${MISSION_RULES.joinEvent.rewardPoints}đ nhiệm vụ & +${LOYALTY_RULES.eventRegisterPoints}đ check-in!\n\n${shortName} muốn mở trang Sự kiện xem lịch trình chi tiết luôn không?`,
              ])
            : `Hiện lịch hội thảo mới đang được cập nhật nha ${shortName} 📅! Bạn thích chủ đề về sầu riêng, cà phê hay lúa để em ghi nhận gợi ý cho cửa hàng nào?`,
          en: nextEvent
            ? `Upcoming workshop: "${nextEvent.title}" at ${nextEvent.time}. Register & QR check-in for bonus points! Want to save a seat?`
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
