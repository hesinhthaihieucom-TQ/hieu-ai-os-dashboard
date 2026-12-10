---
name: hieukenh-ladipage
description: Làm TRỌN BỘ ladipage bán hàng cho hệ sinh thái HIỂU / HIỂU KÊNH của Quỳnh (khoá học, Hiểu Kênh, khoá 1:1, sản phẩm số): trang ít chữ nhiều hình, khối "xem trang thật", khối giá 3 tầng + đồng hồ, form đăng ký + VietQR, API dò thanh toán, email tự động sau khi khách chuyển khoản, và nối quà tặng/upsell giữa các sản phẩm. Dùng ngay khi Quỳnh nhắn "làm ladipage", "làm trang bán", "landing page", "email tự động cho khách đăng ký", "sửa trang bán khoá/hệ thống", kể cả khi không nói chữ "skill".
---

# hieukenh-ladipage — làm ladipage cho HIỂU KÊNH từ A tới Z

Một ladipage xong khi **khách lạ vào → hiểu → tin → chuyển khoản → nhận thư → vào dùng được**. Skill này gồm cả 5 chặng, không chỉ phần giao diện. Bài làm mẫu hoàn chỉnh nhất: `xay-kenh/he-thong-tu-dong/` (Hiểu Kênh, 1.990.000đ). Mở nó ra copy khung, đừng viết lại từ đầu.

## 0. Quỳnh là ai, làm việc thế nào
- Quỳnh không rành kỹ thuật, nhắn ngắn, hay viết hoa, hay gửi ảnh chụp màn hình. Cô ấy **nhìn bằng điện thoại**. Chốt mọi thứ bằng ảnh xem thử mobile 375px, không giải thích dài.
- **Giá, lượt, quà tặng, tên sản phẩm là quyền của Quỳnh.** Đưa khuyến nghị kèm con số và lý do ngắn, chờ cô ấy chốt (ví dụ: phí cài giúp 499k bị chê cao → khuyến nghị 299k, cô ấy OK mới sửa).
- Chỉ commit + push `main` khi cô ấy nói (hoặc nói "OK/push"). Chỉ `git add` file của việc này (repo có nhiều thay đổi của thread khác). `node --check` mọi file JS.
- Tên gọi: sản phẩm là **"Hiểu Kênh"**, không phải "bộ kit". Đường dẫn trang đặt đúng tên sản phẩm (`/xay-kenh/he-thong-tu-dong/`), từng bị chê khi để `bo-kit`. Hỏi tên trước khi đặt thư mục; muốn đổi tên sau thì để redirect cũ trong `vercel.json`.

## 1. Hỏi/lấy đủ trước khi viết
1. Sản phẩm gồm gì (từng món + giá trị quy đổi), quà tặng kèm.
2. Giá gốc, giá ưu đãi. **Mỗi số tiền phải duy nhất toàn repo** (webhook SePay đoán gói theo số tiền hoặc cờ trong nội dung CK, xem CLAUDE.md).
3. Khách mục tiêu + nỗi đau thật.
4. Bằng chứng thật (ảnh tin nhắn, số liệu). Chưa có thì đánh dấu TODO, **không bịa**.
5. Điều khoản hoàn tiền/cam kết (chỉ viết điều Quỳnh đồng ý).
6. Luồng nhận hàng sau khi trả tiền.

