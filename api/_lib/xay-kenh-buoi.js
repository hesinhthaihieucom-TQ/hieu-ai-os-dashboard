// Cấu hình + mẫu email của PHỄU "buổi chia sẻ xây kênh Facebook qua Zoom" (trang xay-kenh/).
// Mỗi lần mở buổi mới CHỈ sửa object BUOI bên dưới (ngày giờ, link Zoom, mốc tính người đăng ký) — cả email chào mừng
// (api/sepay-webhook.js) lẫn email nhắc lịch (api/cron/xay-kenh-nhac-buoi.js) đều đọc từ đây. Riêng ladipage
// xay-kenh/index.html vẫn còn chữ ngày viết tay ở nhiều chỗ, đổi ngày thì phải thay cả bên đó.
const BUOI = {
  brand: 'Hiểu Để Xây Kênh - Hệ Sinh Thái HIỂU',
  title: 'Xây kênh Facebook từ con số 0: tất tần tật trong 1 buổi tối',
  dateLabel: '7/12',
  timeLabel: '19h30 tối',
  startIso: '2026-12-07T19:30:00+07:00',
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
    html: `<p>Chào ${escHtml(name)},</p><p>${step.lead}</p>${zoomBlock()}<p>Cần hỗ trợ gì thì nhắn Zalo cho mình: <a href="https://zalo.me/0866849193">0866 849 193</a>. Vào nhóm Zalo của buổi để nhận thông báo kịp thời: <a href="${BUOI.zaloGroup}">tham gia nhóm</a>.</p><p>Hẹn gặp bạn,</p>`,
  };
}


// Email chào mừng gửi ngay sau khi webhook SePay xác nhận đã trả phí (api/sepay-webhook.js).
function welcomeEmailHtml(name, escHtml) {
  return `<p>Chào ${escHtml(name)},</p><p>Cảm ơn bạn đã đăng ký buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> của ${BUOI.brand}, diễn ra lúc <b>${BUOI.timeLabel} ${BUOI.dateLabel}</b>.</p>${zoomBlock()}<p><b>👉 Việc cần làm ngay: vào nhóm Zalo</b> để nhận thông báo và thông tin buổi:<br><a href="${BUOI.zaloGroup}" style="display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:bold">Vào nhóm Zalo buổi ${BUOI.dateLabel}</a></p>${docsBlock()}<p><b>🎁 Quà tặng thêm: 7 ngày dùng app Xây Nhân Hiệu miễn phí.</b> <b style="color:#B45309">Lưu ý quan trọng:</b> bạn đăng ký hoặc đăng nhập app bằng <u><b>đúng email này</b></u> (dùng email khác sẽ không được tặng tự động).</p><p><b>Cách vào app và cài về máy dùng như một ứng dụng:</b></p><ol><li><b>Mở link app:</b> <a href="https://hesinhthaihieu.com/webxaynhanhieu/">hesinhthaihieu.com/webxaynhanhieu</a></li><li><b>Nếu bạn mở link từ Zalo</b>, app sẽ hiện cảnh báo vì trình duyệt trong Zalo không lưu đăng nhập. Bạn bấm nút <b>⋯</b> (góc dưới màn hình) rồi chọn <b>"Mở bằng Safari"</b> (iPhone) hoặc <b>"Mở bằng trình duyệt"</b> (Android). Hoặc bấm nút <b>"Copy link"</b> trong cảnh báo rồi dán vào Safari/Chrome.</li><li><b>Chọn "Đăng ký"</b>, điền đúng email này và đặt mật khẩu (ít nhất 6 ký tự). Nếu đã có tài khoản thì chọn "Đăng nhập".</li><li><b>Cài về máy:</b><ul><li><b>iPhone (Safari):</b> bấm nút <b>Chia sẻ</b> (hình ô vuông có mũi tên) &rarr; chọn <b>"Thêm vào Màn hình chính"</b> &rarr; bật <b>"Mở dưới dạng ứng dụng web"</b> &rarr; bấm <b>"Thêm"</b>.</li><li><b>Android (Chrome):</b> bấm nút <b>⋮</b> &rarr; chọn <b>"Thêm vào Màn hình chính"</b> (hoặc "Cài đặt ứng dụng") &rarr; bấm <b>"Thêm"</b>.</li><li><b>Máy tính (Chrome):</b> bấm biểu tượng cài đặt ở cuối thanh địa chỉ, hoặc menu <b>⋮</b> &rarr; <b>"Cài đặt Xây Nhân Hiệu"</b>.</li></ul></li></ol><p>Cài xong, biểu tượng <b>Xây Nhân Hiệu</b> hiện ngoài màn hình chính, bấm vào là mở như một app bình thường.</p><p><b>Chuẩn bị cho buổi:</b> mở sẵn trang Facebook hoặc kênh bạn đang làm để mình chỉ thẳng vào đó.</p><p><b>Trong lúc chờ buổi, bạn có thể xem thêm:</b></p><ul><li>Tìm hiểu thêm về app Xây Nhân Hiệu (sẽ được hướng dẫn dùng trong buổi): <a href="https://hesinhthaihieu.com/webxaynhanhieu/lp/">hesinhthaihieu.com/webxaynhanhieu/lp/</a></li><li>Khoá Làm Chủ Edit Video Bằng AI: <a href="https://hesinhthaihieu.com/edit-video-ai/lp/">hesinhthaihieu.com/edit-video-ai/lp/</a></li></ul><div style="margin:18px 0;padding:14px 16px;border:2px solid #EA580C;border-radius:12px;background:#FFF7ED"><b style="font-size:16px;color:#C2410C">🤖 Xây Kênh Tự Động: AI viết bài, đăng và trả lời bình luận giúp bạn</b><br>Hệ thống chạy trên máy tính của bạn: tự chọn ngách, tìm kênh và bài viral để học công thức, viết sẵn bài mỗi sáng, gắn link affiliate, đăng Facebook, TikTok, YouTube và gợi ý trả lời bình luận. Bạn chỉ việc duyệt.<br><b>Giá gốc 5.900.000đ, ưu đãi 1.990.000đ</b> (ưu đãi giữ 24 giờ từ lúc bạn mở trang chương trình).<br><a href="https://hesinhthaihieu.com/xay-kenh/he-thong-tu-dong/" style="${BTN}">Xem chương trình Xây Kênh Tự Động</a><br><span style="font-size:13px;color:#6B7280">Cần máy tính Mac hoặc Windows và Claude gói Pro (đăng ký riêng với Claude, không nằm trong giá).</span></div><p>Hẹn gặp bạn,</p>`;
}


