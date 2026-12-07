# Kiến trúc hệ thống & Quy chuẩn kỹ thuật — Nông Dược HAI

Tài liệu mô tả kiến trúc phân tầng, hệ thống giao diện (Design System), quản lý trạng thái và quy ước phát triển của ứng dụng web `web-app`.

---

## 1. Kiến trúc phân tầng (Layered Frontend Architecture)

```text
Pages (pages/<feature>/*Page.vue)
  └── Sections (pages/<feature>/sections/*Section.vue)
        ├── Components (components/base/, components/layout/, components/domain/)
        ├── Composables (composables/use*.js)
        └── Services (services/*.service.js)
              ├── Stores (stores/*.store.js — Vue reactive + LocalStorage)
              ├── HTTP Client (services/http.client.js — Mock / REST adapter)
              └── Utils & Constants & Mocks (utils/, constants/, mocks/)
```

### Nguyên tắc tổ chức
- **Trang mỏng (`*Page.vue`):** Chỉ điều phối route/query, state cục bộ mức trang và ghép các section.
- **Section theo miền nghiệp vụ (`sections/*Section.vue`):** Đóng gói giao diện và tương tác của từng khối (ví dụ: `PointsBalanceSection.vue`, `PointsTierSection.vue`, `PointsHistorySection.vue`, `PointsEarnWaysSection.vue`).
- **Component nguyên tử (`components/base/`):** Bộ `Base*` tái sử dụng toàn app (`BaseButton`, `BaseCard`, `BaseChipGroup`, `BaseDialog`, `BaseIcon`, `BaseNotice`, `BaseQrCode`, `BaseSearchInput`, `BaseSelect`, `BaseSkeleton`, `BaseTabs`, `BaseToast`, ...).
- **Service layer (`services/`):** Tách biệt logic nghiệp vụ khỏi UI, dùng chung `runWithMockAdapter(...)` trong `src/services/http.client.js`. Khi chuyển sang backend thật, chỉ cần đặt `VITE_USE_MOCK=false` và trỏ `VITE_API_BASE_URL`.

---

## 2. Design System & Quy tắc CSS bắt buộc

### 2.1. Tập trung màu sắc tuyệt đối (`src/styles/colors.css`)
- **Toàn bộ màu gốc (`#hex`) và màu trong suốt (`rgb(... / ...%)`)** được khai báo tập trung duy nhất tại `src/styles/colors.css` dưới dạng biến `--c-*`.
- `src/styles/tokens.css` import `@import './colors.css';` ở dòng đầu tiên và ánh xạ thành semantic tokens (`--ink`, `--ink-2`, `--ink-3`, `--bg`, `--bg-mesh`, `--card`, `--line`, `--green-600`, `--banner-brand-bg`, ...).
- **Quy tắc bắt buộc:** Không viết mã màu cứng (`#hex`, `rgb()`, `rgba()`) trong bất kỳ file `.vue` hay `.css` nào khác ngoài `colors.css` (kể cả `<linearGradient>` trong SVG phải gắn class với `stop-color: var(--c-...)`).

### 2.2. Hệ đơn vị `rem` thống nhất (`1rem = 14px`)
- Cấu hình gốc tại `src/styles/tokens.css`:
  ```css
  html { font-size: 87.5%; }   /* 1rem = 14px trên nền 16px mặc định trình duyệt */
  body { font-size: 1.1429rem; } /* 16px visual baseline */
  ```
- **Không dùng đơn vị `px`** trong `.css`, `<style>` hoặc inline `:style` của `.vue` (ngoại lệ duy nhất là thuộc tính HTML `width`/`height` của `<img>`/`<svg>` hoặc tọa độ `viewBox`).
- **Lưu ý `@media`:** Theo chuẩn CSS, `rem` trong `@media` luôn tính theo `16px` mặc định của trình duyệt nên điểm ngắt khung iPhone desktop `520px` được quy đổi chuẩn thành `32.5rem` (`519px` → `32.4375rem`).