## 2. Nguyên tắc nội dung (Quỳnh đã sửa nhiều vòng, đừng lặp lại lỗi)
- **ÍT CHỮ, NHIỀU HÌNH.** Mỗi khối = một hình minh hoạ/mockup + 1–2 dòng. Không đoạn văn dài. Bản đầu quá nhiều chữ đã bị chê "lắm chữ, không có hình, không có ví dụ".
- **Có người đồng hành:** ảnh + vài số thật của Quỳnh (25K → 140K người theo dõi, ảnh bằng chứng) ngay đầu trang.
- **Mở bằng nỗi đau sắc** (3 dòng ngắn) rồi mới tới sản phẩm.
- **Nêu rõ điều đối thủ KHÔNG làm được.** Với hệ thống xây kênh: tự chọn ngách, tìm kênh/bài viral rồi học công thức, tự gắn link affiliate, tự đăng nhiều nền tảng, trả lời bình luận, báo cáo tuần. Mỗi khối ghi "Kết quả: …".
- **Khối so sánh phải đẹp và nổi:** cột "của mình" phát sáng, hàng trượt vào lần lượt, dấu ✓ nảy, thanh điểm chạy 0→7. Bảng ✕/✓ phẳng bị chê "chưa đẹp, chưa nổi".
- **Khối "Xem trang thật đang chạy"** (xem mục 4): đề cao, có khung trình duyệt xem trước + nút nhấp nháy, đặt **SAU phần giải thích sản phẩm, TRƯỚC giá** (Quỳnh chốt: khách hiểu rồi mới nghi "có thật không", đặt đầu trang làm khách rời đi). Ở hero chỉ để nút phụ cuộn xuống khối này. Nút/câu phải nói rõ đây là gì ("Xem trang quản lý kênh thật của Tú Quỳnh"), không để câu cụt.
- Giọng "mình"/"bạn", không "anh"; câu cụ thể (số, tên việc) thắng câu hoa mỹ.
- Cỡ chữ: thân 15–16.5px, input ≥16px, H1 `clamp(30px,6.5vw,44px)`, nút 16–17px đậm, font Be Vietnam Pro. Danh sách dài thì thu gọn ("Xem thêm").

## 3. Khung trang (thứ tự)
Header → **Hero** (nỗi đau, H1 kết quả, CTA + dòng giá gạch/ưu đãi, nút phụ xem trang thật, mockup động) → "việc hệ thống làm thay bạn" (lưới 4–6 ô) → ✕/✓ → **"Chỉ có ở đây" so sánh có hiệu ứng** → **các bước có mockup** (mỗi bước: tên, hình, 1 dòng "Kết quả") → **Xem trang thật** → **Người đồng hành** (E-E-A-T) → bằng chứng (ảnh thật) → hợp với ai (chip) → **Giá** (giá gốc gạch → giá ưu đãi to, −%, tiết kiệm, đồng hồ, 3–4 món nhận được) → FAQ ngắn (5 câu) → CTA cuối → footer → thanh CTA dính đáy → **form đăng ký + QR**.
Class có sẵn: `lp-hero`, `lp-cta`, `lp-price-card`, `lp-countdown`, `lp-signup-card`, `lp-pay-*`, và `k-*` (xem file mẫu: `k-vsx` so sánh động, `k-live` khung xem trước, `k-auto` mockup tự đăng).
Hiệu ứng: IntersectionObserver + CSS (trượt vào so le, `kPop`, glow, đếm số), luôn có `prefers-reduced-motion`.
Đồng hồ (Hiểu Kênh, Quỳnh chốt 04/12): **ưu đãi 24 giờ tính từ lúc khách MỞ ladipage lần đầu** (mốc cất ở localStorage), hết 24h giá nhảy từ 1.990.000đ lên **2.990.000đ**, các dòng đồng hồ đổi thành "Ưu đãi 24 giờ đã hết", %/tiết kiệm tự tính lại, QR lấy giá tại lúc sinh. Mọi mức giá (cả giá cũ) phải nằm trong `amounts` của `PAID_RULES`/`KIT_AMOUNTS`. Không thêm cơ chế chống lách. Sản phẩm khác: hỏi Quỳnh dùng kiểu nào (24h từ lúc mở, 60 phút, hay đợt 3 ngày cuốn chiếu như lp 1:1).

## 4. Trang xem thử thật (khi sản phẩm có trang dùng thật)
Ví dụ `/lotrinh90ngay/tu-quynh/`. Làm để **ai có link cũng xem, không đăng nhập, chỉ đọc**:
- Máy chủ quyết định slug nào được xem (`DEMO_SLUGS` trong `api/lo-trinh-content.js`); API trả `demo:true`, **bỏ** link tải sản phẩm, bộ công cụ trả phí, bảng chứa link riêng (`DEMO_HIDE_PAGES`). API ghi vẫn đòi đúng chủ trang.
- Phía trước: **không bao giờ hiện màn đăng nhập** (chèn class `demo-boot` ẩn nó ngay từ `<head>`, chỉ hiện lại khi tải lỗi). Quỳnh từng báo "đừng để màn hình đăng nhập".
- Đầu trang demo có khối giải thích "Đây là trang gì?" và **mỗi mục có ô "ĐIỂM ĐẶC BIỆT"** nói rõ AI làm gì ở mục đó (nổi bật: nền cam vàng, viền đậm, chữ 18px). Mục "Lịch đăng tuần" phải nói nó **không chỉ xếp lịch**: AI tìm bài viral, mổ xẻ công thức rồi mới xếp.
- Chủ trang đang đăng nhập sẽ thấy bản đầy đủ nên không tự thấy bản khách: có `?xem-thu=1` để xem đúng giao diện khách.
- Nhúng iframe `?xem-thu=1` vào ladipage (khung giả trình duyệt, `pointer-events:none`, phủ thẻ `<a>` để bấm mở tab mới). Kiểm tra trên bản chạy thật (iframe từ localhost có thể trống).