// Email cho người ĐĂNG KÝ MIỄN PHÍ (chưa chuyển 79K): có link Zoom + nhóm Zalo, KHÔNG có 3 tài liệu và 7 ngày app (quà chỉ dành cho người chuyển 79K).
// Nút "nhận quà" dẫn về trang xay-kenh/?qua=<ref> để trang tự dựng lại mã QR đúng mã người này (webhook nhận ra theo ref).
function freeWelcomeEmailHtml(name, ref, escHtml) {
  return `<p>Chào ${escHtml(name)},</p><p>Bạn đã giữ chỗ thành công buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> của ${BUOI.brand}, diễn ra lúc <b>${BUOI.timeLabel} ${BUOI.dateLabel}</b>. Bạn tham gia <b>miễn phí</b>.</p>${zoomBlock()}<p><b>👉 Vào nhóm Zalo</b> để nhận thông báo và thông tin buổi:<br><a href="${BUOI.zaloGroup}" style="display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:bold">Vào nhóm Zalo buổi ${BUOI.dateLabel}</a></p><p>Mình sẽ nhắn nhắc bạn trước giờ học qua email.</p><div style="margin:18px 0;padding:14px 16px;border:2px solid #EA580C;border-radius:12px;background:#FFF7ED"><b style="font-size:16px;color:#C2410C">🎁 Muốn nhận thêm quà tặng? (không bắt buộc)</b><br>Chuyển <b>79.000đ</b> để nhận: Bộ công cụ 7 bước, Checklist 3 tháng, Bộ 100 câu hỏi đáp xây kênh và 7 ngày dùng app Xây Nhân Hiệu.<br><a href="https://hesinhthaihieu.com/xay-kenh/?qua=${ref}#dang-ky" style="${BTN}">Nhận quà tặng 79K</a></div><p><b>Chuẩn bị cho buổi:</b> mở sẵn trang Facebook hoặc kênh bạn đang làm để mình chỉ thẳng vào đó.</p><p>Hẹn gặp bạn,</p>`;
}

