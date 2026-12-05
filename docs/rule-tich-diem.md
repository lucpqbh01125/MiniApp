# Quy tắc tích điểm & Hạng thành viên — Nông Dược HAI

Tài liệu quy định chính thức tỷ lệ quy đổi điểm, hệ số hạng hội viên và các nguồn tích điểm đang được triển khai đồng bộ trong mã nguồn (`src/constants/loyalty.constants.js`, `src/utils/loyalty.util.js`, `src/services/loyalty.service.js`).

---

## 1. Quy đổi điểm mua hàng theo hóa đơn (Quy tắc cốt lõi)

### Trường hợp 1: Tích điểm theo tổng giá trị 1 hóa đơn / 1 lần mua (`LC-01`)
- **Tỷ lệ quy đổi:** **`10.000 VNĐ = 1 điểm cơ bản`**.
- **Phạm vi tính:** Tính độc lập trên **tổng giá trị thực thu của 1 hóa đơn / 1 lần mua**.
- **Nguyên tắc làm tròn:**
  - `Điểm cơ bản = Math.floor(Tổng giá trị hóa đơn / 10.000)`.
  - Hóa đơn tối thiểu từ `10.000 VNĐ` để nhận từ `1 điểm`.
  - Phần tiền lẻ dưới `10.000 VNĐ` của mỗi hóa đơn **không cộng dồn** sang hóa đơn tiếp theo.
- **Nhân hệ số hạng hội viên:**
  - `Tổng điểm nhận = Math.floor(Điểm cơ bản × Hệ số hạng)`.
- **Ví dụ minh họa:**
  - Hóa đơn `155.000đ` (Hạng Thành viên `×1,0`): `15 điểm` (phần lẻ `5.000đ` không cộng dồn).
  - Hóa đơn `500.000đ`: Thành viên `50đ` · Bạc (`×1,1`) `55đ` · Vàng (`×1,2`) `60đ`.
  - Hóa đơn `2.000.000đ`: Thành viên `200đ` · Bạc (`×1,1`) `220đ` · Vàng (`×1,2`) `240đ`.

### Trường hợp 2: Thưởng thêm sản phẩm khuyến mãi (`LC-02`)
- Ngoài điểm tích theo tổng hóa đơn (`10.000đ = 1đ`), sản phẩm thuộc diện quảng bá (ví dụ **Phân hữu cơ vi sinh HAI Bio-Humic**) được cộng thêm **`+5 điểm / đơn vị sản phẩm`** áp dụng.

### Trường hợp 3: Thưởng điểm theo mùa vụ (`LC-03`)
- Các sản phẩm phân bón, thuốc phòng bệnh thuộc danh mục chiến dịch mùa vụ được **nhân đôi điểm (`×2`)** trong thời gian chương trình.

### Trường hợp 4: Đặt hàng trước (`LC-04`)
- Đơn đặt trước giống lúa/vật tư đúng thời hạn và hoàn tất nhận hàng được thưởng thêm **`+10 điểm / đơn`**.

---

## 2. Hạng thành viên & Hệ số nhân điểm

Xét theo **tổng chi tiêu thực thu trong 3 tháng gần nhất** (`qualifyingSpend`):

| Hạng thành viên | Mốc chi tiêu 3 tháng | Hệ số điểm mua hàng | Quyền lợi nổi bật |
| --- | --- | --- | --- |
| **Thành viên** | Mặc định (`0đ`) | `×1,0` | Tích `10.000đ = 1đ`, đổi voucher & làm nhiệm vụ |
| **Bạc** | Từ `5.000.000đ` | `×1,1` | Cộng thêm `10%` điểm trên mỗi hóa đơn mua hàng |
| **Vàng** | Từ `10.000.000đ` | `×1,2` | Cộng thêm `20%` điểm hóa đơn + thưởng nóng **`+100 điểm`** khi đạt hạng (`LC-06`) |

---

## 3. Các nguồn tích điểm tương tác & chăm sóc khách hàng