## 5. Form → thanh toán → quyền truy cập
- Đăng ký gọi API tạo tài khoản (mẫu: `api/hl11-signup.js`), trả `ref_code`; QR VietinBank từ `PAYMENT_BANK`, nội dung CK `SEVQR <CỜ> <ref_code>` (VietinBank bắt buộc tiền tố SEVQR). Mỗi sản phẩm một **cờ** (HL11, KIT, GN21…) + dải số tiền.
- Trang dò thanh toán bằng API polling `…-status` đọc thẳng `sepay_transactions` (mẫu: `api/kit-lp-status.js`), không phụ thuộc webhook xử lý xong.
- Quyền vào sản phẩm khai trong `PAID_RULES` của `api/hieukenh-publish.js` (`{flag, amounts}`), `KIT_AMOUNTS` dùng chung với webhook.
- Việc cấp quà khác (App 1 tháng, nhóm Zalo…) nếu đang nằm ở API status thì **chuyển/nhân đôi sang webhook** để khách chuyển xong đóng trang vẫn nhận (đã làm cho 1:1).
- `vercel.json`: thêm `Cache-Control: no-cache` cho đường dẫn lp mới; nếu API nằm dưới prefix mới cần rewrite `/<prefix>/api/*`. Giữ lp dưới prefix Cloudflare Worker đã có (`/xay-kenh`) để khỏi phải thêm Route.

## 6. Email tự động sau khi khách chuyển khoản
Gửi từ `api/sepay-webhook.js` bằng `sendEmail` (`api/_lib/send-email.js`, Resend; chưa có `RESEND_API_KEY` thì im lặng bỏ qua, không phá luồng). Mỗi sản phẩm một nhánh `isXxx = !isGn21 && isXxxContent(content) && AMOUNTS.includes(amount)` đặt trước `else if (days)`, `status='matched'`, `days/topupLuot = null`. `sepay_id` đã chống gửi trùng. HTML thư ở `api/_lib/<sp>-email.js` (mẫu: `kit-email.js`, `hl11-email.js`); chữ ký Tú Quỳnh tự thêm cuối.
Cấu trúc thư: **tiêu đề ✅/🎉 + xác nhận đã nhận tiền → nút cam vào trang → 3–4 bước đánh số → ô lưu ý (cần máy tính, Claude gói Pro) → ô upsell → nhắn Zalo khi kẹt**. Thẻ quà viền cam, giọng ấm, câu ngắn. Luôn dựng thử HTML ra file tạm, chụp ảnh xem rồi xoá file tạm trước khi commit.
Upsell hiện hành (Quỳnh chốt):
- Mua hệ thống 1.990.000đ → ô "Ngại cài đặt? Mình cài giúp": **299.000đ** (nút nhắn Zalo "CÀI GIÚP", không thu tiền tự động) + ô đen giới thiệu khoá 1:1, ghi "đăng ký khoá 1:1 thì cài giúp miễn phí".
- Khoá 1:1 (5,9/7,9/8,9 triệu): thư hẹn buổi 1 + 3 món đã mở sẵn: **App Xây Nhân Hiệu 1 tháng**, **khoá Edit Video Bằng AI + 10 template** (nhóm Zalo lớp học), **Hiểu Kênh** (cài giúp miễn phí). Trang bán 1:1 cũng phải ghi đủ các quà này (khối "2 món quà" + dòng "cài giúp miễn phí").
Giữ lp, email, app **khớp nhau** về tên và quà; sửa một chỗ thì grep các chỗ còn lại.

