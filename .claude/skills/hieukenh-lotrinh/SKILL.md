---
name: hieukenh-lotrinh
description: Làm TRANG HỌC / TRANG LỘ TRÌNH riêng cho học viên của hệ sinh thái HIỂU (kiểu /lotrinh90ngay/<tên>/ và trang Hiểu Kênh của Tú Quỳnh): đăng nhập + đăng ký, khoá nội dung theo người mua, học theo ngày có tích "đã học xong" và thanh tiến độ, menu bài, các tab làm việc (Bắt đầu, Hồ sơ, Lịch, Hôm nay, Link, Báo cáo tuần), trang xem thử cho khách chưa mua, cài như app (PWA), tour "❓ Hướng dẫn", ảnh xem trước khi gửi link. Dùng ngay khi Quỳnh nhắn "làm trang học", "làm trang lộ trình", "trang riêng cho học viên", "thêm học viên vào lộ trình", "làm giống trang Hạnh / trang Tú Quỳnh", "khoá X cũng cần trang như vậy", kể cả khi không nói chữ "skill".
---

# hieukenh-lotrinh: làm trang học / lộ trình giống trang Lộ trình 90 ngày

Bài mẫu sống: `lo-trinh-90-ngay/` (xem thật: `/lotrinh90ngay/kim-hanh/` là kiểu **học theo ngày**; `/lotrinh90ngay/tu-quynh/?xem-thu=1` là kiểu **trang làm việc có tab** của Hiểu Kênh). **Mở file mẫu ra copy khung, đừng viết lại từ đầu.** Làm ladipage bán thì dùng skill `hieukenh-ladipage`, skill này chỉ lo phần trang SAU khi khách đã mua.

## 0. Cách làm việc với Quỳnh
- Quỳnh không rành kỹ thuật, nhắn ngắn viết hoa, hay gửi ảnh chụp, **xem bằng điện thoại**. Mọi thứ chốt bằng ảnh xem thử 375px, không giải thích dài.
- Giá, tên khoá, ai được vào, bao nhiêu ngày là quyền của Quỳnh: đưa khuyến nghị kèm lý do ngắn rồi chờ chốt.
- Chữ trong app xưng "mình"/"bạn", không "anh". Cỡ chữ thân 15–17px, input ≥16px, font Be Vietnam Pro.
- Sửa xong `node --check` mọi file JS, chỉ `git add` file của việc này, commit + push `main` khi Quỳnh nói. Chị nào chốt điều gì thì tự ghi vào quy tắc (file này) không chờ nhắc.

## 1. Chọn kiểu trang (hỏi 1 câu nếu chưa rõ)
| Kiểu | Dùng khi | Mẫu |
|---|---|---|
| **A. Học theo ngày** | khoá có lộ trình cố định (30/60/90 ngày): mỗi ngày học gì, làm gì, quay gì, đăng gì | `index.html` + `api/_lib/lotrinh/data.js` |
| **B. Trang làm việc có tab** | học viên dùng bộ công cụ/AI, kết quả AI đẩy lên cho họ xem (hồ sơ, lịch, bài hôm nay, link, báo cáo) | `kit-view.js` + `api/hieukenh-publish.js` |
Có thể gộp: A làm khung, B gắn vào như 1 phần (hiện nay `showKit()` trong index.html làm đúng việc này).

