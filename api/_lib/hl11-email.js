// Email gửi khách NGAY SAU KHI chuyển khoản học phí khoá "Huấn Luyện 1:1" (ladipage xay-nhan-hieu-1-1/lp/, nội dung CK
// "SEVQR HL11 <ref_code>", 5.900.000đ / 7.900.000đ / 8.900.000đ). Gọi từ api/sepay-webhook.js. Chữ ký Tú Quỳnh do send-email.js tự thêm.
// Link nhóm Zalo Edit Video AI chỉ nằm trong thư gửi người đã trả tiền (giống api/hl11-status.js chỉ trả link sau khi xác nhận tiền về).
const APP_URL = 'https://hesinhthaihieu.com/webxaynhanhieu/';
const KIT_URL = 'https://hesinhthaihieu.com/lotrinh90ngay/';
const GROUP_EDIT_VIDEO_AI = 'https://zalo.me/g/c9y7thxlocz9b9axgw1k';
const ZALO = 'https://zalo.me/0866849193';

function hl11EmailHtml(name, email, amount, esc) {
  const btn = 'display:inline-block;background:#EA580C;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700;font-size:16px;';
  const card = (tag, title, body, action) => `<div style="border:2px solid #EA580C;border-radius:14px;padding:14px 16px;margin-top:14px;"><div style="font-size:13px;font-weight:700;letter-spacing:.06em;color:#EA580C;">${tag}</div><div style="font-size:18px;font-weight:700;color:#111;margin:4px 0 6px;">${title}</div><div style="font-size:15.5px;line-height:1.55;">${body}</div>${action ? `<p style="margin:12px 0 0;">${action}</p>` : ''}</div>`;
  return `
  <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#333;font-size:16px;line-height:1.6;">
    <h2 style="color:#111;margin:0 0 10px;">🎉 Chào mừng bạn vào khoá Huấn Luyện 1:1!</h2>
    <p>Chào ${esc(name || 'bạn')},</p>
    <p>Mình đã nhận được học phí <b>${Number(amount).toLocaleString('vi-VN')}đ</b>. Cảm ơn bạn đã tin tưởng giao kênh cho mình đồng hành. Từ giờ bạn không phải mò một mình nữa: <b>3 buổi trực tiếp (6 tiếng)</b>, mở đúng kênh của bạn ra làm, đồng hành tới khi kênh viral.</p>
    <p style="font-weight:700;color:#111;margin:18px 0 0;">Việc đầu tiên: hẹn buổi 1</p>
    <p style="margin:4px 0 10px;">Bạn nhắn Zalo cho mình để chọn giờ phù hợp nhé.</p>
    <p style="margin:0 0 6px;"><a href="${ZALO}" style="${btn}">Nhắn Zalo hẹn buổi 1 →</a></p>
    <p style="font-weight:700;color:#111;margin:24px 0 0;">🎁 3 món đã mở sẵn cho bạn</p>
    ${card('QUÀ 1', 'App Xây Nhân Hiệu, dùng 1 tháng', 'Định vị, Sửa kênh, Viết content, Lịch đăng AI. Đăng nhập bằng đúng email <b>' + esc(email) + '</b> và mật khẩu bạn đã tạo lúc đăng ký.', `<a href="${APP_URL}" style="${btn}">Vào app →</a>`)}
    ${card('QUÀ 2', 'Công cụ Edit Video Bằng AI + 10 template', 'Tự dựng video chuẩn phong cách bằng AI, không cần thuê editor. Bạn vào nhóm Zalo hỗ trợ để nhận bài học và <b>10 template</b> dựng sẵn.', `<a href="${GROUP_EDIT_VIDEO_AI}" style="${btn}">Vào nhóm Zalo hỗ trợ →</a>`)}
    ${card('TRONG GÓI', 'Hệ Thống Xây Kênh Tự Động', 'Hệ thống chọn ngách, tìm kênh viral, viết bài mỗi sáng, đăng bài và trả lời bình luận giúp bạn. Đăng nhập bằng cùng email, vào mục <b>Bắt đầu</b> để tải và cài. <b>Mình cài giúp bạn miễn phí</b>, bạn chỉ cần nhắn Zalo “CÀI GIÚP”.', `<a href="${KIT_URL}" style="${btn}">Vào trang hệ thống →</a>`)}
    <div style="border:1px dashed #EA580C;border-radius:12px;padding:12px 16px;margin-top:18px;font-size:15px;">📱 <b>Mẹo:</b> mở trang của bạn trên điện thoại rồi bấm <b>“Thêm vào Màn hình chính”</b> (iPhone: nút Chia sẻ trong Safari; Android: dấu ⋮ trong Chrome). Bạn sẽ có biểu tượng <b>Hệ Thống Xây Kênh</b> như một app, mở ra xem bài hôm nay chỉ một chạm.</div>
    <div style="background:#FFF7ED;border-radius:12px;padding:14px 16px;margin-top:18px;font-size:15px;">
      <b>Lưu ý:</b> hệ thống chạy trên <b>máy tính</b> (Mac hoặc Windows) và cần <b>Claude gói Pro</b> (bạn đăng ký riêng với Claude). Bạn chưa có thì cứ báo mình, buổi 1 mình hướng dẫn luôn.
    </div>
    <p style="margin-top:18px;">Có gì chưa rõ, bạn nhắn Zalo <a href="${ZALO}">0866 849 193</a>, mình trả lời ngay.</p>
    <p style="color:#6B7280;font-size:14px;">Nếu bạn không đăng nhập được app hoặc trang hệ thống, kiểm tra thư mục Spam hoặc nhắn Zalo để mình mở tay cho bạn.</p>
  </div>`;
}

module.exports = { hl11EmailHtml };