### 2.3. Ngôn ngữ hình ảnh iOS 26 Liquid Glass (Light Mode)
- Ứng dụng dùng **Light Mode duy nhất** với nền mesh sáng nhẹ (`--bg-mesh`).
- **Banner thương hiệu đồng nhất (`--banner-brand-bg`):** Phối sắc xanh ngọc lục bảo – lục lam – ánh vàng champagne đồng bộ xuyên suốt Trang chủ, Sản phẩm, Tích điểm, Ưu đãi và Nhiệm vụ.
- **Header (`AppHeader.vue`):** Cụm nhận diện thương hiệu 2 tầng (trang chính) hoặc nút Back kính tròn nổi (trang con) kết hợp **Liquid Glass Control Island** (VI/EN + Chuông thông báo + Menu 2 vạch).
- **Footer (`AppBottomNav.vue`):** Viên nang kính mờ nổi (`Floating Stadium Dock`) với **Sliding Liquid Glass Active Lens** trượt lò xo theo `--tab-idx`.

### 2.4. Hệ thống Base Responsive (`src/styles/responsive.css`, `src/constants/responsive.constants.js`, `src/utils/responsive.util.js`, `src/composables/useResponsive.js`)
- **Phủ trọn mọi CSS Viewport iPhone 6 Series → iPhone 18 Pro Max** (không khoảng trống fractional-DPR):
  - `< 360px` (Ultra-compact 320px/Fold), `360×780` (12 mini), `375×667` (6/6s/7/8), `375×812` (X/XS/11 Pro/13 mini), `390×844` (12/13/14/16e/17e), `393×852` (14 Pro/15/16 — mốc chuẩn `1rem = 14px`), `402×874` (16 Pro/17/17 Pro/18 Pro), `414×736` (Plus), `414×896` (XR/11/XS Max/11 Pro Max), `420×912` (Air), `428×926` (12/13 Pro Max/14 Plus), `430×932` (14/15 Pro Max/15+/16+), `440×956` (16/17/18 Pro Max) đến Phablet (`<= 519px`), Mobile Landscape (`>= 520px` & `< 560px` cao) và Desktop/Tablet Stage (`>= 520×560`).
- **Tokens responsive tập trung:** `--page-px`, `--page-pt`, `--page-pb`, `--section-gap`, `--grid-gap`, `--card-pad`, `--scroll-card-w`, `--hero-min-h`, `--safe-*`, `--sheet-h-*` và các utility primitives `.r-container`, `.r-grid-2`, `.r-grid-3`, `.r-grid-auto`, `.r-bleed`.
- **Quy đổi động `pxToRem()`:** Mọi thao tác cử chỉ dùng tọa độ px (`useFloatingDrag`, `App.vue`, `ProductImageZoom.vue`) quy đổi theo `getRootFontSizePx()` thực tế thay vì chia cứng cho `14`.

---

## 3. Quản lý trạng thái & Lưu trữ (`src/stores/`)

| Store | Trách nhiệm | Lưu bền vững (`LocalStorage`) |
| --- | --- | --- |
| `member.store.js` | Hồ sơ hội viên, ví điểm (`ledger`), voucher, tồn kho, 8 nhiệm vụ, hồ sơ vườn, lịch sử đọc/thích tin, hoạt động gần đây, chuyển đổi 5 tài khoản demo | `vnm_assigned_user_id`, `vnm_member_state_<userId>` |
| `notification.store.js` | Danh sách thông báo, số chưa đọc, trạng thái mở bảng thông báo, đồng bộ smart polling & bật/tắt mô phỏng | `vnm_notifications_<userId>` |
| `chatbot.store.js` | Lịch sử hội thoại, trạng thái streaming/typing, tin chưa đọc, biểu cảm Zalo theo từng tin nhắn | `vnm_chatbot_state_<userId>` |
| `app.store.js` | Ngôn ngữ hiện tại (`vi` / `en`), toast thông báo | `vnm_locale` |

Ngoài ra, `src/services/catalog.service.js` duy trì state reactive `liveNewsState` lưu các bài viết kỹ thuật mới được phát hành tự động vào `LocalStorage`.

---

## 4. Tầng dịch vụ (`src/services/`)

