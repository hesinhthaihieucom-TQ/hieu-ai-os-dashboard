// Email gửi khách NGAY SAU KHI chuyển khoản mua "Hệ Thống Xây Kênh Tự Động" (ladipage xay-kenh/he-thong-tu-dong/, nội dung CK
// "SEVQR KIT <ref_code>"). Gọi từ api/sepay-webhook.js. Chữ ký Tú Quỳnh do send-email.js tự thêm cuối thư.
// Vì sao ghi rõ "làm trên máy tính + Claude gói Pro": đây là điều khách hay hiểu nhầm nhất, nói ngay trong thư để khỏi hỏi lại.
const LOGIN_URL = 'https://hesinhthaihieu.com/lotrinh90ngay/';

function kitEmailHtml(name, email, amount, esc) {
  const btn = 'display:inline-block;background:#EA580C;color:#fff;padding:13px 26px;border-radius:999px;text-decoration:none;font-weight:700;font-size:16px;';
  const step = (n, t) => `<tr><td style="vertical-align:top;padding:6px 10px 6px 0;"><span style="display:inline-block;width:26px;height:26px;line-height:26px;text-align:center;border-radius:50%;background:#EA580C;color:#fff;font-weight:700;font-size:14px;">${n}</span></td><td style="padding:6px 0;font-size:16px;line-height:1.55;">${t}</td></tr>`;
  return `
  <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#333;font-size:16px;line-height:1.6;">
    <h2 style="color:#111;margin:0 0 10px;">✅ Bạn đã đăng ký thành công!</h2>
    <p>Chào ${esc(name || 'bạn')},</p>
    <p>Mình đã nhận được <b>${Number(amount).toLocaleString('vi-VN')}đ</b>. Cảm ơn bạn đã tin tưởng <b>Hệ Thống Xây Kênh Tự Động</b>. Tài khoản <b>${esc(email)}</b> đã được mở quyền vào trang của bạn.</p>
    <p style="text-align:center;margin:22px 0;"><a href="${LOGIN_URL}" style="${btn}">Vào trang của mình →</a></p>
    <p style="margin:0 0 6px;font-weight:700;color:#111;">Làm theo 4 bước này:</p>
    <table style="border-collapse:collapse;width:100%;">
      ${step(1, '<b>Đăng nhập</b> bằng đúng email và mật khẩu bạn đã tạo lúc đăng ký.')}
      ${step(2, 'Vào mục <b>Bắt đầu</b>, bấm tải hệ thống về và giải nén.')}
      ${step(3, 'Mở bằng ứng dụng <b>Claude</b> trên máy tính, làm theo hướng dẫn cài (khoảng 15 phút, chỉ làm 1 lần).')}
      ${step(4, 'Chạy lần lượt các lệnh 1, 2, 3… Hệ thống sẽ <b>chọn ngách, tìm kênh viral, viết bài và lên lịch</b> cho bạn. Kết quả hiện thành bảng ngay trên trang của bạn.')}
    </table>
    <div style="background:#FFF7ED;border-radius:12px;padding:14px 16px;margin-top:18px;font-size:15px;">
      <b>Lưu ý:</b> hệ thống chạy trên <b>máy tính</b> (Mac hoặc Windows) và cần <b>Claude gói Pro</b> (bạn đăng ký riêng với Claude).
    </div>
    <p style="margin-top:18px;">Kẹt ở bước nào, bạn chụp màn hình rồi nhắn Zalo <a href="https://zalo.me/0866849193">0866 849 193</a>, mình hỗ trợ ngay.</p>
    <p style="color:#6B7280;font-size:14px;">Nếu bạn không thấy trang mở, kiểm tra thư mục Spam hoặc nhắn Zalo để mình mở tay cho bạn.</p>
  </div>`;
}

module.exports = { kitEmailHtml };
