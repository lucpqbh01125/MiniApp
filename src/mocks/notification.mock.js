import { NOTIFICATION_CATEGORIES as CAT, ROUTE_PATHS as R } from '@/constants'

function n(id, category, icon, tone, to, viTitle, viBody, enTitle, enBody, badge) {
  return {
    id,
    category,
    icon,
    tone,
    to,
    title: { vi: viTitle, en: enTitle },
    body: { vi: viBody, en: enBody },
    badge: badge ? { vi: badge, en: badge } : null,
  }
}

/**
 * 54 distinct, non-repetitive notification templates covering all 8 categories:
 * system, mission, points, news, referral, user, chatbot, achievement.
 */
export const NOTIFICATION_POOL = [
  // --- POINTS (8) ---
  n('p01', CAT.POINTS, 'coin', 'lg-emerald', R.POINTS, 'Cộng +120 điểm khả dụng', 'Hóa đơn vật tư HĐ 1128-207 đã mở khóa điểm: Cơ bản +100 · Hạng Bạc +10 · Mùa vụ +10.', '+120 available points credited', 'Invoice 1128-207 unlocked: Base +100 · Silver +10 · Seasonal +10.', '+120đ'),
  n('p02', CAT.POINTS, 'clock', 'lg-amber', R.POINTS, '+50 điểm đang chờ xác nhận', 'Khảo sát nhu cầu mùa vụ đã ghi nhận. Điểm sẽ khả dụng sau kỳ đổi trả.', '+50 pending points recorded', 'Seasonal survey logged. Points unlock after the return window.', '+50 chờ'),
  n('p03', CAT.POINTS, 'sparkle', 'lg-gold', R.POINTS, 'Ưu đãi nhân đôi điểm mùa mưa', 'Mua phân bón hữu cơ vi sinh và chế phẩm phòng nấm trong tuần này được ×2 điểm.', 'Double points rainy season', 'Earn 2× points on organic bio-fertilizers and preventive care this week.', '×2 điểm'),
  n('p04', CAT.POINTS, 'ticket', 'lg-rose', R.VOUCHERS, 'Voucher tháng 12 sắp hết hạn', 'Bạn còn 1 voucher hiệu lực trong Ví ưu đãi. Đừng quên xuất trình mã QR tại quầy.', 'December voucher expiring soon', 'You have an active voucher in your wallet. Present the QR code at checkout.', 'Ví ưu đãi'),
  n('p05', CAT.POINTS, 'gift', 'lg-amber', R.VOUCHERS, 'Đủ điểm đổi Voucher chăm sóc vườn', 'Số dư khả dụng của bạn đã vượt mốc 200 điểm — đổi ngay ưu đãi giảm trực tiếp.', 'Ready to redeem Garden Voucher', 'Your available balance exceeds 200 pts — redeem your reward now.', '200đ'),
  n('p06', CAT.POINTS, 'coin', 'lg-emerald', R.POINTS, 'Hóa đơn nông dược đã cộng thưởng', 'Đơn phân Kali trắng nuôi trái vừa cộng thêm +35 điểm vào ví hội viên.', 'Fertilizer order points added', 'Your White Potassium order just earned +35 member points.', '+35đ'),
  n('p07', CAT.POINTS, 'crown', 'lg-gold', R.POINTS, 'Sắp thăng Hạng Vàng (×1,2 điểm)', 'Chi tiêu tích lũy của bạn đã đạt 72% chặng đường lên Hạng Vàng.', 'Close to Gold Tier (1.2×)', 'You have reached 72% of the way to Gold Tier privileges.', '72%'),
  n('p08', CAT.POINTS, 'coin', 'lg-teal', R.POINTS, 'Điểm chờ từ sự kiện đã xác nhận', 'Lượt check-in hội thảo kỹ thuật tháng trước đã chuyển sang điểm khả dụng.', 'Event points unlocked', 'Your check-in points from last month workshop are now available.', '+20đ'),

  // --- MISSION (7) ---
  n('m01', CAT.MISSION, 'sparkle', 'lg-violet', R.MISSIONS, 'Nhiệm vụ điểm danh hôm nay đang chờ', 'Chạm điểm danh hằng ngày để nhận ngay +15 điểm thưởng và giữ chuỗi hoạt động.', 'Daily check-in mission ready', 'Tap daily check-in to earn +15 points and keep your streak.', '+15đ'),
  n('m02', CAT.MISSION, 'book', 'lg-emerald', R.NEWS, 'Còn 1 bài viết để xong nhiệm vụ Đọc tin', 'Đọc thêm 1 bài kiến thức đủ 30 giây để hoàn thành nhiệm vụ +25 điểm.', '1 article left for Reading mission', 'Read 1 more guide for 30 seconds to claim +25 bonus points.', '+25đ'),
  n('m03', CAT.MISSION, 'camera', 'lg-rose', R.ACCOUNT, 'Nhiệm vụ Cập nhật ảnh đại diện (+20đ)', 'Tải lên ảnh đại diện vườn của bạn để nhận ngay +20 điểm hội viên.', 'Update avatar mission (+20 pts)', 'Upload a custom profile photo to earn +20 member points.', '+20đ'),
  n('m04', CAT.MISSION, 'qr', 'lg-teal', R.ACCOUNT, 'Thử quét mã QR nhận +25 điểm', 'Quét mã giới thiệu của một nhà vườn khác để hoàn tất nhiệm vụ kết nối.', 'Scan QR mission (+25 pts)', 'Scan another member QR code to complete the networking task.', '+25đ'),
  n('m05', CAT.MISSION, 'calendar', 'lg-sky', R.EVENTS, 'Nhiệm vụ Tham gia hội thảo tháng 12', 'Đăng ký 1 buổi hội thảo kỹ thuật sắp tới để nhận thêm +30 điểm nhiệm vụ.', 'Workshop mission available', 'Register for an upcoming workshop to earn +30 mission points.', '+30đ'),
  n('m06', CAT.MISSION, 'heart', 'lg-gold', R.NEWS, 'Tương tác cộng đồng nhận +20 điểm', 'Thả tim bài viết hoặc viết đánh giá sản phẩm để hoàn tất nhiệm vụ tương tác.', 'Community interaction mission', 'Like an article or review a product to claim +20 points.', '+20đ'),
  n('m07', CAT.MISSION, 'user', 'lg-indigo', R.ACCOUNT, 'Hoàn thiện hồ sơ cá nhân (+30đ)', 'Cập nhật giới thiệu vườn và độ tuổi để kỹ thuật viên tư vấn chính xác hơn.', 'Complete profile mission (+30 pts)', 'Update your bio and age for tailored agronomy guidance.', '+30đ'),

  // --- NEWS (7) ---
  n('nw01', CAT.NEWS, 'book', 'lg-emerald', `${R.NEWS}/sau-dot-mua`, 'Bài mới: Kiểm tra vườn sau đợt mưa', 'Đọc đủ 30 giây để nhận +10 điểm và ghi nhớ 4 bước kiểm tra rễ – lá an toàn.', 'New guide: Post-rain garden check', 'Read for 30 seconds to earn +10 pts and learn 4 safe checks.', '+10đ'),
  n('nw02', CAT.NEWS, 'book', 'lg-teal', `${R.NEWS}/chuan-bi-cau-hoi`, 'Mẹo chụp ảnh lá khi cây có dấu hiệu lạ', 'Hướng dẫn 3 góc chụp giúp kỹ thuật viên chẩn đoán nhanh bệnh đốm lá, thối rễ.', 'How to photograph leaf symptoms', '3 simple photo angles for accurate technician diagnosis.', '+10đ'),
  n('nw03', CAT.NEWS, 'book', 'lg-sky', `${R.NEWS}/dat-truoc-dong-xuan`, 'Mở đăng ký đặt trước giống lúa Đông Xuân', 'Cập nhật lịch giao giống ST25, OM18 và ưu đãi giữ suất cho nhà vườn.', 'Winter-Spring rice seed schedule', 'Pre-order dates for ST25 & OM18 seeds are now open.', 'Mới'),
  n('nw04', CAT.NEWS, 'book', 'lg-amber', `${R.NEWS}/chuong-trinh-mua-mua`, 'Lịch chăm sóc sầu riêng giai đoạn nuôi trái', 'Lưu ý cân đối Kali và Trung vi lượng để cơm vàng, hạn chế sượng trái.', 'Durian fruit-filling nutrition tips', 'Balance Potassium and micronutrients for healthy fruit fill.', '+10đ'),
  n('nw05', CAT.NEWS, 'book', 'lg-emerald', R.NEWS, 'Cập nhật kiến thức phòng nấm Phytophthora', 'Giải pháp kết hợp Trichoderma sinh học giúp bảo vệ vùng rễ mùa mưa ẩm.', 'Phytophthora root protection guide', 'Combining Trichoderma bio-care to protect roots in wet weather.', 'Kỹ thuật'),
  n('nw06', CAT.NEWS, 'book', 'lg-indigo', R.NEWS, 'So sánh phân hữu cơ vi sinh và NPK khoáng', 'Hiểu đúng vai trò từng dòng phân bón để tiết kiệm chi phí đầu tư vụ mới.', 'Organic bio vs mineral NPK guide', 'Choose the right fertilizer mix for higher yield and soil health.', 'Đọc ngay'),
  n('nw07', CAT.NEWS, 'book', 'lg-gold', R.NEWS, 'Lưu ý an toàn khi phun thuốc BVTV', 'Đọc kỹ nguyên tắc 4 đúng và thời gian cách ly trước thu hoạch.', 'Safe crop protection reminders', 'Review the 4-Right principles and pre-harvest intervals.', 'An toàn'),

  // --- REFERRAL (6) ---
  n('rf01', CAT.REFERRAL, 'users', 'lg-indigo', R.REFERRAL, 'Nguyễn Tuấn Anh vừa chia sẻ mã của bạn', 'Liên kết giới thiệu của bạn đang được nhiều nhà vườn Lâm Đồng quan tâm.', 'Nguyen Tuan Anh shared your code', 'Your referral link is gaining traction among Lam Dong growers.', 'Giới thiệu'),
  n('rf02', CAT.REFERRAL, 'qr', 'lg-teal', R.REFERRAL, 'Mời 1 nhà vườn mới nhận ngay +20 điểm', 'Người được mời cũng nhận +10 điểm chào mừng ngay khi hoàn tất đơn đầu.', 'Invite a grower for +20 pts', 'Your friend also gets +10 welcome points on their first order.', '+20đ'),
  n('rf03', CAT.REFERRAL, 'users', 'lg-emerald', R.REFERRAL, 'Phạm Quý Lực đã liên kết mạng lưới nhà vườn', 'Kết nối qua mã giới thiệu giúp cả hai nhận ưu đãi hội thảo chung.', 'Pham Quy Luc joined the network', 'Referral links unlock shared workshop perks for both growers.', 'Kết nối'),
  n('rf04', CAT.REFERRAL, 'gift', 'lg-amber', R.REFERRAL, 'Thưởng giới thiệu tháng 12 còn 4 suất', 'Mỗi tháng bạn được nhận thưởng tối đa 5 lượt giới thiệu hợp lệ.', '4 referral bonus slots left', 'You can earn up to 5 verified referral bonuses each month.', '4 suất'),
  n('rf05', CAT.REFERRAL, 'users', 'lg-sky', R.REFERRAL, 'Nguyễn Thị Huyền Trang vừa tham gia cộng đồng', 'Nhà vườn hồ tiêu Gia Lai vừa nhập mã giới thiệu từ Nguyễn Tuấn Anh.', 'Nguyen Thi Huyen Trang joined the community', 'A pepper grower from Gia Lai just activated a referral code.', 'Mới'),
  n('rf06', CAT.REFERRAL, 'qr', 'lg-violet', R.ACCOUNT, 'Mã QR cá nhân của bạn đã sẵn sàng', 'Đưa mã QR trong trang Tài khoản để bạn bè quét trực tiếp tại vườn.', 'Your personal QR is ready', 'Show your Account QR code for instant scanning on site.', 'QR'),

  // --- USER / COMMUNITY (7) ---
  n('us01', CAT.USER, 'star', 'lg-gold', R.REVIEWS, 'Nguyễn Tuấn Anh vừa đánh giá 5★ Phân hữu cơ', '“Rễ tơ ra khỏe sau 2 tuần bón, đất tơi xốp hơn hẳn vụ trước.”', 'Nguyen Tuan Anh rated Bio-Fertilizer 5★', '“Stronger feeder roots after 2 weeks, much looser soil.”', '5★'),
  n('us02', CAT.USER, 'star', 'lg-sky', R.REVIEWS, 'Phạm Quý Lực khen giống lúa ST25 hiệu quả', 'Nhà vườn Đồng Tháp vừa chia sẻ trải nghiệm thực tế vụ lúa Thu Đông.', 'Pham Quy Luc reviewed ST25 seeds', 'A Dong Thap rice grower shared field results.', 'Đánh giá'),
  n('us03', CAT.USER, 'users', 'lg-teal', R.EVENTS, 'Nguyễn Viết Khánh đã đăng ký Hội thảo cà phê', '42 nhà vườn đã giữ chỗ cho buổi chia sẻ kỹ thuật ngày 18/12.', 'Nguyen Viet Khanh joined the workshop', '42 growers have reserved seats for the Dec 18 workshop.', 'Sự kiện'),
  n('us04', CAT.USER, 'heart', 'lg-rose', R.REVIEWS, 'Đánh giá của bạn nhận thêm lượt Hữu ích', 'Nguyễn Thị Huyền Trang và 2 nhà vườn khác thấy nhận xét của bạn hữu ích.', 'Your review got helpful votes', 'Nguyen Thi Huyen Trang and 2 others marked your review helpful.', 'Hữu ích'),
  n('us05', CAT.USER, 'sprout', 'lg-emerald', R.FARM, 'Gợi ý chăm vườn từ Nguyễn Viết Khánh', 'Hội viên Vàng Tiền Giang chia sẻ lịch tưới giữ ẩm cho sầu riêng nuôi trái.', 'Care tip from Nguyen Viet Khanh', 'Gold member shared moisture tips for fruit-filling durian.', 'Chia sẻ'),
  n('us06', CAT.USER, 'camera', 'lg-amber', R.CROP_REPORT, 'Kỹ thuật viên đã phản hồi 12 báo cáo hôm nay', 'Gửi ảnh lá hoặc gốc cây rõ nét để được tư vấn trong giờ làm việc.', '12 crop reports answered today', 'Send clear leaf/root photos for timely technician advice.', 'Kỹ thuật'),
  n('us07', CAT.USER, 'users', 'lg-indigo', R.PRODUCTS, 'Sản phẩm được nhà vườn xem nhiều nhất tuần', 'NPK 16-16-8+TE và Hữu cơ HAI Bio-Humic đang dẫn đầu lượt quan tâm.', 'Top viewed products this week', 'NPK 16-16-8+TE and HAI Bio-Humic lead interest.', 'Nổi bật'),

  // --- CHATBOT (6) ---
  n('cb01', CAT.CHATBOT, 'bot', 'lg-emerald', `${R.HOME}?chat=1`, 'Trợ lý ảo đã sẵn sàng tư vấn mùa vụ', 'Hỏi nhanh về phân bón sầu riêng, cà phê, lúa hoặc tra cứu điểm thưởng.', 'Garden Assistant is online', 'Ask about durian/coffee/rice care or check your points anytime.', 'AI'),
  n('cb02', CAT.CHATBOT, 'bot', 'lg-sky', `${R.HOME}?chat=1`, 'Mẹo: Hỏi trợ lý cách dùng mã QR', 'Bấm vào bong bóng chat góc phải để xem hướng dẫn quét mã nhận thưởng.', 'Tip: Ask Assistant about QR codes', 'Tap the chat bubble to learn how QR referral rewards work.', 'Gợi ý'),
  n('cb03', CAT.CHATBOT, 'bot', 'lg-amber', `${R.HOME}?chat=1`, 'Trợ lý vừa cập nhật dữ liệu giống vụ mới', 'Hỏi ngay về lịch đặt giống lúa Đông Xuân và vật tư đầu mùa.', 'Assistant updated seasonal data', 'Ask about Winter-Spring rice seeds and early-season supplies.', 'Cập nhật'),
  n('cb04', CAT.CHATBOT, 'bot', 'lg-teal', `${R.HOME}?chat=1`, 'Cần tra cứu nhanh quy định tích điểm?', 'Trợ lý ảo có thể giải thích rõ điểm chờ, điểm khả dụng và hạng thành viên.', 'Need loyalty rules explained?', 'Ask the assistant about pending vs available points and tiers.', 'Hỗ trợ'),
  n('cb05', CAT.CHATBOT, 'bot', 'lg-violet', `${R.HOME}?chat=1`, 'Gợi ý câu hỏi: Cây bị vàng lá làm gì?', 'Nhận ngay quy trình kiểm tra an toàn trước khi chọn sản phẩm phù hợp.', 'Suggested: Yellowing leaves guide', 'Get safe inspection steps before selecting any treatment.', 'Tư vấn'),
  n('cb06', CAT.CHATBOT, 'bot', 'lg-indigo', `${R.HOME}?chat=1`, 'Hỗ trợ kết nối trực tiếp kỹ thuật viên', 'Trợ lý giúp tổng hợp triệu chứng và dẫn nhanh đến form gửi ảnh vườn.', 'Quick link to agronomy experts', 'Let the assistant guide you to the photo crop report form.', 'AI'),

  // --- ACHIEVEMENT (6) ---
  n('ac01', CAT.ACHIEVEMENT, 'crown', 'lg-gold', R.MISSIONS, 'Huy hiệu Nhà vườn chăm chỉ', 'Bạn duy trì đọc tin và cập nhật hồ sơ đều đặn trong tuần này!', 'Diligent Grower badge unlocked', 'You stayed active reading guides and updating your profile!', 'Thành tích'),
  n('ac02', CAT.ACHIEVEMENT, 'sparkle', 'lg-emerald', R.POINTS, 'Cột mốc 400+ tổng điểm tích lũy', 'Chúc mừng bạn lọt top nhà vườn tích cực của Vườn Nhà Mình.', '400+ lifetime points milestone', 'Congrats on joining our most active member tier!', 'Cột mốc'),
  n('ac03', CAT.ACHIEVEMENT, 'star', 'lg-amber', R.REVIEWS, 'Thành tích Người chia sẻ tận tâm', 'Đóng góp đánh giá thật giúp cộng đồng chọn đúng vật tư cho vườn.', 'Trusted Reviewer achievement', 'Your honest reviews help fellow growers choose wisely.', 'Huy hiệu'),
  n('ac04', CAT.ACHIEVEMENT, 'users', 'lg-indigo', R.REFERRAL, 'Đại sứ kết nối nhà vườn', 'Bạn đã giúp kết nối thêm thành viên mới vào cộng đồng Vườn Nhà Mình.', 'Community Ambassador badge', 'Thank you for introducing new growers to our network.', 'Đại sứ'),
  n('ac05', CAT.ACHIEVEMENT, 'sprout', 'lg-teal', R.FARM, 'Hồ sơ vườn chuẩn kỹ thuật', 'Thông tin diện tích và giai đoạn cây giúp gợi ý lịch bón phân sát thực tế.', 'Verified Farm Profile badge', 'Complete farm data unlocks tailored seasonal schedules.', 'Chuẩn'),
  n('ac06', CAT.ACHIEVEMENT, 'calendar', 'lg-sky', R.EVENTS, 'Thành viên tích cực hội thảo', 'Tham dự hội thảo đầy đủ giúp tích lũy điểm nhanh và nắm kỹ thuật mới.', 'Active Workshop Member', 'Full workshop attendance maximizes both knowledge and rewards.', 'Tích cực'),

  // --- SYSTEM (7) ---
  n('sy01', CAT.SYSTEM, 'shield', 'lg-slate', R.ABOUT, 'Dữ liệu của bạn được lưu an toàn cục bộ', 'Mọi điểm thưởng, nhiệm vụ và hồ sơ đều tự động lưu khi tải lại trang.', 'Local-first data protection', 'Your points, missions, and profile persist automatically on reload.', 'Hệ thống'),
  n('sy02', CAT.SYSTEM, 'calendar', 'lg-sky', `${R.EVENTS}/e-ca-phe`, 'Nhắc lịch: Hội thảo chăm sóc cà phê 18/12', 'Bắt đầu lúc 8:00 tại hội trường cửa hàng. Nhớ mang mã QR để check-in.', 'Reminder: Coffee workshop Dec 18', 'Starts at 8:00 AM. Bring your check-in QR code at the desk.', 'Nhắc lịch'),
  n('sy03', CAT.SYSTEM, 'store', 'lg-emerald', R.ABOUT, 'Giờ mở cửa Vườn Nhà Mình', 'Cửa hàng phục vụ 6:30 – 18:30 tất cả các ngày trong tuần, tư vấn miễn phí.', 'Store opening hours', 'Open daily 6:30 AM – 6:30 PM with free agronomy advice.', 'Cửa hàng'),
  n('sy04', CAT.SYSTEM, 'info', 'lg-teal', R.PRODUCTS, 'Cập nhật danh mục vật tư vụ Đông Xuân', 'Đã bổ sung hình ảnh thực tế và thông tin chi tiết 10 sản phẩm nông dược.', 'Catalog updated for new season', 'Real product visuals and details for 10 farm supplies are live.', 'Danh mục'),
  n('sy05', CAT.SYSTEM, 'bell', 'lg-amber', R.NOTIFICATIONS, 'Mẹo quản lý âm thanh thông báo', 'Bạn có thể bật/tắt chuông báo và mô phỏng thông báo ngay trong hộp chuông.', 'Notification sound controls', 'Toggle alert chimes and simulator right inside the bell panel.', 'Cài đặt'),
  n('sy06', CAT.SYSTEM, 'shield', 'lg-indigo', R.POINTS, 'Quy tắc bảo vệ điểm thưởng công bằng', 'Mỗi bài viết và nhiệm vụ chỉ cộng thưởng 1 lần, chống trùng lặp khi F5.', 'Fair loyalty protection', 'Each article and mission rewards once with duplicate prevention.', 'Chính sách'),
  n('sy07', CAT.SYSTEM, 'sprout', 'lg-emerald', R.CROP_REPORT, 'Cảnh báo thời tiết ẩm đầu tuần', 'Độ ẩm cao dễ phát sinh nấm bệnh — nên thăm vườn vào sáng sớm.', 'High humidity farm advisory', 'Humid conditions favor fungal spots — inspect leaves early morning.', 'Thời tiết'),
]

/**
 * Distinct initial notification seeds per each of the 5 demo users.
 */
const USER_INITIAL_IDS = {
  'u-minh': ['p02', 'sy02', 'p04', 'p01', 'rf01'],
  'u-tuananh': ['ac02', 'p03', 'us04', 'nw04', 'm01'],
  'u-luc': ['nw03', 'p06', 'rf03', 'm02', 'sy04'],
  'u-trang': ['rf05', 'm07', 'nw02', 'cb01', 'sy01'],
  'u-khanh': ['ac01', 'us03', 'p05', 'nw01', 'sy07'],
}

export function createInitialNotificationsForUser(userId) {
  const ids = USER_INITIAL_IDS[userId] || USER_INITIAL_IDS['u-minh']
  const now = Date.now()
  return ids.map((id, idx) => {
    const tpl = NOTIFICATION_POOL.find((item) => item.id === id) || NOTIFICATION_POOL[idx]
    return {
      ...structuredClone(tpl),
      id: `${userId}-${tpl.id}`,
      templateId: tpl.id,
      unread: idx < 3,
      createdAt: new Date(now - idx * 3_600_000 * 5).toISOString(),
    }
  })
}