| Service | Chức năng chính |
| --- | --- |
| `http.client.js` | Lớp wrapper `request()`, `runWithMockAdapter()`, chuẩn hóa kết quả `ok()` / `fail()` |
| `loyalty.service.js` | Lọc sổ điểm, tính & ghi nhận hóa đơn `10.000đ = 1đ` (`recordInvoicePurchase`), đổi quà nguyên tử chống trùng bằng `idempotencyKey` (`redeemReward`) |
| `catalog.service.js` | Tìm/lọc 16 sản phẩm, quản lý tin tức (bài gốc + bài phát hành mới), thưởng đọc bài đủ 30s (`claimReadReward`), thích bài, đếm lượt xem |
| `chatbot.service.js` | Streaming SSE qua Gemini API (`streamGenerateContent?alt=sse`) kèm RAG 4 sản phẩm liên quan nhất; tự fallback về Knowledge Base nội bộ |
| `mission.service.js` | Theo dõi & hoàn thành tự động 8 nhiệm vụ, điểm danh hằng ngày (`+15đ`), tránh cộng điểm trùng |
| `member.service.js` | Cập nhật hồ sơ/avatar, khảo sát vườn, báo cáo tình trạng cây (kèm tối đa 4 ảnh), mã giới thiệu & quét QR |
| `notification.service.js` | Đồng bộ thông báo (`syncLatest`), đánh dấu đã đọc, xóa thông báo |
| `review.service.js` | Gửi và lọc đánh giá sản phẩm, bình chọn hữu ích |
| `event.service.js` | Đăng ký và check-in hội thảo kỹ thuật |

---

## 5. Composables & Đồng bộ trải nghiệm Web–Mobile (`src/composables/`)

- **Đồng bộ cảm ứng mobile trên trình duyệt PC/Laptop:**
  - `useDesktopTouchParity.js`: Bắt sự kiện kéo chuột trái/phải có quán tính kiểu iOS trên mọi vùng cuộn ngang (`overflow-x: auto/scroll` như `.chips`, `.cards-scroll`, `.qp-bar`), chặn click nhầm khi kéo và hỗ trợ con lăn chuột lướt ngang qua thanh bộ lọc.
  - `usePullToRefresh.js`: Hỗ trợ kéo xuống làm mới bằng cả cảm ứng và chuột từ đỉnh màn hình.
  - `useSwipeBack.js`: Hỗ trợ vuốt/kéo chuột từ mép trái khung `.iphone-screen` để quay lại trang trước.
- **Tự động hóa thời gian thực:**
  - `useNewsAutoPublisher.js`: Phát hành bài viết mới theo lịch tăng dần `1p → 2p → 3p → 4p → ...` kèm thông báo.
  - `useNotificationSimulator.js` & `useSmartPolling.js`: Mô phỏng thông báo và cơ chế backoff phục hồi khi mất mạng.
  - `useChatbotProactive.js`: Chủ động chào/gợi ý theo ngữ cảnh hội viên.
- **Tiện ích nghiệp vụ:** `useI18n`, `useFormat`, `useCountUp`, `usePhotoUpload` (chọn ghép nhiều lần tối đa 4 ảnh + xóa từng ảnh), `useNavigation`, `useShare`, `useToast`, `useContactDialog`, `useFieldA11y`, `useAsyncAction`.

---

## 6. Tài nguyên ảnh & Đa ngôn ngữ

- **`public/images/` (94 tệp ảnh):**
  - `80` ảnh sản phẩm chuẩn HD `1024×1024`: 16 ảnh 3D chính (`prod-3d-*.jpg`) + 64 ảnh góc phụ/chất liệu/thực tế vườn (`*-g2.jpg` đến `*-g5.jpg`).
  - `14` ảnh thương hiệu & biên tập (`logo-hai.png`, `hero-banner.jpg`, `profile-banner.jpg`, ảnh sự kiện & bài viết tin tức).
- **`src/locales/`:** Đầy đủ `366` khóa dịch đồng bộ giữa `vi.js` và `en.js`, chuyển đổi trực tiếp không cần tải lại trang.
