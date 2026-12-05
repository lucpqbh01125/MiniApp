# Nông Dược HAI — Mobile-First Loyalty & Agronomy Web App (Vue 3)

Ứng dụng web chăm sóc hội viên, tra cứu vật tư nông nghiệp và trợ lý kỹ thuật AI cho **Nông Dược HAI**, thiết kế theo ngôn ngữ **iOS 26 (2025–2026) Liquid Glass** (Light Mode duy nhất). Trên máy tính/laptop, ứng dụng hiển thị trong khung iPhone căn giữa với đầy đủ thao tác vuốt/kéo chuột đồng bộ như điện thoại thật; trên điện thoại hiển thị toàn màn hình.

---

## Tính năng chính

- **Giao diện iOS 26 Liquid Glass đồng bộ đa thiết bị:**
  - Header kính mờ hợp nhất (**Liquid Glass Control Island**: chuyển ngôn ngữ `VI/EN`, chuông thông báo, menu 2 vạch) và nút Back tròn nổi trên trang con.
  - Footer dạng **Floating Liquid Glass Dock** có thấu kính trượt lò xo (`Sliding Active Lens`) ôm trọn icon và nhãn của 5 tab chính.
  - Đồng bộ thao tác cảm ứng mobile lên trình duyệt PC/Laptop (`useDesktopTouchParity`, kéo chuột có quán tính trên mọi thanh lọc ngang/carousel, vuốt banner 3D, kéo xuống làm mới, vuốt mép trái quay lại).
- **Kho 16 sản phẩm vật tư thực tế × 5 góc ảnh HD 3D (80 ảnh):**
  - Banner 3D tự động chuyển đủ 16 sản phẩm, cố định đúng 5 dòng nội dung không tràn/không lệch chiều cao, bấm trực tiếp vào banner để xem chi tiết.
  - Mỗi sản phẩm có đủ **5 ảnh đồng nhất bao bì**: `Góc chính`, `Góc nghiêng`, `Cận bao bì`, `Chất liệu (hạt/dung dịch/chi tiết)`, `Thực tế vườn`, hỗ trợ đổi ảnh tức thì và lightbox phóng to `1×–4×`.
  - Không niêm yết giá bán; tích hợp cẩm nang kỹ thuật 3 tab (`Cách dùng | Phối trộn | Hỏi đáp`) và nút hỏi Trợ lý AI theo đúng ngữ cảnh sản phẩm.
- **Tích điểm chuẩn hóa `10.000 VNĐ = 1 điểm` theo từng hóa đơn:**
  - Thẻ ví hội viên chuẩn Apple Wallet (chip thẻ ánh vàng, vòng tiến độ hạng Apple Ring, 3 ô thống kê `Đang chờ / Đã tích / Đã dùng`).
  - Quy tắc quy đổi chính thức **`10.000 VNĐ = 1 điểm cơ bản`** tính độc lập trên tổng **1 hóa đơn / 1 lần mua** (`Math.floor(tổng_hóa_đơn / 10.000)`), nhân hệ số hạng (`×1,0 / ×1,1 / ×1,2`) và hiển thị minh bạch trong mục **Cách tích điểm**.
  - Lộ trình 3 mốc hạng (`Thành viên 0đ` → `Bạc 5tr` → `Vàng 10tr`) và quy đổi voucher nguyên tử (chống trùng lặp bằng `idempotencyKey`).
- **Tin tức kỹ thuật tự động & thưởng đọc bài 30 giây:**
  - Đồng hồ xu nổi đếm đủ **30 giây** trên mỗi bài viết để cộng `+10 điểm` (chống nhận trùng lặp).
  - Bộ phát hành bài mới theo chu kỳ tăng dần **`1 phút → 2 phút → 3 phút → 4 phút → ...`** kèm thông báo thời gian thực và lưu bền vững qua `LocalStorage`.
- **8 nhiệm vụ tự động, QR hội viên & cộng đồng nhà vườn:**
  - Hệ thống 8 nhiệm vụ tự cập nhật tiến độ, điểm danh hằng ngày `+15đ`, mã QR cá nhân + quét mã giới thiệu, khảo sát hồ sơ vườn, gửi đánh giá & báo cáo tình trạng cây (chọn ghép tối đa 4 ảnh nhiều lần, xóa từng ảnh).
