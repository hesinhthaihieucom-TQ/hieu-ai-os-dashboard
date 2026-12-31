// Email chào mừng khoá "Làm Chủ Edit Video Bằng AI": link học + việc cần làm ngay (Module 1: cài Claude trên máy tính + mua gói Pro,
// tải TeamViewer) + giới thiệu các chương trình khác của Hệ Sinh Thái HIỂU. Chữ ký tự gắn bởi sendEmail().
// Gửi từ 2 nơi (cùng hàm, chống trùng bằng cột email_sent_at): api/edit-ai-lp-status.js (ngay khi trang phát hiện đã thanh toán)
// và api/cron/edit-ai-gui-email.js (lưới an toàn mỗi 15 phút, phòng khách đóng trang ngay sau khi chuyển khoản).
const { supabaseAdmin } = require('./supabase-admin');
const { sendEmail, escHtml, ganNguon } = require('./send-email');

const BRAND = 'Làm Chủ Edit Video Bằng AI - Hệ Sinh Thái HIỂU';
const HOC_URL = 'https://hesinhthaihieu.com/edit-video-ai/hoc/';
const GROUP_URL = 'https://zalo.me/g/c9y7thxlocz9b9axgw1k';
const AMOUNTS = [792000, 991000, 990000, 1290000, 1189000, 1489000]; // 792k/991k = giảm 20% đợt 31/12–1/1 // +199k = có thêm "hướng dẫn 1:1 + cài dùm" (2026-12-03)
const BTN = 'display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold';

function buildHtml(name, phone) {
  return `<p>Chào ${escHtml(name)},</p>
<p>Cảm ơn bạn đã đăng ký <b>công cụ AI “Edit Video Bằng AI”</b> của Hệ Sinh Thái HIỂU. Dưới đây là link học và việc cần làm ngay hôm nay.</p>
<p><b>👉 Link học:</b><br><a href="${HOC_URL}" style="${BTN}">Vào học ngay</a><br><span style="font-size:13px;color:#6B7280">Vào trang, nhập đúng số điện thoại bạn đã dùng khi đăng ký (<b>${escHtml(phone)}</b>) để mở bài học.</span></p>
<p><b>👥 Nhóm Zalo hỗ trợ</b> (nhận thông báo, cập nhật template mới và hỏi bài):<br><a href="${GROUP_URL}">${GROUP_URL}</a></p>
<p><b>✅ Việc cần làm ngay (Module 1, khoảng 30 phút, chỉ làm một lần):</b></p>
<ol>
<li><b>Cài Claude trên MÁY TÍNH</b> (laptop hoặc PC, Windows hoặc Mac, không phải điện thoại và không phải bản web): vào <a href="https://claude.com/download">claude.com/download</a>, tải và cài như phần mềm bình thường, rồi đăng nhập.</li>
<li><b>Mua gói Claude Pro</b> (khoảng 20 USD mỗi tháng, xem giá hiện tại ngay trong trang đăng ký của Claude). Gói miễn phí không dùng được Claude Code. Đây là khoản riêng bạn đăng ký trực tiếp với Claude, không nằm trong giá công cụ. Sau khi mua, mở lại ứng dụng và bấm thẻ <b>“Code”</b> ở thanh bên: thấy thẻ này là dùng được.</li>
<li><b>Tải TeamViewer</b> trên cùng máy tính đó (tại <a href="https://www.teamviewer.com/vi/download/">teamviewer.com/vi/download</a>) để người hỗ trợ vào máy giúp bạn khi bị kẹt. Bước này tuỳ chọn; buổi hỗ trợ 1:1 từ tháng 12/2026 là 499.000đ.</li>
</ol>
<p>Làm đúng thứ tự các bài trong trang học là xong, phần khó Claude làm giúp bạn. Kẹt chỗ nào nhắn Zalo <a href="https://zalo.me/0866849193">0866849193</a> hoặc hỏi trong nhóm Zalo.</p>
<p><b>🌱 Các chương trình khác của Hệ Sinh Thái HIỂU:</b></p>
<ul>
<li><b>App Xây Nhân Hiệu:</b> định vị, viết content đúng giọng bạn, AI xếp lịch đăng cả tuần: <a href="https://hesinhthaihieu.com/webxaynhanhieu/lp/">hesinhthaihieu.com/webxaynhanhieu/lp</a></li>
<li><b>Huấn luyện 1:1 Xây Nhân Hiệu:</b> Tú Quỳnh xem thẳng kênh của bạn và đồng hành theo lộ trình riêng: <a href="https://hesinhthaihieu.com/xay-nhan-hieu-1-1/lp/">hesinhthaihieu.com/xay-nhan-hieu-1-1/lp</a></li>
<li><b>Buổi Zoom “Xây kênh Facebook từ con số 0”:</b> tất tần tật về xây kênh, kèm bộ tài liệu tặng: <a href="https://hesinhthaihieu.com/xay-kenh/">hesinhthaihieu.com/xay-kenh</a></li>
</ul>
<p>Hẹn gặp bạn trong nhóm,</p>`;
}

async function isPaid(phone) {
  const pattern = encodeURIComponent('*EDITAI*' + phone + '*');
  const resp = await supabaseAdmin(`sepay_transactions?content=ilike.${pattern}&transfer_amount=in.(${AMOUNTS.join(',')})&select=id&limit=1`);
  const rows = resp.ok ? await resp.json() : [];
  return rows.length > 0;
}

// Gửi email nếu người này đã đăng ký, đã trả tiền và CHƯA được gửi. Trả true nếu vừa gửi.
async function sendEditAiWelcomeIfDue(phone, knownPaid) {
  const q = await supabaseAdmin(`edit_ai_dang_ky?phone=eq.${encodeURIComponent(phone)}&email_sent_at=is.null&select=id,name,phone,email&limit=1`);
  const rows = q.ok ? await q.json() : [];
  const r = rows[0];
  if (!r) return false;
  if (!knownPaid && !(await isPaid(phone))) return false;
  const out = await sendEmail({ to: r.email, fromName: BRAND, subject: 'Link học công cụ “Edit Video Bằng AI” và việc cần làm ngay', html: ganNguon(buildHtml(r.name, r.phone)) });
  if (!(out && out.ok)) return false;
  await supabaseAdmin(`edit_ai_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ email_sent_at: new Date().toISOString() }) });
  return true;
}

module.exports = { sendEditAiWelcomeIfDue, isPaid, buildHtml };
