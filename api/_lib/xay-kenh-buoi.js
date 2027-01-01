// Cấu hình + mẫu email của PHỄU "buổi chia sẻ xây kênh Facebook qua Zoom" (trang xay-kenh/).
// Mỗi lần mở buổi mới CHỈ sửa object BUOI bên dưới (ngày giờ, link Zoom, mốc tính người đăng ký) — cả email chào mừng
// (api/sepay-webhook.js) lẫn email nhắc lịch (api/cron/xay-kenh-nhac-buoi.js) đều đọc từ đây. Riêng ladipage
// xay-kenh/index.html vẫn còn chữ ngày viết tay ở nhiều chỗ, đổi ngày thì phải thay cả bên đó.
const { ganNguon } = require('./send-email');

const BUOI = {
  brand: 'Hiểu Để Xây Kênh - Hệ Sinh Thái HIỂU',
  title: 'Soi kênh, khai kênh đầu năm',
  // Buổi tối 1/1: chỉ hiện giờ trong thư chào. Thư nhắc hàng loạt vẫn tắt (huy) vì chưa được duyệt.
  toiNay: { het: '2027-01-01T21:30:00+07:00', chu: '19h30 tối thứ Sáu 1/1. Link Zoom mình gửi vào nhóm Zalo lúc 19h' },
  dateLabel: 'thứ Tư 30/12',
  timeLabel: '19h30 tối',
  startIso: '2026-12-30T19:30:00+07:00',
  // Buổi 30/12 bị huỷ (Quỳnh chốt 30/12, dời sang đầu năm): tắt thư nhắc và thư sau buổi. Mở buổi mới thì đổi về false.
  huy: true,
  // Thư mời lại người đăng ký cũ (đổi theo từng buổi). xemTruoc là dòng hộp thư hiện ngay sau tiêu đề.
  moiLai: {
    tieuDe: 'Đăng hoài không ai xem? Tìm lại ngách kênh bằng AI tối 30/12',
    xemTruoc: 'Zoom miễn phí 19h30 thứ Tư: chọn đúng ngách, mở đầu bài giữ người xem, làm nhanh bằng AI.',
    noiDung: `<p><b>Đăng đều mà view vẫn lẹt đẹt?</b><br>Muốn kênh mang thêm thu nhập mà chưa biết nên nói về cái gì?</p>
<p>Tối <b>thứ Tư 30/12, 19h30</b>, mình chỉ thẳng trên Zoom:</p>
<ul><li><b>Dùng AI tìm ngách kênh Facebook</b> hợp với chính bạn</li><li><b>Thuật toán Facebook:</b> vì sao bài bị bóp</li><li><b>Câu mở đầu bài</b> giữ người xem ở lại</li><li><b>Các đường kiếm tiền</b> từ kênh Facebook</li><li><b>Làm content nhanh bằng AI</b>, đỡ ngồi nghĩ cả buổi</li></ul>
<p>Miễn phí, khoảng 2 tiếng. Bạn từng đăng ký chương trình của mình nên <b>chỗ đã giữ sẵn</b>, không cần đăng ký lại.</p>`,
  },
  // Thư sáng hôm sau buổi, gửi người đăng ký đúng buổi này (xem api/_lib/xay-kenh-thu.js). banGhi: dán link bản ghi, để trống thì thư không nhắc.
  sauBuoi: {
    banGhi: '',
    tieuDe: 'BỎ NGAY kiểu đăng kênh 3 hôm rồi nghỉ (đến hết 2/1)',
    xemTruoc: 'Một việc làm ngay hôm nay: viết câu định vị cho kênh Facebook của bạn.',
  },
  // Chỉ người đăng ký SAU mốc này mới được nhắc/gửi link (người đã trả phí cho buổi cũ không bị nhắc nhầm buổi mới).
  registeredFromIso: '2026-12-25T22:00:00+07:00',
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
  if (BUOI.huy) return [];
  const start = new Date(BUOI.startIso).getTime();
  const day = BUOI.startIso.slice(0, 10);
  return [
    { key: `sang-${day}`, at: new Date(`${day}T08:00:00+07:00`).getTime(), subject: `Tối nay: Zoom ${BUOI.title}`, lead: `Hôm nay là buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> của ${BUOI.brand} mà bạn đã đăng ký. Tối nay <b>${BUOI.timeLabel} (${BUOI.dateLabel})</b> mình gặp nhau trên Zoom.` },
    { key: `t60-${day}`, at: start - 60 * 60000, subject: `1 tiếng nữa: Zoom ${BUOI.title}`, lead: `Còn khoảng <b>1 tiếng</b> nữa là tới buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> (${BUOI.timeLabel} ${BUOI.dateLabel}). Bạn chuẩn bị sẵn trang Facebook hoặc kênh đang làm để mình chỉ thẳng nhé.` },
    { key: `t15-${day}`, at: start - 15 * 60000, subject: `Còn 15 phút: vào Zoom ${BUOI.title}`, lead: `Còn <b>15 phút</b> nữa là bắt đầu buổi chia sẻ <b>“${BUOI.title}”</b>. Bạn bấm nút bên dưới để vào phòng Zoom ngay.` },
  ];
}