## 2. Khung file (đã chạy ổn, giữ nguyên)
- `lo-trinh-90-ngay/index.html`: HTML + CSS + JS khung. Màn **đăng nhập** (`#authwrap`) → **app** (`#app`: thanh trên có % tiến độ, nút ❓ Hướng dẫn, Thoát; menu `#menu`; nội dung `#lesson`) → **khoá** (`#locked`, có nút mua) → **`#kit`** (trang làm việc B).
- `lo-trinh-90-ngay/kit-view.js`: IIFE, `CSS +=` từng khối, bản đồ `RENDER`, mỗi tab 1 hàm `renderX(root, D)`, `CTX` giữ trạng thái chung. Cache-bust bằng `kit-view.js?v=<ngày><mã>` trong index.html, **mỗi lần sửa phải tăng số này** nếu không điện thoại vẫn chạy bản cũ.
- Nội dung khoá A nằm ở `api/_lib/lotrinh/` (`data.js` ngày, `frames.js` khung bài, `guides.js` hướng dẫn) và **chỉ gửi về sau khi xác minh** (`api/lo-trinh-content.js`), không để file tĩnh ai cũng tải.
- `vercel.json`: slug đẹp `/lotrinh90ngay/<slug>/` đã rewrite sẵn về cùng 1 index.html, **không cần thêm rewrite khi thêm học viên**. Khoá mới có đường dẫn khác thì thêm đúng 2 dòng rewrite như mẫu, nhớ `includeFiles` cho thư mục `_lib/<khoá>`.
- `manifest.json` + `sw.js` + `assets/icon-*.png`: cài như app (theme `#EA580C`, `display: standalone`).
- Tiến độ: bảng `lo_trinh_progress (user_id, data jsonb)` (schema `supabase/schema_lo_trinh_kenh.sql`) + bản sao localStorage `lotrinh_kh_<userId>`; lưu debounce qua `queueSave()`, mất mạng vẫn không mất. Khoá mới: tạo bảng/cột trong file schema RIÊNG của app (đừng thêm vào `schema_full.sql`), nhắc Quỳnh chạy lại file đó khi cô ấy hỏi.

## 3. Cho ai vào (cổng truy cập)
Trong `api/lo-trinh-content.js`: (1) slug phải nằm trong `STUDENTS` (thêm học viên = thêm 1 dòng, slug không dấu, chữ thường, nối gạch ngang); (2) tài khoản đăng nhập phải là admin / đã trả đúng mức tiền (dò `sepay_transactions` theo ref_code) / được cấp tay `profiles.hl11_access` / nằm trong biến Vercel `LOTRINH_EMAILS`. Trang loại B của học viên mua Hiểu Kênh do `api/hieukenh-publish.js` tạo tự động, chỉ chủ trang + admin xem.
- **Mỗi số tiền phải duy nhất toàn repo** (webhook SePay đoán gói theo số tiền).
- Admin = email Quỳnh hoặc `role='admin'`. **Đừng** dùng danh sách email học viên làm admin (sẽ cho họ xem trang người khác).
- Màn đăng nhập luôn có 2 tab **Đăng nhập + Đăng ký**, có "Quên mật khẩu?", ô mật khẩu có nút Hiện/Ẩn. Màn khoá phải nói rõ vì sao khoá và có nút mua/Zalo.

## 3b. Trang quản trị: chị Quỳnh tự mở lộ trình của mọi học viên
`/lotrinh90ngay/quan-tri` (file `lo-trinh-90-ngay/quan-tri.html` + `api/lo-trinh-admin.js`): danh sách học viên 1:1 (đọc từ `STUDENTS`, export ở `lo-trinh-content.js`) và học viên bộ kit (bảng `hieukenh_sites`, tự hiện khi họ đẩy trang lần đầu), mỗi người có nút "Mở lộ trình" + "Chép link". Chỉ admin (email chị Quỳnh / `role='admin'`) xem được, **không** dùng `OWNER_EMAILS` làm admin. Thêm học viên 1:1 mới thì chỉ cần thêm vào `STUDENTS`, trang này tự có. **Dùng địa chỉ KHÔNG có `.html`**: Vercel bật `cleanUrls` nên `quan-tri.html` bị chuyển hướng sang địa chỉ không đi qua cổng `/lotrinh90ngay` và domain báo 404. Tên `quan-tri` nằm trong `RESERVED` của `hieukenh-publish.js` để không học viên nào mang slug này.
**Khi tự kiểm trang trên domain bằng Chrome của chị:** chỉ mở MỘT thẻ cùng lúc trên domain, nhiều thẻ cùng làm mới mã đăng nhập sẽ làm phiên hết hiệu lực (API trả 401, trang hiện "Đã khoá"), chị phải đăng nhập lại.

