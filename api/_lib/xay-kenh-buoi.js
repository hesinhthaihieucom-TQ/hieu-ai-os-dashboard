// Cấu hình + mẫu email của PHỄU "buổi chia sẻ xây kênh Facebook qua Zoom" (trang xay-kenh/).
// Mỗi lần mở buổi mới CHỈ sửa object BUOI bên dưới (ngày giờ, link Zoom, mốc tính người đăng ký) — cả email chào mừng
// (api/sepay-webhook.js) lẫn email nhắc lịch (api/cron/xay-kenh-nhac-buoi.js) đều đọc từ đây. Riêng ladipage
// xay-kenh/index.html vẫn còn chữ ngày viết tay ở nhiều chỗ, đổi ngày thì phải thay cả bên đó.
const BUOI = {
  brand: 'Hiểu Để Xây Kênh - Hệ Sinh Thái HIỂU',
  title: 'Xây kênh Facebook từ con số 0: tất tần tật trong 1 buổi tối',
  dateLabel: '5/12',
  timeLabel: '19h30 tối',
  startIso: '2026-12-05T19:30:00+07:00',
  // Chỉ người đăng ký SAU mốc này mới được nhắc/gửi link (người đã trả phí cho buổi cũ không bị nhắc nhầm buổi mới).
  registeredFromIso: '2026-12-01T00:00:00+07:00',
  zoomUrl: 'https://us06web.zoom.us/j/83466191366?pwd=0q5qPIWtOBmjR6JXfcBbNk6VkvY1ZS.1',
  zaloGroup: 'https://zalo.me/g/iestml7pbiricqiyzmfa',
  docs: [
    { name: 'Bộ công cụ 7 bước lập kênh Facebook', url: 'https://hesinhthaihieu.com/tailieu/bo-cong-cu-7-buoc/' },
    { name: 'Checklist 3 tháng xây kênh Facebook', url: 'https://hesinhthaihieu.com/tailieu/checklist-3-thang/' },
    // Trang này chưa có route trên domain hesinhthaihieu.com (cần thêm prefix /hoi-dap-100 trong cloudflare-worker/worker.js
    // rồi deploy tay trên Cloudflare) nên tạm dùng link Vercel — đổi sang domain chính sau khi đã thêm route.
    { name: 'Bộ 100 câu hỏi đáp xây kênh Facebook', url: 'https://hieu-ai-os-dashboard.vercel.app/hoi-dap-100/' },
  ],
};

// Mốc nhắc, tính theo giờ bắt đầu buổi. Mỗi mốc gửi 1 lần/người (đánh dấu bằng cột nhac_da_gui).
// at: thời điểm gửi (ms). Tính theo ICT (UTC+7) từ startIso, không phụ thuộc múi giờ máy chạy.
function reminderPlan() {
  const start = new Date(BUOI.startIso).getTime();
  const day = BUOI.startIso.slice(0, 10);
  return [
    { key: 'sang', at: new Date(`${day}T08:00:00+07:00`).getTime(), subject: `Tối nay: Zoom ${BUOI.title}`, lead: `Hôm nay là buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> của ${BUOI.brand} mà bạn đã đăng ký. Tối nay <b>${BUOI.timeLabel} (${BUOI.dateLabel})</b> mình gặp nhau trên Zoom.` },
    { key: 't60', at: start - 60 * 60000, subject: `1 tiếng nữa: Zoom ${BUOI.title}`, lead: `Còn khoảng <b>1 tiếng</b> nữa là tới buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> (${BUOI.timeLabel} ${BUOI.dateLabel}). Bạn chuẩn bị sẵn trang Facebook hoặc kênh đang làm để mình chỉ thẳng nhé.` },
    { key: 't15', at: start - 15 * 60000, subject: `Còn 15 phút: vào Zoom ${BUOI.title}`, lead: `Còn <b>15 phút</b> nữa là bắt đầu buổi chia sẻ <b>“${BUOI.title}”</b>. Bạn bấm nút bên dưới để vào phòng Zoom ngay.` },
  ];
}


// Chữ ký cuối mọi email của phễu (chị Quỳnh gửi nguyên văn 2026-12-01). Link Facebook/TikTok đã bỏ phần tham số theo dõi.
function signatureHtml() {
  return `<p style="margin:22px 0 0">Hẹn gặp bạn,</p><div style="margin-top:10px;padding-top:12px;border-top:1px solid #E5E7EB;font-size:14.5px;line-height:1.6;color:#374151"><b style="font-size:16px;color:#111827">Tú Quỳnh</b><br>Founder | Hiểu Hạnh<br><i>Hệ sinh thái phát triển: Sức khỏe – Tâm thức – Tài chính</i><br>📩 Email: <a href="mailto:Ruby.tuquynh911@gmail.com">Ruby.tuquynh911@gmail.com</a><br>📱 Zalo/Phone: <a href="https://zalo.me/0866849193">0866849193</a><br>Facebook: <a href="https://www.facebook.com/tuquynh911/">facebook.com/tuquynh911</a><br>TikTok: <a href="https://www.tiktok.com/@hieudehanhphuc_tuquynh">@hieudehanhphuc_tuquynh</a></div>`;
}

const BTN = 'display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold';

