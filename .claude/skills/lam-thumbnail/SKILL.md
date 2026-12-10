---
name: lam-thumbnail
description: Công thức làm thumbnail / ảnh xem trước khi gửi link (og:image 1200x630) cho mọi trang của hệ sinh thái HIỂU (ladipage, trang học, lộ trình, sản phẩm số), kèm script vẽ và tự kiểm. Dùng ngay khi Quỳnh nhắn "làm thumbnail", "ảnh gửi link chưa đẹp", "thumbnail xấu quá", "đổi ảnh xem trước", hoặc khi vừa làm một trang mới chưa có og:image, kể cả khi không nói chữ "skill".
---

# Công thức thumbnail

Người nhận link nhìn ảnh khoảng 2 giây, trên màn điện thoại, ảnh chỉ rộng chừng 360px. Mọi quy tắc dưới đây phục vụ 2 giây đó.

## 5 thành phần
1. **Tên thương hiệu** góc trên trái, hai màu: phần đầu đen, phần sau cam (HIỂU **KÊNH**).
2. **Tiêu đề nói khách được gì**, tối đa 10 chữ, 2 đến 3 dòng, cụm đáng tiền tô cam. Ví dụ "Mỗi sáng mở ra là có sẵn bài để đăng". Được mở bằng câu hỏi nếu trả lời ngay ("Hôm nay đăng gì? Mở ra là có.", Quỳnh duyệt 10/12). Không dùng câu than, câu chung chung kiểu "AI viết bài giúp bạn" (Quỳnh đã chê "chán", "rất tệ").
3. **Hình bên phải, chọn theo trang** (Quỳnh chốt 10/12: "có cái cần ảnh mình, có cái không"):
   - Trang bán dựa vào uy tín người dạy (khoá học, huấn luyện 1:1, Zoom): ảnh thật Tú Quỳnh, khoá `anh` (mẫu `mau-hieu-kenh.json`).
   - Trang công cụ, app, trang học (khách quan tâm bên trong có gì): hình điện thoại hiện đúng màn sản phẩm, khoá `dien_thoai` (mẫu `mau-san-pham.json`, đang dùng cho trang Hiểu Kênh).
   Chưa rõ thuộc loại nào thì vẽ cả hai cho chị chọn.
4. **Thẻ nổi** (chỉ kiểu ảnh người): 1 đến 2 thẻ lấy từ sản phẩm thật (số bài, giờ đã đăng, điểm). Không bịa số liệu.
5. **Tối đa 3 nhãn** ngắn ở đáy, mỗi nhãn 2 đến 3 chữ.

Màu: nền kem đào, cam #EA580C, khối nhấn đen. Font chỉ Be Vietnam Pro, đậm nhất là 800 (đặt 900 là trình duyệt tô đậm giả, dấu tiếng Việt bị bè).

**Không bao giờ hiện giá hay ưu đãi** trên thumbnail, `og:description`, `meta description`.

## Làm
1. Chép file mẫu đúng kiểu ra thư mục nháp, sửa chữ và ảnh. `{chữ}` là chữ cam. `anh_canh` chỉnh vị trí mặt trong khung, `co_chu` chỉnh cỡ tiêu đề (mặc định 66).
2. Vẽ:
```bash
python3 .claude/skills/lam-thumbnail/ve.py <cau-hinh.json> <thu-muc-trang>/img/thumb-<ten>-v1.jpg
```
3. Script phải in **ĐẠT** (kiểm tiêu đề, giá, số nhãn, chữ tràn sang ảnh, chữ đè nhau).
4. **Mở cả ảnh to lẫn bản `-nho.jpg` ra xem**: mặt không bị cắt hay bị thẻ che, đọc được tiêu đề ở cỡ nhỏ. Script không thấy được hai lỗi này. Xoá bản `-nho.jpg` trước khi commit.
5. Gửi ảnh cho Quỳnh xem rồi mới gắn vào trang, trừ khi chị đã bảo cứ làm.

## Gắn vào trang
- Mỗi trang một ảnh riêng, không dùng lại ảnh trang khác (từng gửi nhầm ảnh quảng cáo buổi Zoom).
- Đổi ảnh thì **đổi tên file** (`-v2`, `-v3`...), vì Facebook và Zalo giữ ảnh cũ theo địa chỉ.
- Trong `<head>`: `og:image`, `og:image:width` 1200, `og:image:height` 630, `og:image:type`, `twitter:image`, `og:title` khớp ý tiêu đề.
- Đẩy xong, kiểm ảnh ở địa chỉ Vercel trước (`hieu-ai-os-dashboard.vercel.app/<thư mục>/img/...`) cho đến khi ra 200, **rồi mới** mở link trên `hesinhthaihieu.com`. Mở sớm quá thì Cloudflare nhớ lỗi 404 suốt 1 tiếng (đã bị ngày 10/12), lúc đó phải đổi tên file. Nhắc chị: link đã gửi cần thêm `?a=2` ở cuối hoặc quét lại bằng Sharing Debugger của Facebook.