## 7. Quy trình làm việc
1. Hỏi 6 thứ ở mục 1 (một lần, gọn); chưa rõ tên/đường dẫn thì hỏi.
2. Gửi dàn ý khối + 1 dòng mỗi khối cho Quỳnh duyệt, hoặc làm luôn nếu cô ấy bảo "làm luôn".
3. Viết trang; xem thử ở 375px (kiểm `scrollWidth==375`, ảnh không vỡ, hiệu ứng chạy); sửa theo ảnh Quỳnh gửi.
4. Làm API + email nếu có bán; chạy `node --check`; render thử email.
5. Commit/push khi cô ấy đồng ý; sau deploy thử bản thật (curl 200, mở trang), nhắc Quỳnh **tự chuyển khoản thử một lần** và bật `RESEND_API_KEY`.
6. Nhắc phần còn TODO (ảnh học viên thật, video demo) và quyết định thuộc về Quỳnh (giá, đồng hồ, tên).

## 8. Ba khối "chuẩn kiểu" Quỳnh đã chốt (12/04), làm đúng mẫu, đừng tự thiết kế lại
Trang mẫu để học kiểu: `xay-kenh/he-thong-tu-dong/index.html` (so sánh) và `proeditor.goskill.club` (học viên nói gì). Bản làm xong: `edit-video-ai/lp/`.
1. **"Nghe có quen không?"** — mỗi hàng 2 thẻ bo góc: trái ✕ nền hồng (cách cũ, đau), phải ✓ nền xanh nhạt (cách mới). Mỗi thẻ 1 câu ngắn, chữ ≥16px, tối đa 4 hàng, dưới là dải 4 số to (`lp-stats`). Hàng trượt vào lần lượt khi cuộn tới.
2. **"Chỉ có ở đây" (so sánh với đối thủ)** — copy nguyên `.k-vsx` của Xây Kênh Tự Động (CSS dòng ~146–167, HTML ~256–270): bảng trắng, cột cam phát sáng bên phải, cột xám ✕ tròn, hàng trượt vào, ✓ nảy, hai thanh điểm 0/N và N/N đếm số. Chữ hàng 17px đậm, nền xen kẽ cho dễ đọc. Mỗi hàng là một điều **đúng sự thật** đối thủ không làm; nói chung chung, không nêu tên app nào. Bản "hai cột thẻ" tự chế bị chê.
3. **"Học viên nói gì"** — kiểu proeditor: tiêu đề là một câu trích thật; 3 thẻ lớn đầu (dấu “ vàng, câu nói to 20px đậm, tên + bối cảnh, ảnh chụp tin nhắn thật bo góc, nhãn "Bấm để xem lớn"), phần còn lại vuốt ngang với bộ đếm "1 / N", bấm ảnh mở xem lớn toàn màn hình. Chỉ dùng tin nhắn thật, trích đúng chữ. Code mẫu: `#feedback`, `.fb-*` trong `edit-video-ai/lp/`.
Sai tên sản phẩm là lỗi hay gặp: bộ kit + app học KHÔNG phải "khoá học trực tiếp", đừng ghi "khai giảng" khi chưa có lớp.

## 8. Trang Lộ trình dùng như app + nhận diện thương hiệu (Quỳnh chốt 04/12)
- Trang `lo-trinh-90-ngay/` là PWA: `manifest.json`, `sw.js` (service worker TRỐNG, không cache, cùng bài học `nhan-hieu/sw.js`), icon nền trắng chữ cam "HỆ THỐNG XÂY KÊNH" (`assets/icon-*.png`, tạo bằng `@resvg/resvg-js` + font Be Vietnam Pro trong `api/_lib/fonts`). `start_url "./"` tự chuyển tới trang riêng của khách sau khi đăng nhập.
- Có thẻ hướng dẫn "Thêm vào Màn hình chính" (iPhone Safari / Android Chrome) ở đầu trang, ẩn khi đã mở dạng app hoặc khách bấm "Đã hiểu"; cả 2 email xác nhận cũng có dòng mẹo này.
- **Trang Lộ trình luôn có nhận diện HIỂU + Tú Quỳnh**: dải "HỆ SINH THÁI HIỂU · Tú Quỳnh" đầu trang và chân trang đen-cam có Zalo, Facebook, TikTok, Email (cả bản xem thử). Làm trang mới cho hệ sinh thái thì giữ đủ hai khối này.