- **Trợ lý AI Nông Dược HAI (Gemini SSE Streaming + Local KB Fallback):**
  - Nút nổi logo Nông Dược HAI nền trắng có thể kéo thả tự do.
  - Streaming phản hồi tức thời qua Gemini SSE với RAG gọn theo 4 sản phẩm liên quan nhất trên kho 16 sản phẩm; tự động chuyển về Knowledge Base nội bộ khi không có mạng/API key; hỗ trợ thả cảm xúc kiểu Zalo.
- **Đa tài khoản demo & Song ngữ Anh – Việt (`VI` / `EN`):**
  - 5 tài khoản hội viên thực tế lưu độc lập trong `LocalStorage` (không mất dữ liệu khi `F5`) và đầy đủ 366 khóa dịch `vi.js` / `en.js`.

---

## Công nghệ & Quy chuẩn kỹ thuật

| Hạng mục | Chi tiết |
| --- | --- |
| **Framework** | Vue `3.5` (`<script setup>`), Vue Router `4.5` (Hash History), Vite `6.0` |
| **Hệ màu tập trung** | Toàn bộ mã màu đặt duy nhất tại `src/styles/colors.css` (`var(--c-*)`), import vào `src/styles/tokens.css`. **0** mã `#hex` / `rgb()` / `rgba()` cứng ở các file khác |
| **Hệ đơn vị `rem`** | `html { font-size: 87.5%; }` (**`1rem = 14px`**), `body { font-size: 1.1429rem; }`. **0** đơn vị `px` trong `.css` và `<style>` `.vue` |
| **Chế độ hiển thị** | Light Mode thống nhất toàn ứng dụng |
| **Lưu trữ dữ liệu** | Local-first `LocalStorage` theo từng tài khoản, sẵn sàng chuyển API thật qua `src/services/http.client.js` |

---

## Cài đặt & Chạy dự án

### 1. Cài đặt dependencies

```bash
cd web-app
npm install
```

### 2. Cấu hình biến môi trường (tùy chọn cho Gemini AI Streaming)

Sao chép `.env.example` thành `.env` (file `.env` đã được `.gitignore` loại trừ, không commit lên Git):

```bash
cp .env.example .env
```

Các biến hỗ trợ trong `.env`:

```env
VITE_APP_NAME=Nông Dược HAI
VITE_API_BASE_URL=/api/v1
VITE_USE_MOCK=true

VITE_GEMINI_API_KEY=<your-gemini-api-key>
VITE_GEMINI_API_BASE=https://generativelanguage.googleapis.com/v1beta/models
VITE_GEMINI_MODELS=gemini-3.1-flash-lite,gemini-2.5-flash-lite,gemini-2.5-flash
```

> Nếu không cấu hình `VITE_GEMINI_API_KEY`, Chatbot tự động vận hành mượt mà bằng bộ Knowledge Base nội bộ theo đúng dữ liệu hội viên và 16 sản phẩm.

### 3. Lệnh phát triển & build

```bash
npm run dev       # Chạy dev server (mặc định http://localhost:5173/)
npm run build     # Build production tối ưu vào thư mục dist/
npm run preview   # Xem trước bản build production trong dist/
```

---

## Cấu trúc thư mục

