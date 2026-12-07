# Quy chuẩn thiết kế ladipage HIỂU (chép từ trang thật, làm đúng 100%)

Nguồn sự thật: `xay-kenh/style.css` (khung, nền tối cũ) + `xay-kenh/theme-light.css` (ĐÈ lên thành giao diện sáng, đây mới là giao diện thật) + khối `k-*` trong `xay-kenh/he-thong-tu-dong/index.html`. Trang mới: copy đúng cách nạp, đừng tự chế màu.

## 0. Cách nạp (bắt buộc đúng thứ tự)
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#FFF7ED">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">            <!-- khung + nền tối cũ -->
<link rel="stylesheet" href="theme-light.css?v=4">  <!-- đè thành sáng: PHẢI nạp sau -->
```
CSS riêng của trang đặt trong `<style>` sau hai file trên. Tăng `?v=` khi sửa theme để bỏ cache.

## 1. Màu (token trong theme-light.css `:root`)
| Vai | Mã | Dùng cho |
|---|---|---|
| Nền trang | `#F9FAFB` | body, dải xen kẽ |
| Nền dải | `#FFFFFF` / `#F9FAFB` | section lẻ trắng, section chẵn xám nhạt (`.lp-section:nth-of-type(even)`) |
| Nền hero | gradient `#FFF7ED → #FFFFFF` (70%) | chỉ hero |
| Chữ chính (ink) | `#111827` | tiêu đề, chữ đậm |
| Chữ thân | `#4B5563` | đoạn văn, sub |
| Chữ phụ | `#6B7280` | ghi chú nhỏ, cột "không có" |
| Cam chính | `#EA580C` (dark) / `#F97316` / `#FB923C` (light) | điểm nhấn, số, nút |
| Cam chữ trên nền sáng | `#C2410C` | eyebrow, nhãn (đủ tương phản) |
| Nền cam nhạt | `#FFF7ED`, viền `#FED7AA` / `#FDBA74` | callout, thẻ quà, ô điểm đặc biệt |
| Nền cam chip | `#FFEDD5` | chip, vòng số |
| Chữ nâu cam | `#7C2D12`, `#9A3412` | chữ trong ô cam nhạt |
| Đỏ (đau/✕/giảm giá) | `#DC2626`, nền `#FEF2F2`, viền `#FECACA`/`#FCA5A5`, chữ `#7F1D1D`/`#B91C1C` | ✕, nhãn −%, đồng hồ |
| Xanh (✓/tiết kiệm) | nền `#F0FDF4`/`#DCFCE7`, viền `#BBF7D0`/`#86EFAC`, chữ `#14532D`/`#166534`, dấu `#16A34A` | ✓, "tiết kiệm" |
| Vàng cảnh báo | nền `#FFFBEB`, viền nét đứt `#FBBF24`, chữ `#78350F` | `.lp-need` "⚠️ kết quả mỗi người khác nhau" |
| Viền thẻ | `#E5E7EB` (xám), ấm `#F1E4D6` | thẻ trắng |
| Dải tối | `#111827` | chỉ khối Cam kết (chữ trắng, nhấn `#FB923C`) |
Quy tắc: nền luôn sáng; cam là màu duy nhất để nhấn (không xanh dương/tím); đỏ chỉ cho đau/giảm giá/đồng hồ; xanh lá chỉ cho ✓. Không dùng vàng-đen cũ (`#F0C24B`) nữa.