## 9. Thumbnail và dòng xem trước khi gửi link (Quỳnh chốt 05/12)
Công thức đầy đủ và script vẽ nằm ở skill `lam-thumbnail`: làm thumbnail thì dùng skill đó.
Mỗi ladipage phải có thumbnail riêng cho trang đó (đừng dùng lại ảnh của trang khác: từng gửi nhầm ảnh quảng cáo buổi Zoom).
- **KHÔNG HIỆN GIÁ** ở thumbnail, `og:description` và `meta description` (không "ưu đãi 1.990k", không giá gốc). Giá chỉ hiện trong khối giá, khi khách đã mở trang.
- **Tiêu đề thumbnail = lợi ích khách nhận được**, ngắn, đọc được trong 2 giây trên điện thoại (ví dụ "Mỗi sáng mở máy là có sẵn bài viral để đăng"). Không dùng câu hỏi than thở hay câu chung chung ("AI viết bài giúp bạn"): Quỳnh đã chê "chán", "rất tệ".
- **Có ảnh người thật** (Tú Quỳnh) trong khung cam bo góc như ảnh Zoom, kèm 1 đến 2 thẻ nổi lấy từ sản phẩm thật (ví dụ "92/100", "Đã đăng 07:00"). Một khung giao diện toàn chữ trông chán, không dùng.
- Kích thước 1200x630, nền kem đào, cam #EA580C, khối nhấn đen/cam, font **Be Vietnam Pro** (`api/_lib/fonts`), vẽ bằng resvg. Chữ không được đè mặt người, không tràn khung: LUÔN mở ảnh ra xem lại trước khi đẩy.
- Trong thẻ `<head>`: `og:image` (có `?v=N`, tăng N mỗi lần đổi ảnh), `og:image:width/height/type`, `og:title` khớp tiêu đề thumbnail.
- Sau khi đổi: Facebook và Zalo giữ ảnh cũ trong bộ nhớ đệm. Nhắc Quỳnh quét lại bằng Sharing Debugger của Facebook, và đưa link có đuôi `?a=N` để gửi ngay.

## 10. Viết tên hệ sinh thái trên ladipage (Quỳnh chốt 05/12)
Tên luôn viết kiểu nhấn mạnh, hai màu:
- "Hiểu để" là chữ ĐEN; phần sau là chữ CAM #EA580C: **Hiểu để** <cam>Xây Kênh</cam>, **Hiểu để** <cam>Hạnh Phúc</cam>, **Hiểu để** <cam>Khỏe Mạnh</cam>.
- "Hệ Sinh Thái HIỂU": "Hệ Sinh Thái" chữ ĐEN, "HIỂU" chữ CAM.
- Áp dụng ở thanh đầu trang, chân trang, thumbnail và mọi chỗ tên hiện thành chữ to; ở meta/email thuần chữ thì viết đúng tên, không cần màu.

