---
name: ladipage-ban-khoa
description: Làm ladipage (trang bán hàng một trang) tiếng Việt cho khoá học / bộ kit / sản phẩm số của Quỳnh — cấu trúc 13 khối chuyển đổi học từ proeditor.goskill.club, kết hợp quy tắc riêng của repo (mở đầu bằng nỗi đau, khối giá 3 tầng + đồng hồ đếm ngược, cỡ chữ ≥15px, VietQR). Dùng ngay khi Quỳnh nhắn "làm ladipage", "làm trang bán", "landing page", "trang giới thiệu bộ kit/khoá", kể cả khi không nói chữ "skill".
---

# Làm ladipage bán khoá / bộ kit

Ladipage tốt không phải trang đẹp, mà là trang dẫn một người lạ đi từ "nghe có quen" → "cái này giải được chuyện của mình" → "rủi ro thấp, mua thôi". Trang mẫu (proeditor.goskill.club, ~15.000px cao, 1 trang cuộn dọc) làm đúng thứ tự đó.

## Trước khi viết — hỏi/lấy đủ 6 thứ
Thiếu thứ nào thì đọc file trong repo hoặc hỏi Quỳnh một lần, đừng bịa:
1. Sản phẩm gồm những gì (liệt kê từng món + giá trị quy đổi từng món).
2. Giá gốc, giá ưu đãi, ưu đãi kéo dài bao lâu / còn bao nhiêu suất. **Giá phải là số duy nhất** trong mọi bảng giá của repo (webhook SePay đoán gói theo số tiền, xem CLAUDE.md).
3. Khách mục tiêu + nỗi đau thật của họ (lấy từ tin nhắn/bình luận khách nếu có).
4. Bằng chứng thật: ảnh tin nhắn học viên, video/ảnh kết quả, số liệu. Không có thì để chỗ trống đánh dấu TODO, không bịa lời khen.
5. Cam kết/hoàn tiền (chỉ viết điều Quỳnh thực sự đồng ý).
6. Kênh liên hệ (Zalo) và luồng nhận hàng sau khi trả tiền.

## Khung 13 khối (thứ tự quan trọng)
1. **Hero** — nhãn đối tượng ("DÀNH CHO …") → H1 đánh vào nỗi đau/kết quả → 1 câu giải thích sản phẩm → nút CTA → 3 dấu ✓ xoá rào cản ("Không cần biết X"). Theo quy tắc repo: mở bằng nỗi đau sắc (lp-hero-pain) trước khi nói sản phẩm.
2. **Tư vấn nhẹ** — nút Zalo "tôi muốn hỏi trước": kéo người chưa dám mua ở lại.
3. **"Cài xong, bạn có…"** — 3–4 kết quả cầm được, đánh số 01–04.
4. **Bằng chứng sớm** — 2–3 câu học viên nói thật ngay phía trên màn hình thứ 2–3, rồi link "xem tin nhắn thật ↓".
5. **Demo/thư viện kết quả** — video/ảnh mẫu theo ngành hoặc kiểu; mô tả mỗi mẫu 1 dòng cụ thể. Có đoạn "Chưa thấy ngành của bạn? Nhắn mình".
6. **FAQ nhanh "đây là gì, dùng ra sao"** — 4 câu bằng lời thường, đặt TRƯỚC phần giải thích dài để người mới không lạc.
7. **"Nghe có quen không?"** — bảng ✕ (cách làm cũ, đau) | ✓ (cách mới), 3 hàng. Câu chốt: "Bạn không cần X. Bạn cần Y." rồi CTA.
8. **Hệ thống/quy trình từng bước** — mỗi bước: tên, mockup nhỏ, 3 gạch đầu dòng, dòng "Kết quả: …". Có dải số liệu (30 phút/video, 1 câu…).
9. **Người đứng sau** — 1 đoạn: kinh nghiệm thật, vì sao tin được, ai hỗ trợ sau khi mua.
10. **Lời học viên** — ảnh chụp nguyên bản, ghi "không sửa chữ", kèm bối cảnh (nhóm nào, gửi gì); ẩn bớt, nút "xem thêm".
11. **Nội dung + so sánh + quà** — "Học xong bạn tự làm được gì" (câu nghĩa "làm được" không phải "học được"), bảng so sánh 4 lựa chọn (tự làm / thuê / mua lẻ / sản phẩm này, nêu nguồn số liệu), quà tặng.
12. **Giá + cam kết + hoàn tiền + FAQ phản đối** — xem mục Giá. Hộp "Rủi ro để mình chịu" nêu điều kiện hoàn tiền cụ thể (bao nhiêu ngày, cần làm gì). FAQ 6–7 câu gỡ phản đối thật (không có thiết bị, ngại lộ mặt, hết hạn thì sao, hợp với ai/chưa hợp với ai, tốn thêm phí không, cần chuẩn bị gì).
13. **Form đăng ký + VietQR + CTA cuối + footer** — 3 ô (tên, SĐT, email) → sinh mã QR → hiện trạng thái chờ → nhận hàng. Dưới form lặp lại 3 dấu ✓ cam kết và thời gian nhận hàng.