## 4. Trang xem thử cho khách chưa mua (Quỳnh rất kỹ chỗ này)
- Slug demo (`tu-quynh`) khai báo ở **2 chỗ**: `DEMO_SLUGS` trong `api/lo-trinh-content.js` và các chỗ so `LT_SLUG === 'tu-quynh'` trong `index.html` (ẩn màn đăng nhập, ẩn nút Hiện, `?xem-thu=1`). Muốn thêm trang xem thử thứ hai phải sửa cả hai, quên một là hỏng. Demo mở không cần đăng nhập, **chỉ đọc**; mọi API ghi vẫn đòi đúng chủ trang, đừng nới.
- Máy chủ **cắt link riêng, link aff, link tải bộ kit** khỏi dữ liệu trước khi gửi (`anLinkDemo`), thay bằng chữ "[link riêng của bạn]".
- **Không để lộ mật khẩu/email của chủ trang**: ô mật khẩu ẩn nút "Hiện", ô email/mật khẩu ở slug demo readonly và xoá giá trị. Từng bị phát hiện: khách bấm Hiện là thấy mật khẩu của Quỳnh. Làm trang demo mới phải thử đúng việc này.
- Nút bị chặn khi xem thử hiện câu `DEMO_MSG` ("Đây là bản xem thử... Mua Hiểu Kênh để có trang riêng"), không im lặng.
- Có `?xem-thu=1` để nhúng vào ladipage (khối "Xem trang thật").

## 5. Thiết kế (giữ đồng bộ với cả hệ sinh thái)
- Màu: nền `--bg:#FFF7ED`, thẻ trắng viền cam nhạt `--line:#FED7AA`, nút/tab đang chọn **cam đặc `#EA580C`**, khung đen = nhấn mạnh, chữ `--ink:#1F2937`. Thẻ bo 18px, bóng nhẹ.
- Menu bài thu được (nút "📚 Danh sách bài"), nhóm theo giai đoạn; tab ngang cuộn được, không xuống dòng.
- **Thu gọn mặc định**: văn bản/danh sách dài có "Đọc thêm ▾"; nhóm lọc >4 mục thành dropdown; thao tác từng mục (xoá/sao chép/…) nằm sau "▾ Tuỳ chọn", không bày phẳng.
- **Bảng**: cột số/thứ tự dùng class `kvnum` (hẹp, không xuống dòng), cột chữ để co giãn. Từng hỏng: ép `th:first-child{width:1%}` làm cột "Việc" bị bóp; chỉ ép cột số.
- **Tự lưu mọi trạng thái đang làm** (chữ đã gõ, ảnh tải lên, kết quả AI chưa lưu chỗ khác): chuyển tab hay tải lại không được trắng. Việc tích "đã học xong" lưu ngay.
- **Tour "❓ Hướng dẫn"** cho mỗi trang/tab mới (spotlight như nhân hiệu), tự mở lần đầu (`lotrinh_kh_help_seen`).
- Nội dung AI viết cho học viên (bio, câu mời, bài đăng): **phải học từ kênh viral cùng ngách**, chấm điểm, so với bản cũ, cho chọn lại; không để AI tự bịa văn. Câu mời/link học viên được tự sửa hoặc nhờ AI viết lại (hiện lưu localStorage `kv-moi-<tên>`).
- Mục "chủ đề / dạng bài đang thắng" thuộc **Hồ sơ / Báo cáo tuần**, không để ở Lịch.
- Gợi ý cài lên điện thoại: chỉ hiện khi **chưa cài và đang ở điện thoại**; đã chạy standalone hoặc ở máy tính thì không hiện, có nút "Mình cài rồi, ẩn đi" (`kv-pwa-hint`).