const BTN = 'display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold';

// Buổi bị huỷ thì thư chào không ghi ngày cũ, không kèm link phòng.
// Mở buổi mới: GIỮ registeredFromIso 25/12 để người đã đăng ký buổi huỷ vẫn được nhắc.
const toiNay = () => BUOI.toiNay && Date.now() < Date.parse(BUOI.toiNay.het);
function lichChu() {
  if (toiNay()) return `, diễn ra lúc <b>${BUOI.toiNay.chu}</b>`;
  return BUOI.huy ? '. Lịch buổi tiếp theo mình sẽ báo qua email và nhóm Zalo' : `, diễn ra lúc <b>${BUOI.timeLabel} ${BUOI.dateLabel}</b>`;
}
function tieuDeChao() {
  return `Bạn đã đăng ký Zoom “${BUOI.title}” (${toiNay() ? '19h30 tối 1/1' : BUOI.huy ? 'lịch mới báo sau' : `${BUOI.timeLabel} ${BUOI.dateLabel}`})`;
}

function zoomBlock() {
  if (BUOI.huy) return '';
  return `<p style="margin:14px 0"><b>👉 Link vào Zoom (${BUOI.timeLabel} ${BUOI.dateLabel}):</b><br><a href="${BUOI.zoomUrl}" style="${BTN}">Vào phòng Zoom</a><br><span style="font-size:13px;color:#6B7280">Nếu nút không bấm được, copy link này dán vào trình duyệt: ${BUOI.zoomUrl}</span></p>`;
}

function docsBlock() {
  return ganNguon(`<p><b>📚 Bộ tài liệu tặng kèm (xem được ngay):</b></p><ul>${BUOI.docs.map(d => `<li><a href="${d.url}">${d.name}</a></li>`).join('')}</ul>`);
}

// Thư xin lỗi dời buổi 24/12 sang 25/12 (phòng Zoom lỗi). Cron gửi 1 lần/người cho ai đăng ký TRƯỚC mốc `before`.
const RESCHEDULE = { key: 'doi-2026-12-25', before: '2026-12-24T19:50:00+07:00' };
function rescheduleEmail(name, escHtml) {
  return {
    subject: `Xin lỗi bạn: Zoom dời sang ${BUOI.timeLabel} ${BUOI.dateLabel}`,
    html: `<p>Chào ${escHtml(name)},</p><p>Mình xin lỗi bạn. Tối 24/12 phòng Zoom bị lỗi kỹ thuật, mình đã cố xử lý và liên hệ bên Zoom nhưng chưa được, nên buổi học không diễn ra được.</p><p>Mình biết buổi này đã dời mấy lần rồi. Bạn đã sắp xếp thời gian, gác cả tối Noel để vào mà lại phải quay ra. Mình thật sự áy náy và xin nhận lỗi, đáng ra mình phải có phương án dự phòng.</p><p><b>⏰ Hẹn lại bạn: ${BUOI.timeLabel} ${BUOI.dateLabel}.</b><br>Mình sẽ kiểm tra phòng từ sớm, chuẩn bị sẵn phòng dự phòng và gửi link cho bạn qua email trước giờ học.</p><p>Nếu tối đó bạn bận, hãy nhắn Zalo <a href="https://zalo.me/0866849193">0866 849 193</a>, mình gửi bản ghi cho bạn, không để bạn bị thiệt.</p><p>Cảm ơn bạn đã kiên nhẫn với mình ❤️</p>`,
  };
}

function reminderEmail(step, name, escHtml) {
  return {
    subject: step.subject,
    html: `<p>Chào ${escHtml(name)},</p><p>${step.lead}</p>${zoomBlock()}<p>Cần hỗ trợ gì thì nhắn Zalo cho mình: <a href="https://zalo.me/0866849193">0866 849 193</a>. Vào nhóm Zalo của buổi để nhận thông báo kịp thời: <a href="${BUOI.zaloGroup}">tham gia nhóm</a>.</p><p>Hẹn gặp bạn,</p>`,
  };
}