## 2. Font & cỡ chữ
- **Một font duy nhất: Be Vietnam Pro** (400–900). Không Playfair/Arial ở bất kỳ đâu (kể cả số giá, thumbnail).
- H1 hero: `clamp(27px,7vw,42px)`, 900, IN HOA, line-height 1.16, dòng nhấn `.gold` màu `#EA580C` xuống dòng riêng.
- H2 section: `clamp(26px,6vw,34px)`, 900, IN HOA, line-height 1.18; nửa sau `<span class="gold">` cam, xuống dòng. Dưới H2 là thanh `.lp-h2-bar` 44×3px gradient cam, canh giữa.
- Eyebrow nhãn nhỏ trên H2: 12.5px, đậm, `letter-spacing:2px`, IN HOA, `#C2410C`.
- Thang chữ chốt (đã áp ở `xay-kenh/index.html`): body 16px; nỗi đau hero 19px/600; sub hero 17px; sub H2 16.5px; chữ đọc trong thẻ/ghi chú/chip/nhãn ô nhập ≥15px; tiêu đề thẻ & câu hỏi FAQ 17px; nhãn viết hoa/chip/badge ≥13px; chân trang & vai trò người nhận xét ≥14px; input ≥16px; nút 16–18px đậm. Không có chữ nào dưới 13px.
- Giá mới: `clamp(40px,13vw,54px)` 900 `#EA580C`; giá cũ gạch ngang đỏ.
- `text-wrap:balance` cho H1/H2/sub (không để chữ lẻ cuối dòng).

## 3. Bố cục
- Cột đơn, `.wrap{max-width:680px;padding:0 20px}`, thiết kế cho điện thoại 375px, không cuộn ngang (`overflow-x:hidden`).
- Section: padding dọc 46px; nền full-bleed (`::before` rộng 100vw) xen kẽ trắng / xám nhạt.
- Thẻ: nền trắng, viền `#E5E7EB`, bo 16–20px, bóng `0 8px 24px -14px rgba(17,24,39,.12)`. Nút bo 14px (không viên thuốc).
- Nút chính `.lp-cta`: gradient `#FB923C→#EA580C`, chữ trắng 800, bóng cam `0 12px 30px -8px rgba(249,115,22,.65)`, thêm `lp-cta-pulse` nhấp nháy 2.4s. Nút phụ `.lp-cta-secondary`: nền `#FFF7ED`, viền `#FDBA74`, chữ `#C2410C`.
- Thanh CTA dính đáy `.lp-sticky`: nền trắng 94%, viền trên xám, nút full width max 420px; body `padding-bottom:70px`.
- Đồng hồ `.lp-countdown`: nền `#FEF2F2`, viền `#FCA5A5`, chữ đỏ; ô số nền `#111827` chữ trắng.
- Thứ tự section và nội dung: xem mục 3 của SKILL.md.

## 4. Cách từng phần xuất hiện (chuyển động)
Nguyên tắc: động để dẫn mắt, mỗi hiệu ứng chạy MỘT lần khi cuộn tới (IntersectionObserver, threshold ~0.15), luôn có `prefers-reduced-motion` tắt hết, trình duyệt cũ không có IO thì hiện luôn.
| Phần | Hiệu ứng |
|---|---|
| Hero | tĩnh; nút chính nhấp nháy bóng (`lpCtaPulse`) |
| Thẻ/hàng danh sách | trượt lên 18px + hiện dần 0.5s, so le `--d` 0.12s mỗi hàng (`.al-tip`) |
| So sánh `.k-vsx` | hàng trượt từ trái 22px, dấu ✓ nảy `kPop .55s cubic-bezier(.3,1.6,.5,1)`, cột cam phát sáng `kGlow 2.4s`, thanh điểm chạy 0→N trong 1.6s, số đếm |
| Khung xem trang thật | badge nhấp nháy `kBlink`, ngón tay bấm nhún `kBob` |
| Đồng hồ | đếm từng giây, không hiệu ứng khác |
| FAQ | `<details>` thu gọn, dấu + cam |
Không dùng: parallax, video nền tự phát, popup chặn trang, chữ chạy.