## 5b. Quy tắc Quỳnh đã chốt (06-07/12)
- **"Xây Kênh Tự Động" là tên chương trình**, đừng đổi hàng loạt chữ "Hiểu Kênh" ở tab, đăng nhập, manifest khi chưa hỏi. Tiêu đề trang: `Xây Kênh Tự Động của <tên>`.
- **Bảng tỷ lệ** = biểu đồ vòng (chia theo số bài lọt top hoặc số bài) kèm thanh lượt xem, giống "Chủ đề đang thắng". KHÔNG chia phần trăm theo tổng các số trung vị (vô nghĩa), KHÔNG dùng vòng tròn chia theo tổng lượt xem. Bảng trùng với biểu đồ có sẵn thì ẩn.
- **Hai loại khác nhau không chung một bảng**: "Dạng bài" và "Khung giờ" tách 2 phần.
- **Thứ tự Hồ sơ**: một nhìn, người xem, ngách, chủ đề/dạng bài đang thắng, giờ đăng, bio, kênh viral, từ khoá, việc còn lại.
- **Số bài hiển thị = số bài THẬT học viên đang đăng** (`so_bai_ngay`), không hiện số kế hoạch gốc.
- **Điện thoại dùng thẻ, không cuộn dài**: Hồ sơ và Báo cáo tuần mỗi mục là 1 thẻ (hàng nhãn, Trước/Tiếp, vuốt ngang, `deckify`); Lịch chọn ngày rồi xem bài theo giờ. Trang mới mặc định làm kiểu này.
- **Giờ vàng, số liệu**: chỉ giờ + nhãn 1-2 chữ, không viết câu.
- **Content hay**: giọng thật + kho chuyện thật + chọn kiểu giọng A/B/C nằm ở BƯỚC CUỐI lệnh 1 (hồ sơ), không phải lệnh riêng; tài liệu `references/giong-viet-that.md`; mọi lệnh viết bài đọc chúng trước.

## 6. Ảnh xem trước khi gửi link (Zalo/Facebook)
og:title/description nói **lợi ích cho học viên**, không giá, không "ưu đãi". Ảnh 1200×630 `img/thumb-lotrinh-vN.jpg` có chân dung Quỳnh, tiêu đề lợi ích, font Be Vietnam Pro (`api/_lib/fonts`, vẽ bằng `@resvg/resvg-js`). **Đổi ảnh là đổi tên file (v7, v8…)**, vì Zalo/Facebook nhớ ảnh cũ; nhắc dùng Facebook Sharing Debugger quét lại. Tên hệ sinh thái viết hai màu theo `hieukenh-ladipage` mục 10.

## 7. Quy trình thêm 1 học viên / 1 khoá mới
1. Hỏi: kiểu A hay B, tên + slug, ai được vào (đã trả tiền / cấp tay), số ngày, nội dung từng ngày.
2. Nội dung ngày vào `data.js` (`[tên ngày, [học], [làm], [quay], bài chính]`), link dùng cú pháp `{{KHOA|chữ}}` và khai ở `LINKS`.
3. Thêm slug vào `STUDENTS` (hoặc để `hieukenh-publish` tự tạo cho loại B).
4. Chạy thử bằng bộ giả lập: `python3 -m http.server`, bơm `window.supabaseClient` giả trước khi nạp `index.html`, hoặc harness nạp `kit-view.js` rồi gọi `RENDER[key](container, D)` với dữ liệu mẫu (`mau/tuan-mau.json` trong bộ kit).
5. **Kiểm tra bắt buộc ở 375px và desktop**: không tràn ngang (`document.documentElement.scrollWidth <= innerWidth`), chữ ≥14px, bảng không bóp cột, không lộ mật khẩu ở demo, đã cài rồi thì không hiện gợi ý cài. Từng sót: tab Hôm nay tràn ~24px, tab Bình luận tràn ~160px ở 382px.
6. Tăng `?v=` của `kit-view.js`, `node --check`, commit + push.
7. Gửi Quỳnh link + ảnh chụp điện thoại; nhắc Sharing Debugger nếu đổi ảnh xem trước.

## 8. Nhắc việc ngoài code (nói 1 lần, ngắn)
Khoá push thông báo cần VAPID keys + RESEND trên Vercel và thử trên điện thoại thật; file schema đổi thì Quỳnh phải chạy lại; trang mới học viên mua Hiểu Kênh được đồng bộ từ bộ kit (`CAP_NHAT_TU_BO_KIT.sh` + zip), Claude tự chạy, không bảo Quỳnh chạy.

## Tên app trên điện thoại (Quỳnh chốt 10/12)
Trang lộ trình của học viên khi thêm vào màn hình chính LUÔN tên là **Hiểu Kênh**, không kèm đuôi hay tên học viên. Giữ đúng ở cả 3 chỗ: `<title>`, `apple-mobile-web-app-title`, `name` và `short_name` trong `manifest.json`. Câu mô tả dài chỉ đặt ở `og:title`, `og:description`.