// Email chào mừng gửi ngay sau khi webhook SePay xác nhận đã trả phí (api/sepay-webhook.js).
function welcomeEmailHtml(name, escHtml) {
  return ganNguon(`<p>Chào ${escHtml(name)},</p><p>Cảm ơn bạn đã đăng ký buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> của ${BUOI.brand}${lichChu()}.</p>${zoomBlock()}<p><b>👉 Việc cần làm ngay: vào nhóm Zalo</b> để nhận thông báo và thông tin buổi:<br><a href="${BUOI.zaloGroup}" style="display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:bold">Vào nhóm Zalo${BUOI.huy ? '' : ` buổi ${BUOI.dateLabel}`}</a></p>${docsBlock()}<p><b>🎁 Quà tặng thêm: 7 ngày dùng app Xây Nhân Hiệu miễn phí.</b> <b style="color:#B45309">Lưu ý quan trọng:</b> bạn đăng ký hoặc đăng nhập app bằng <u><b>đúng email này</b></u> (dùng email khác sẽ không được tặng tự động).</p><p><b>Cách vào app và cài về máy dùng như một ứng dụng:</b></p><ol><li><b>Mở link app:</b> <a href="https://hesinhthaihieu.com/webxaynhanhieu/">hesinhthaihieu.com/webxaynhanhieu</a></li><li><b>Nếu bạn mở link từ Zalo</b>, app sẽ hiện cảnh báo vì trình duyệt trong Zalo không lưu đăng nhập. Bạn bấm nút <b>⋯</b> (góc dưới màn hình) rồi chọn <b>"Mở bằng Safari"</b> (iPhone) hoặc <b>"Mở bằng trình duyệt"</b> (Android). Hoặc bấm nút <b>"Copy link"</b> trong cảnh báo rồi dán vào Safari/Chrome.</li><li><b>Chọn "Đăng ký"</b>, điền đúng email này và đặt mật khẩu (ít nhất 6 ký tự). Nếu đã có tài khoản thì chọn "Đăng nhập".</li><li><b>Cài về máy:</b><ul><li><b>iPhone (Safari):</b> bấm nút <b>Chia sẻ</b> (hình ô vuông có mũi tên) &rarr; chọn <b>"Thêm vào Màn hình chính"</b> &rarr; bật <b>"Mở dưới dạng ứng dụng web"</b> &rarr; bấm <b>"Thêm"</b>.</li><li><b>Android (Chrome):</b> bấm nút <b>⋮</b> &rarr; chọn <b>"Thêm vào Màn hình chính"</b> (hoặc "Cài đặt ứng dụng") &rarr; bấm <b>"Thêm"</b>.</li><li><b>Máy tính (Chrome):</b> bấm biểu tượng cài đặt ở cuối thanh địa chỉ, hoặc menu <b>⋮</b> &rarr; <b>"Cài đặt Xây Nhân Hiệu"</b>.</li></ul></li></ol><p>Cài xong, biểu tượng <b>Xây Nhân Hiệu</b> hiện ngoài màn hình chính, bấm vào là mở như một app bình thường.</p><p><b>Chuẩn bị cho buổi:</b> mở sẵn trang Facebook hoặc kênh bạn đang làm để mình chỉ thẳng vào đó.</p><p><b>Trong lúc chờ buổi, bạn có thể xem thêm:</b></p><ul><li>Tìm hiểu thêm về app Xây Nhân Hiệu (sẽ được hướng dẫn dùng trong buổi): <a href="https://hesinhthaihieu.com/webxaynhanhieu/lp/">hesinhthaihieu.com/webxaynhanhieu/lp/</a></li><li>Khoá Làm Chủ Edit Video Bằng AI: <a href="https://hesinhthaihieu.com/edit-video-ai/lp/">hesinhthaihieu.com/edit-video-ai/lp/</a></li></ul><div style="margin:18px 0;padding:14px 16px;border:2px solid #EA580C;border-radius:12px;background:#FFF7ED"><b style="font-size:16px;color:#C2410C">🤖 Xây Kênh Tự Động: AI viết bài, đăng và trả lời bình luận giúp bạn</b><br>Hệ thống chạy trên máy tính của bạn: tự chọn ngách, tìm kênh và bài viral để học công thức, viết sẵn bài mỗi sáng, gắn link affiliate, đăng Facebook, TikTok, YouTube và gợi ý trả lời bình luận. Bạn chỉ việc duyệt.<br><b>Giá gốc 5.900.000đ, ưu đãi 1.990.000đ</b> (ưu đãi giữ 24 giờ từ lúc bạn mở trang chương trình).<br><a href="https://hesinhthaihieu.com/xay-kenh/he-thong-tu-dong/" style="${BTN}">Xem chương trình Xây Kênh Tự Động</a><br><span style="font-size:13px;color:#6B7280">Cần máy tính Mac hoặc Windows và Claude gói Pro (đăng ký riêng với Claude, không nằm trong giá).</span></div><p>Hẹn gặp bạn,</p>`);
}