## 5. Các khối chuẩn (class có sẵn)
- Sơ đồ quy trình dọc `.al-flow`: vòng số cam 48px + đường nối dọc gradient cam, thẻ trắng (tiêu đề 17px/800 + 1 dòng 15px), kết thúc bằng 2 thẻ kết quả `.al-good` (xanh) / `.al-bad` (đỏ) có cột mini. Dùng thay SVG để chữ không co nhỏ trên điện thoại. **Không vẽ sơ đồ bằng SVG có chữ** (từng bị chê thô).
- Mẹo ✕→✓ `.al-tips`/`.al-tip`: thẻ trắng, đầu thẻ có ô icon emoji + tên + nhãn "Mẹo n/N", dòng ✕ nền hồng mờ, mũi tên ↓ cam, dòng ✓ nền xanh phát sáng chữ đậm.
- So sánh `.k-vsx`, khung xem thật `.k-live-*`, mockup `.k-auto`, thẻ cách làm `.xk-icard`, "Bạn nhận được" `.xt-get`: copy từ `he-thong-tu-dong/index.html`.
- Giá: thẻ `.lp-price-card` viền 2px `#FDBA74`; badge cam; giá cũ gạch đỏ; giá mới to cam; nhãn `-%` đỏ; "tiết kiệm" xanh; 3–4 món nhận được (`.k-get` viền `#FED7AA`).

## 6. Kiểm tra trước khi giao
1. 375px: `document.documentElement.scrollWidth === 375`.
2. Mọi chữ thân ≥15px, input ≥16px; không chữ cam nhạt (`#FB923C`) trên nền trắng (dùng `#C2410C`).
3. Chỉ Be Vietnam Pro; chỉ màu trong bảng mục 1.
4. Hiệu ứng có `prefers-reduced-motion`.
5. Không có giá sản phẩm khác trên trang chính (mục 13 SKILL.md).

## 7. Cách sắp xếp thẻ ảnh (làm đúng như `xay-kenh/index.html`)
| Loại ảnh | Cách sắp xếp |
|---|---|
| Bìa tài liệu / quà tặng (≥3 món) | **Vuốt ngang** (`.al-swipe`): thẻ rộng 80%, hé thẻ kế bên, `scroll-snap`, bộ đếm "1 / 3 · vuốt ngang để xem tiếp". Không xếp dọc 3 ảnh cao (kéo trang quá dài) |
| Ảnh bằng chứng (bảng kiếm tiền, trang FB) | **Thẻ dọc full chiều rộng**: ảnh trên, dòng số liệu đậm + 1 dòng bối cảnh bên dưới |
| Ảnh quá cao (tỉ lệ >1.5:1) | Cắt gọn cao tối đa 440px, mờ dần xuống nền trắng (`.al-tall`), bấm để xem đủ |
| Ảnh chân dung người chia sẻ | Avatar tròn 84px viền cam cạnh tên + vai trò; câu trích; chip số; rồi ảnh bằng chứng full width có chú thích |
| Mọi ảnh trong thẻ | Có nhãn "🔍 Bấm để xem lớn" góc phải dưới; bấm mở toàn màn hình (cuộn được, nút ✕ tròn trắng) |
| Số lượng | 1–2 ảnh: xếp dọc. ≥3 ảnh: vuốt ngang. Không bao giờ lưới 2 cột cho ảnh có chữ (chữ thành nhỏ không đọc được) |

## 8. Ít chữ, khối k-* (Quỳnh chốt 07/12, chi tiết ở mục 16 SKILL.md)
- Một ý một khối; đoạn >3 dòng trên điện thoại thì cắt thành thẻ hoặc bỏ nếu thẻ bên dưới đã nói.
- Hero: nỗi đau = 3 nhãn gạch bỏ + 1 câu hỏi lớn; tiêu đề không viết hoa toàn bộ, ≤36px; không đoạn mô tả dưới tiêu đề; cột hero ≤640px; thẻ trong hero `width:calc(100% - 28px)`.
- Giá nổi: giá cũ gạch nhỏ + giá mới 30px cam đậm cùng hàng.
- Thêm sản phẩm: thẻ `k-step` + `k-mock` + tick + `k-res`, hình chụp thật vuốt ngang ở cuối mục.