| Mã | Hoạt động | Mức thưởng | Điều kiện áp dụng |
| --- | --- | --- | --- |
| `LC-05` | Giới thiệu khách hàng mới | **`+20đ`** người mời · **`+10đ`** người mới | Người mới đăng ký và hoàn tất đơn đầu tiên (tối đa 5 lượt/tháng) |
| `LC-07` | Chương trình chăm sóc cây | **`+10đ / mốc`** · **`+30đ`** hoàn tất | Cập nhật theo tiến độ canh tác vườn |
| `LC-08` | Tham gia sự kiện / hội thảo | **`+20đ`** đăng ký · **`+30đ`** check-in hoàn chỉnh | Tham dự trực tiếp hội thảo kỹ thuật Nông Dược HAI |
| `LC-09` | Đánh giá sản phẩm mới | **`+20đ / đánh giá`** (hoặc `+10đ` SP thường) | Tối thiểu 20 ký tự, đính kèm ảnh thực tế, được duyệt |
| `LC-10` | Báo cáo tình trạng cây | **`+5đ / báo cáo`** | Tối đa `2 báo cáo / tháng`, hỗ trợ đính kèm tối đa 4 ảnh |
| `LC-11` | Tương tác cộng đồng & đọc tin | **`+10đ / bài`** đọc đủ **30 giây** | Mỗi bài chỉ nhận thưởng 1 lần duy nhất |
| `LC-12` | Khảo sát nhu cầu mùa vụ | **`+100đ`** lần đầu · **`+30–50đ`** sau mua | Hoàn thành đầy đủ hồ sơ vườn (tối đa 1 lần / 30 ngày cho khảo sát sau mua) |
| `LC-13` | Thu gom vỏ bao bì đã dùng | **`+1đ / bao bì`** | Mang bao bì sạch về điểm thu gom (tối đa `50 bao bì / tháng`) |

---

## 4. Hệ thống 8 Nhiệm vụ tự động trong ứng dụng

| Nhiệm vụ | Điểm thưởng | Điều kiện hoàn thành |
| --- | --- | --- |
| Điểm danh hằng ngày | `+15đ / ngày` | Chạm điểm danh 1 lần mỗi ngày |
| Đọc bài viết kỹ thuật | `+25đ` | Đọc đủ **30 giây** trên số bài yêu cầu |
| Hoàn thiện hồ sơ vườn | `+30đ` | Cập nhật đầy đủ thông tin cây trồng, diện tích, giai đoạn |
| Cập nhật ảnh đại diện | `+20đ` | Tải lên ảnh đại diện mới trong trang Tài khoản |
| Giới thiệu người dùng mới | `+40đ` | Chia sẻ hoặc nhập mã giới thiệu hợp lệ |
| Quét mã QR hội viên | `+25đ` | Sử dụng tính năng quét QR kết nối tại cửa hàng |
| Tham gia hoạt động / sự kiện | `+30đ` | Đăng ký tham gia hội thảo kỹ thuật |
| Tương tác nội dung | `+20đ` | Thích bài viết hoặc đánh giá sản phẩm |

---

## 5. Phân loại điểm & Chống gian lận

- **Điểm khả dụng (`AVAILABLE`):** Có thể sử dụng ngay để đổi voucher, quà tặng hoặc dịch vụ kỹ thuật viên thăm vườn tại trang **Ưu đãi (`#/uu-dai`)**.
- **Điểm đang chờ (`PENDING`):** Chưa thể dùng để đổi quà; tự động chuyển sang khả dụng sau khi đơn hàng thanh toán đủ, hết hạn đổi trả hoặc hoạt động được xác nhận.
- **Điều chỉnh & Thu hồi (`ADJUST`):** Nếu khách trả hàng, điểm tương ứng với giao dịch gốc sẽ được thu hồi minh bạch trong **Lịch sử điểm**.
- **Đổi quà nguyên tử:** Mỗi lượt đổi quà gắn khóa chống trùng lặp (`idempotencyKey`), chỉ trừ điểm khi cấp mã voucher thành công và kiểm tra tồn kho tại thời điểm đổi.