// ===== Email cho người ĐÃ ĐĂNG KÝ nhưng CHƯA chuyển 79K (Quỳnh 06/12: để kích chốt) =====
// Chỉ nói đúng sự thật: chưa chuyển thì chưa có link Zoom, tài liệu, app. Link ?ma=<ref> mở lại đúng mã QR của người đó.
const payUrl = (ref) => `https://hesinhthaihieu.com/xay-kenh/?ma=${encodeURIComponent(ref)}#dang-ky`;
function payBlock(ref) {
  return `<div style="margin:16px 0;padding:14px 16px;border:2px solid #EA580C;border-radius:12px;background:#FFF7ED"><b style="color:#C2410C">Còn 1 bước để giữ chỗ: chuyển 79.000đ</b><br>Nội dung chuyển khoản (copy đúng, không sửa): <b>SEVQR BUOI29 ${ref}</b><br>VietinBank · 199339288888 · LE TU QUYNH<br><a href="${payUrl(ref)}" style="${BTN}">Mở mã QR 79K của bạn</a></div>`;
}
function perksBlock() {
  return `<p><b>Chuyển xong, hệ thống tự gửi email cho bạn:</b></p><ul><li>🔗 Link vào Zoom ${BUOI.timeLabel} ${BUOI.dateLabel} và nhóm Zalo của buổi</li><li>📚 3 tài liệu: Bộ công cụ 7 bước, Checklist 3 tháng, Bộ 100 câu hỏi đáp xây kênh</li><li>🎁 7 ngày dùng app Xây Nhân Hiệu miễn phí</li><li>⏰ 3 email nhắc giờ để bạn không lỡ buổi</li></ul>`;
}
function unpaidWelcomeEmailHtml(name, ref, escHtml) {
  return `<p>Chào ${escHtml(name)},</p><p>Mình đã nhận đăng ký của bạn cho buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> (${BUOI.timeLabel} ${BUOI.dateLabel}) của ${BUOI.brand}.</p><p>79K là phí cam kết để mình giữ chỗ cho những bạn thật sự muốn thay đổi kênh của mình. Bạn chuyển khoản là xong.</p>${payBlock(ref)}${perksBlock()}<p>Chuyển rồi mà chưa thấy email, nhắn Zalo <a href="https://zalo.me/0866849193">0866 849 193</a> kèm ảnh biên lai, mình xác nhận tay cho bạn.</p><p>Hẹn gặp bạn,</p>`;
}
// Mốc nhắc người chưa chuyển khoản: tối trước buổi, sáng hôm buổi, 3 tiếng trước. Mỗi mốc 1 lần/người (cột nhac_da_gui).
function unpaidPlan() {
  const start = new Date(BUOI.startIso).getTime();
  const day = BUOI.startIso.slice(0, 10);
  const prev = new Date(new Date(`${day}T00:00:00+07:00`).getTime() - 4 * 3600000).toISOString().slice(0, 10); // 20h tối hôm trước
  return [
    { key: 'ck_toi', at: new Date(`${prev}T20:00:00+07:00`).getTime(), subject: `Mai là buổi Zoom ${BUOI.title}: bạn chưa giữ chỗ`, lead: `Ngày mai (${BUOI.dateLabel}) là buổi chia sẻ qua Zoom mà bạn đã đăng ký, nhưng mình chưa nhận được 79K giữ chỗ nên chưa gửi link Zoom cho bạn.` },
    { key: 'ck_sang', at: new Date(`${day}T08:00:00+07:00`).getTime(), subject: `Tối nay ${BUOI.timeLabel}: chuyển 79K để nhận link Zoom`, lead: `Tối nay <b>${BUOI.timeLabel}</b> là buổi chia sẻ qua Zoom bạn đã đăng ký. Bạn chuyển 79K trước buổi là hệ thống tự gửi link Zoom, nhóm Zalo và bộ tài liệu cho bạn.` },
    { key: 'ck_t3h', at: start - 3 * 3600000, subject: `Còn 3 tiếng: bạn vẫn chưa giữ chỗ buổi Zoom tối nay`, lead: `Còn khoảng <b>3 tiếng</b> nữa là tới buổi Zoom (${BUOI.timeLabel} ${BUOI.dateLabel}). Chuyển 79K bây giờ, link Zoom và tài liệu sẽ về email của bạn trong 1 đến 2 phút.` },
  ];
}
function unpaidReminderEmail(step, name, ref, escHtml) {
  return { subject: step.subject, html: `<p>Chào ${escHtml(name)},</p><p>${step.lead}</p>${payBlock(ref)}${perksBlock()}<p>Cần hỗ trợ thì nhắn Zalo <a href="https://zalo.me/0866849193">0866 849 193</a>.</p><p>Hẹn gặp bạn,</p>` };
}

module.exports = { unpaidWelcomeEmailHtml, unpaidPlan, unpaidReminderEmail, BUOI, reminderPlan, zoomBlock, docsBlock, reminderEmail, welcomeEmailHtml, freeWelcomeEmailHtml };