// Email cho người ĐĂNG KÝ MIỄN PHÍ (chưa chuyển 79K): có link Zoom + nhóm Zalo, KHÔNG có 3 tài liệu và 7 ngày app (quà chỉ dành cho người chuyển 79K).
// Nút "nhận quà" dẫn về trang xay-kenh/?qua=<ref> để trang tự dựng lại mã QR đúng mã người này (webhook nhận ra theo ref).
function freeWelcomeEmailHtml(name, ref, escHtml) {
  return ganNguon(`<p>Chào ${escHtml(name)},</p><p>Bạn đã giữ chỗ thành công buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> của ${BUOI.brand}${lichChu()}. Bạn tham gia <b>miễn phí</b>.</p>${zoomBlock()}<p><b>👉 Vào nhóm Zalo</b> để nhận thông báo và thông tin buổi:<br><a href="${BUOI.zaloGroup}" style="display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:bold">Vào nhóm Zalo${BUOI.huy ? '' : ` buổi ${BUOI.dateLabel}`}</a></p><p>Mình sẽ nhắn nhắc bạn trước giờ học qua email.</p><div style="margin:18px 0;padding:14px 16px;border:2px solid #EA580C;border-radius:12px;background:#FFF7ED"><b style="font-size:16px;color:#C2410C">🎁 Muốn nhận thêm quà tặng? (không bắt buộc)</b><br>Chuyển <b>79.000đ</b> để nhận: Bộ công cụ 7 bước, Checklist 3 tháng, Bộ 100 câu hỏi đáp xây kênh và 7 ngày dùng app Xây Nhân Hiệu.<br><a href="https://hesinhthaihieu.com/xay-kenh/?qua=${ref}#dang-ky" style="${BTN}">Nhận quà tặng 79K</a></div><p><b>Chuẩn bị cho buổi:</b> mở sẵn trang Facebook hoặc kênh bạn đang làm để mình chỉ thẳng vào đó.</p><p>Hẹn gặp bạn,</p>`);
}

// ===== Người đăng ký CHƯA chuyển 79K (Quỳnh 06/12): VẪN được vào Zoom, email chỉ kích sale gói quà tặng kèm =====
// Link ?ma=<ref> mở lại đúng mã QR 79K của người đó trên trang đăng ký.
const payUrl = (ref) => `https://hesinhthaihieu.com/xay-kenh/?ma=${encodeURIComponent(ref)}#dang-ky`;
function giftUpsellBlock(ref) {
  return ganNguon(`<div style="margin:18px 0;padding:14px 16px;border:2px solid #EA580C;border-radius:12px;background:#FFF7ED"><b style="font-size:16px;color:#C2410C">🎁 Muốn nhận thêm quà tặng kèm? Chỉ 79.000đ</b><ul style="margin:8px 0 8px;padding-left:20px"><li>📚 3 tài liệu: Bộ công cụ 7 bước, Checklist 3 tháng, Bộ 100 câu hỏi đáp xây kênh</li><li>📲 7 ngày dùng app Xây Nhân Hiệu miễn phí (viết bài, sửa kênh, lên lịch bằng AI)</li></ul>Chuyển khoản xong, hệ thống tự gửi email tài liệu và mở app cho bạn trong 1 đến 2 phút. Nội dung chuyển khoản (copy đúng, không sửa): <b>SEVQR BUOI29 ${ref}</b><br><a href="${payUrl(ref)}" style="${BTN}">Mở mã QR 79K của bạn</a></div>`);
}
function unpaidWelcomeEmailHtml(name, ref, escHtml) {
  return ganNguon(`<p>Chào ${escHtml(name)},</p><p>Bạn đã giữ chỗ thành công buổi chia sẻ qua Zoom <b>“${BUOI.title}”</b> của ${BUOI.brand}${lichChu()}.</p>${zoomBlock()}<p><b>👉 Vào nhóm Zalo</b> để nhận thông báo và thông tin buổi:<br><a href="${BUOI.zaloGroup}" style="${BTN}">Vào nhóm Zalo${BUOI.huy ? '' : ` buổi ${BUOI.dateLabel}`}</a></p>${giftUpsellBlock(ref)}<p><b>Chuẩn bị cho buổi:</b> mở sẵn trang Facebook hoặc kênh bạn đang làm để mình chỉ thẳng vào đó.</p><p>Hẹn gặp bạn,</p>`);
}

module.exports = { tieuDeChao, RESCHEDULE, rescheduleEmail, unpaidWelcomeEmailHtml, giftUpsellBlock, BUOI, reminderPlan, zoomBlock, docsBlock, reminderEmail, welcomeEmailHtml, freeWelcomeEmailHtml };