function zoomBlock() {
  return `<p style="margin:14px 0"><b>👉 Link vào Zoom (${BUOI.timeLabel} ${BUOI.dateLabel}):</b><br><a href="${BUOI.zoomUrl}" style="${BTN}">Vào phòng Zoom</a><br><span style="font-size:13px;color:#6B7280">Nếu nút không bấm được, copy link này dán vào trình duyệt: ${BUOI.zoomUrl}</span></p>`;
}

function docsBlock() {
  return `<p><b>📚 Bộ tài liệu tặng kèm (xem được ngay):</b></p><ul>${BUOI.docs.map(d => `<li><a href="${d.url}">${d.name}</a></li>`).join('')}</ul>`;
}

function reminderEmail(step, name, escHtml) {
  return {
    subject: step.subject,
    html: `<p>Chào ${escHtml(name)},</p><p>${step.lead}</p>${zoomBlock()}<p>Cần hỗ trợ gì thì nhắn Zalo cho mình: <a href="https://zalo.me/0866849193">0866 849 193</a>. Vào nhóm Zalo của buổi để nhận thông báo kịp thời: <a href="${BUOI.zaloGroup}">tham gia nhóm</a>.</p>${signatureHtml()}`,
  };
}


// Email chào mừng gửi ngay sau khi webhook SePay xác nhận đã trả phí (api/sepay-webhook.js).
function welcomeEmailHtml(name, escHtml) {
  return `<p>Chào ${escHtml(name)},</p><p>Cảm ơn bạn đã đăng ký buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> của ${BUOI.brand}, diễn ra lúc <b>${BUOI.timeLabel} ${BUOI.dateLabel}</b>.</p>${zoomBlock()}<p><b>👉 Việc cần làm ngay: vào nhóm Zalo</b> để nhận thông báo và thông tin buổi:<br><a href="${BUOI.zaloGroup}" style="display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:bold">Vào nhóm Zalo buổi ${BUOI.dateLabel}</a></p>${docsBlock()}<p><b>🎁 Quà tặng thêm: 7 ngày dùng app Xây Nhân Hiệu miễn phí.</b> <b style="color:#B45309">Lưu ý quan trọng:</b> bạn đăng ký hoặc đăng nhập app bằng <u><b>đúng email này</b></u> (dùng email khác sẽ không được tặng tự động).</p><p><b>Cách vào app và cài về máy dùng như một ứng dụng:</b></p><ol><li><b>Mở link app:</b> <a href="https://hesinhthaihieu.com/webxaynhanhieu/">hesinhthaihieu.com/webxaynhanhieu</a></li><li><b>Nếu bạn mở link từ Zalo</b>, app sẽ hiện cảnh báo vì trình duyệt trong Zalo không lưu đăng nhập. Bạn bấm nút <b>⋯</b> (góc dưới màn hình) rồi chọn <b>"Mở bằng Safari"</b> (iPhone) hoặc <b>"Mở bằng trình duyệt"</b> (Android). Hoặc bấm nút <b>"Copy link"</b> trong cảnh báo rồi dán vào Safari/Chrome.</li><li><b>Chọn "Đăng ký"</b>, điền đúng email này và đặt mật khẩu (ít nhất 6 ký tự). Nếu đã có tài khoản thì chọn "Đăng nhập".</li><li><b>Cài về máy:</b><ul><li><b>iPhone (Safari):</b> bấm nút <b>Chia sẻ</b> (hình ô vuông có mũi tên) &rarr; chọn <b>"Thêm vào Màn hình chính"</b> &rarr; bật <b>"Mở dưới dạng ứng dụng web"</b> &rarr; bấm <b>"Thêm"</b>.</li><li><b>Android (Chrome):</b> bấm nút <b>⋮</b> &rarr; chọn <b>"Thêm vào Màn hình chính"</b> (hoặc "Cài đặt ứng dụng") &rarr; bấm <b>"Thêm"</b>.</li><li><b>Máy tính (Chrome):</b> bấm biểu tượng cài đặt ở cuối thanh địa chỉ, hoặc menu <b>⋮</b> &rarr; <b>"Cài đặt Xây Nhân Hiệu"</b>.</li></ul></li></ol><p>Cài xong, biểu tượng <b>Xây Nhân Hiệu</b> hiện ngoài màn hình chính, bấm vào là mở như một app bình thường.</p><p><b>Chuẩn bị cho buổi:</b> mở sẵn trang Facebook hoặc kênh bạn đang làm để mình chỉ thẳng vào đó.</p><p><b>Trong lúc chờ buổi, bạn có thể xem thêm:</b></p><ul><li>Tìm hiểu thêm về app Xây Nhân Hiệu (sẽ được hướng dẫn dùng trong buổi): <a href="https://hesinhthaihieu.com/webxaynhanhieu/lp/">hesinhthaihieu.com/webxaynhanhieu/lp/</a></li><li>Khoá Làm Chủ Edit Video Bằng AI: <a href="https://hesinhthaihieu.com/edit-video-ai/lp/">hesinhthaihieu.com/edit-video-ai/lp/</a></li></ul>${signatureHtml()}`;
}

module.exports = { BUOI, reminderPlan, zoomBlock, docsBlock, reminderEmail, welcomeEmailHtml };