CTA "ĐĂNG KÝ NGAY" lặp khoảng sau khối 1, 7, 8, 12 và cuối — mỗi 2–3 màn hình có một nút, nút luôn ghi giá.

## Khối giá (quy tắc repo — copy `tai-chinh/lp`, xem `giai-nghiep/lp`)
Giá gốc gạch đỏ → giá ưu đãi to (−%) + "tiết kiệm …" → đồng hồ đếm ngược 60 phút (hết giờ lặng lẽ lên giá, QR dùng đúng giá lúc sinh); lặp ở hero, khối giá, form, cuối trang, thanh sticky. Class có sẵn: `lp-hero-pain`, `lp-price-stack`, `lp-countdown`, `lp-sticky`, `lp-price-card`, `lp-signup-card`, `lp-pay-*`. Bảng giá liệt kê từng món kèm giá trị quy đổi, tổng giá trị, rồi "Học phí hôm nay" — để khách thấy chênh lệch.
Ngoại lệ đồng hồ 24 giờ tính từ lúc mở trang: chỉ khi Quỳnh nói rõ; đừng thêm cơ chế chống lách.

## Giọng và chữ
- Lời thường, xưng "mình" / "bạn" (không "anh" trong app/trang). Không dùng thuật ngữ nội bộ.
- Câu cụ thể thắng câu hoa mỹ: số (30 phút, 25 chủ đề, 18 kiểu), tên việc, ví dụ lời nói thật.
- Quy tắc collapse: danh sách dài thì "Đọc thêm / Xem thêm".
- Cỡ chữ (bắt buộc, không copy cỡ nhỏ của trang mẫu): thân bài 15–16.5px, line-height 1.6–1.75; input ≥16px (iOS tự zoom nếu nhỏ hơn); H1 `clamp(30px, 6.5vw, 44px)`; H2 26–30px; nút 16–17px đậm; nhãn phụ 11–13px. Font Be Vietnam Pro.
- Thumbnail/og:image: font Be Vietnam Pro, không để giá nếu như các lp khác.

## Kỹ thuật
- Thư mục `<tên-app>/lp/` gồm `index.html` + `style.css` (copy từ lp có sẵn), thêm `/<app>/api/*` vào `vercel.json` nếu có API riêng.
- Đăng ký → API `<x>-lp-signup` (tạo đơn + ref_code), QR VietQR lấy `PAYMENT_BANK`, nội dung chuyển khoản `SEVQR <ref_code>`; polling `<x>-lp-status` đến khi webhook SePay khớp. Chỉ tạo API mới khi Quỳnh duyệt luồng nhận hàng.
- Responsive điện thoại trước: Quỳnh xem bằng điện thoại thật. Kiểm tra bằng preview ở 375px.
- `node --check` file JS, rồi commit + push main như quy ước repo (chỉ khi Quỳnh nói đăng).

## Cách làm việc
1. Hỏi/xác nhận 6 thứ ở trên (một lần, gọn).
2. Gửi dàn ý 13 khối với tiêu đề + 1 dòng nội dung mỗi khối cho Quỳnh duyệt — rẻ hơn viết xong rồi sửa.
3. Viết trang, chạy preview ở mobile, chụp ảnh.
4. Nhắc: giá phải khác mọi giá khác trong `AMOUNT_TO_DAYS`; phần cần ảnh/ảnh học viên đang để TODO.