## 11. Mục so sánh "Tự làm / Có hệ thống" (Quỳnh chốt 05/12)
Trình bày là MỘT BẢNG, không phải hai khung hồng xanh rời nhau (nhìn rẻ, bị chê "không chuyên nghiệp"). Mẫu có sẵn trong `xay-kenh/he-thong-tu-dong/index.html`, class `.k-cmp`:
- Một khung trắng viền đen 2px, bo 20px, đổ bóng cam nhạt; hai cột bằng nhau.
- Hàng tiêu đề: cột trái "✕ TỰ LÀM" nền xám chữ xám; cột phải "✓ CÓ HỆ THỐNG" nền cam #EA580C chữ trắng.
- Mỗi hàng là một cặp ĐỐI XỨNG: vế trái là cái khó (chữ xám), vế phải là cái giải quyết đúng cái khó đó (chữ đen đậm, nền kem đào #FFF7ED, viền trái cam nhạt). Đúng 3 hàng.
- Nội dung KHÔNG lặp nỗi đau đã nói ở đầu trang: hero đã nói nỗi đau rồi thì bảng này nói chi phí cụ thể (thời gian, đoán mò, không biết bài nào thắng) và cách hệ thống giải quyết.
- Kiểm tra ở khổ điện thoại trước (chữ không bị bóp, mỗi ô không quá 3 dòng).

## 12. Soát trang bằng skill ngoài (Quỳnh đồng ý 05/12)
Có 2 skill cài thêm ở máy (viết cho thị trường nước ngoài, bằng tiếng Anh). Chỉ dùng làm BƯỚC KIỂM TRA sau khi làm xong trang, không dùng để thiết kế lại:
- `landing-page-conversion-audit`: chấm trang đã làm, trả danh sách chỗ hao tỉ lệ chuyển đổi theo mức ảnh hưởng doanh thu.
- `cro`: chọn thứ cần sửa trước, khi Quỳnh hỏi "sao trang chưa ra đơn".
- Quy tắc: gợi ý của 2 skill này CHỈ để tham khảo. Nếu đụng quy tắc của HIỂU trong file này (khối giá 3 tầng + đồng hồ 60 phút, cỡ chữ 15–16.5px, hero mở bằng nỗi đau, tên hệ sinh thái hai màu, bảng so sánh) thì quy tắc của HIỂU luôn thắng. Gợi ý nào định sửa thì báo Quỳnh trước, không tự áp.
- Không dùng 2 skill này để viết lại nội dung tiếng Việt hay đổi giọng văn.

## 13. Không để giá sản phẩm khác trên ladipage chính (Quỳnh chốt 05/12)
- Ladipage của sản phẩm/buổi A **không được hiện giá, giá gốc, đồng hồ ưu đãi của sản phẩm B** (ví dụ trang buổi Zoom `xay-kenh/` từng có khối giá Xây Kênh Tự Động 1.990.000đ, Quỳnh bắt bỏ: trang vừa bán 79K vừa bán 1.990.000đ, đồng hồ 24h cũng sai ngữ cảnh).
- Sản phẩm B ở trang A chỉ giới thiệu (mockup, lợi ích, xem trang thật) và có nút dẫn sang trang riêng của B; giá nằm ở trang B.
- **Ngoại lệ duy nhất:** nêu giá B để làm nổi bật rằng giá bán ra của A rẻ (ví dụ "bộ này trị giá X, hôm nay chỉ Y", giá trị quà tặng so với giá đang bán). Khi đó giá B chỉ là mốc so sánh, không kèm nút mua/đồng hồ riêng của B.
- Khi sửa trang, grep các số tiền (`đ`) trong file và kiểm từng số có thuộc đúng sản phẩm của trang đó không.

## 14. Quy chuẩn thiết kế chi tiết (màu, font, bố cục, chuyển động)
Trước khi viết CSS cho trang mới, đọc `design-spec.md` cùng thư mục: bảng mã màu từng phần, font duy nhất Be Vietnam Pro và cỡ chữ từng cấp, cách nạp `style.css` + `theme-light.css`, bố cục 680px, hiệu ứng từng khối xuất hiện, và các khối chuẩn (`.al-flow`, `.al-tips`, `.k-vsx`). Sửa theme thật thì cập nhật cả file đó để skill luôn khớp với trang.

## 15. Thứ tự section chuẩn SEO + công cụ soát (Quỳnh chốt 05/12)
Thứ tự (khách và Google đọc từ trên xuống): **Hero (đúng 1 H1)** → nhận được gì / việc AI làm thay → nỗi đau → so sánh → các bước (cách làm) → **demo trang thật** → người đồng hành / người chia sẻ → bằng chứng → hợp với ai → giá → đăng ký + QR → giải đáp (FAQ) → kêu gọi cuối. Trang sự kiện (Zoom): hero → trong buổi nhận gì → chương trình + quà → người chia sẻ → nội dung chính (thuật toán, kiếm tiền) → giải pháp/demo → cách dùng app → đăng ký → quiz. **Demo KHÔNG đặt sát hero**: khách phải hiểu cách làm rồi mới xem nó chạy thật.
Bộ SEO bắt buộc trong `<head>`: `<title>` 30–65 ký tự, meta description 90–170 ký tự, `canonical`, `robots`, `og:url/title/description/image/locale/site_name`, `twitter:title/description/image`, JSON-LD (Product/Service/Event + Person + FAQPage nếu có `<details>`; Event Zoom ghi `startDate` ISO +07:00, `OnlineEventAttendanceMode`, giá 0). Thân trang: bọc nội dung trong `<main>`, đúng 1 H1, mọi `<img>` có `alt`, tiêu đề H2 chứa từ khoá thật, ảnh dưới màn hình đầu `loading="lazy"`. Không ghi giá sản phẩm khác vào JSON-LD (mục 13); giá 24 giờ tự đổi nên chỉ ghi giá đang chạy hoặc bỏ `offers`.
**Công cụ soát:** `python3 .claude/skills/hieukenh-ladipage/seo-check.py <trang.html> ...` — chỉ đọc, báo LỖI (thiếu canonical/og/JSON-LD/H1/main/alt) và "nên" (độ dài title/description, section sai thứ tự). Chạy trước mỗi lần giao trang; sửa hết LỖI. Bộ soát thứ tự dựa vào chữ trong H2, trang có tiêu đề lạ có thể báo nhầm, khi đó tự xem lại.

## 16. Ít chữ, kiểu khối của trang Hiểu Kênh (Quỳnh chốt 07/12)
Quỳnh chê ladipage 1:1 hai lần: "lắm chữ mà trình bày không dễ nhìn". Từ nay mọi ladipage làm theo các quy tắc này:
1. **Khối dựng sẵn là khối `k-*` của `xay-kenh/he-thong-tu-dong/index.html`**, chép CSS sang chứ không tự vẽ khối mới: `k-sec` + `k-tag` + `k-h2` (chữ đậm, dòng thứ hai bọc `<em>` màu cam), `k-sub`, `k-card k-mini` (biểu tượng + 1 tiêu đề + 1 dòng ngắn, lưới 2 cột), `k-card k-step` (số tròn cam + tiêu đề + đoạn ngắn + dòng `k-res` "🎯 Kết quả"), `k-mock` + `k-ch` (khung giả giao diện), `k-cmp` (bảng 2 cột Tự học | Có mình), `k-vs`, `k-gets`/`k-get`, `k-stats`, `k-pill`. Danh sách dài dạng thẻ chương trình `lp-program-item` đổi sang `k-step`.
2. **Một ý một khối.** Đoạn dài hơn 3 dòng trên điện thoại thì cắt thành thẻ, hoặc bỏ nếu phía dưới đã có thẻ nói đúng ý đó. Đừng viết đoạn mô tả rồi lặp lại bằng danh sách tick và nhãn.
3. **Đầu trang (hero)**: nhãn nhỏ → thẻ nỗi đau → tiêu đề → 4 thẻ `k-mini` → nút → giá → quà tặng → Zalo. Nỗi đau là **3 nhãn gạch bỏ + 1 câu hỏi lớn** (vd "Xem video hoài / Đọc khoá hoài / Học chung giáo trình → Mà vẫn không biết áp vào kênh CỦA MÌNH thế nào?"), không viết 5 dòng chữ. **Không có đoạn mô tả dưới tiêu đề**: 4 thẻ và quà tặng đã nói đủ.
4. **Tiêu đề**: không viết hoa toàn bộ, tối đa 36px; dòng đầu nhỏ xám, dòng chính cam đậm; cột nội dung hero rộng tối đa 640px để máy tính không kéo giãn chữ.
5. **Giá nổi bật**: giá gốc gạch ngang nhỏ, giá ưu đãi 30px cam đậm cùng hàng, nhãn "ưu đãi hôm nay", một dòng "đóng 1 lần, không thuê bao" dưới nút. Không để giá thành dòng chú thích xám.
6. **Hero không có lề trong**: thẻ, quà tặng, hộp Zalo phải có `width:calc(100% - 28px)` kẻo dính mép màn hình điện thoại.
7. **Thêm sản phẩm/quà vào ladipage** (vd Bộ công cụ): mỗi ý một thẻ `k-step` có khung `k-mock` giả giao diện bằng HTML (không dán ảnh thay cho mock), kèm tick và dòng kết quả; **hình chụp thật** (chụp trên điện thoại 390px, tỉ lệ 540×1169) để cuối mục trong khung vuốt ngang `lp-shot-gallery al-swipe-g`. Chụp bằng Chrome headless qua DevTools (`Emulation.setDeviceMetricsOverride` 390×844, `Page.captureScreenshot`), vì cửa sổ headless thường không xuống dưới 500px.
8. **Không đổi phần thanh toán** (khối giá, QR, form) và các khối nền tối khi đổi kiểu; chỉ đổi tiêu đề `lp-eyebrow-label` → `k-tag`, `lp-h2` → `k-h2` cho các mục sáng.
9. Soát xong chụp trang ở 390px và 1280px, không tràn ngang (`scrollWidth === innerWidth`), rồi mới đẩy lên.