```text
web-app/
├── docs/                           # Tài liệu kỹ thuật & nghiệp vụ chi tiết
│   ├── architecture.md             # Kiến trúc hệ thống, Design System & phân tầng mã nguồn
│   └── rule-tich-diem.md           # Chính sách tích điểm (10.000đ = 1đ) & phân hạng hội viên
├── public/images/                  # 94 tài nguyên ảnh tĩnh (80 ảnh 3D/gallery SP + 14 ảnh thương hiệu/tin tức)
└── src/
    ├── constants/                  # Hằng số route, cấu hình app, quy tắc tích điểm, thông báo, chatbot (8 file)
    ├── locales/                    # Từ điển song ngữ VI / EN với 366 khóa (vi.js, en.js)
    ├── mocks/                      # Dữ liệu sản phẩm (16 SP), tin tức + kho bài live, 5 user, nhiệm vụ, voucher (7 file)
    ├── styles/                     # colors.css (bảng màu gốc duy nhất) → tokens.css → main.css
    ├── utils/                      # Hàm thuần: tính điểm hóa đơn, format, date, storage, sound, avatar, asset (9 file)
    ├── stores/                     # Reactive state + đồng bộ LocalStorage (member, notification, chatbot, app)
    ├── services/                   # HTTP client chuẩn + 8 domain service (loyalty, catalog, chatbot, mission, ...)
    ├── composables/                # 17 composables (i18n, touch parity desktop, auto-publisher tin tức, QR/photo, ...)
    ├── components/
    │   ├── base/                   # Bộ UI nguyên tử Base* (Button, Card, ChipGroup, Dialog, QrCode, Select, Tabs, ...)
    │   ├── layout/                 # AppHeader (Liquid Glass), AppBottomNav (Floating Dock), AppDrawer
    │   └── domain/                 # ChatbotWidget, NotificationBell/Sheet, ProductCard, NewsCard, EventCard, ...
    ├── pages/                      # 17 trang theo cấu trúc pages/<feature>/<Name>Page.vue + sections/
    ├── router/                     # Vue Router (Hash History, lazy-loaded routes)
    ├── App.vue                     # Mobile shell khung iPhone, Dynamic Island toast, kéo làm mới & vuốt quay lại
    └── main.js                     # Khởi tạo ứng dụng Vue 3
```

---

## Bản đồ đường dẫn (Routes)

| Route (Hash) | Trang | Tab chính |
| --- | --- | --- |
| `#/` | Trang chủ (Hero, Thẻ hội viên, Lối tắt, Ưu đãi, SP & Tin nổi bật) | Trang chủ |
| `#/san-pham` | Danh mục 16 sản phẩm & Banner 3D tự động xoay | Sản phẩm |
| `#/san-pham/:id` | Chi tiết sản phẩm (5 ảnh + Zoom 4× + Cẩm nang 3 tab + Hỏi AI) | Sản phẩm |
| `#/tich-diem` | Ví điểm Apple Wallet, Hạng thành viên, Lịch sử & Cách tích điểm (`10.000đ = 1đ`) | Tích điểm |
| `#/uu-dai` | Đổi quà bằng điểm & Ví voucher của tôi | Tích điểm |
| `#/nhiem-vu` | 8 nhiệm vụ tích điểm & điểm danh hằng ngày | Tích điểm |
| `#/tin-tuc` | Tin tức kỹ thuật & kho bài tự động đăng mới theo lịch | Tin tức |
| `#/tin-tuc/:slug` | Chi tiết bài viết (đọc 30s nhận `+10đ`, thích & chia sẻ) | Tin tức |
| `#/tai-khoan` | Hồ sơ hội viên, QR cá nhân/quét QR, Hoạt động gần đây & đổi user | Tài khoản |
| `#/khao-sat-vuon` | Hồ sơ vườn & khảo sát nhu cầu mùa vụ | Tài khoản |
| `#/bao-cao-cay` | Báo cáo tình trạng cây trồng (ghép tối đa 4 ảnh) | Tài khoản |
| `#/gioi-thieu` | Chia sẻ mã giới thiệu & lịch sử bạn bè đã mời | Tài khoản |
| `#/su-kien`, `#/su-kien/:id` | Hội thảo kỹ thuật & đăng ký/check-in | — |
| `#/danh-gia`, `#/danh-gia/viet` | Đánh giá sản phẩm đã dùng (kèm tối đa 4 ảnh) | — |
| `#/thong-bao` | Trung tâm thông báo, bộ lọc & đồng bộ smart polling | — |
| `#/ve-cua-hang` | Thông tin cửa hàng Nông Dược HAI & liên hệ | — |

---

## Tài liệu chi tiết trong `docs/`

- [Kiến trúc hệ thống & Design System (`docs/architecture.md`)](docs/architecture.md)
- [Quy tắc tích điểm & Hạng thành viên (`docs/rule-tich-diem.md`)](docs/rule-tich-diem.md)
