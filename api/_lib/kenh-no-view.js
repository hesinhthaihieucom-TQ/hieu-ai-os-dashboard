// Kênh Nổ View: tự xác nhận chuyển khoản 399K và bộ email cho khách (Quỳnh chốt 26/12: chương trình nào cũng có email tự động).
// Khoá mới thì đổi khối KHOA bên dưới. Dấu đã gửi nằm ở cột nhac_da_gui: nv_paid, nv_chao, nv_r1, nv_r2, nv_pre.
const { ganNguon } = require('./send-email');

const KHOA = {
  amount: 399000,
  khaiGiang: 'thứ Bảy 2/1', ngayMot: 'thứ Hai 4/1',
  hanIso: '2027-01-02T23:59:59+07:00',
  nhacCuoiIso: '2027-01-02T08:00:00+07:00',
  truocNgayMotIso: '2027-01-03T19:00:00+07:00',
  trang: 'https://hesinhthaihieu.com/xay-kenh/kenh-no-view/',
  zalo: 'https://zalo.me/0866849193',
  // Quỳnh 27/12: nhóm Zalo chung của khoá, gửi cho người đã giữ chỗ (chưa chuyển khoản thì chưa mời vào nhóm).
  nhom: 'https://zalo.me/g/afjjnwusbmtycqougphj',
};
const FROM = 'Tú Quỳnh · HIỂU Để Xây Kênh';
const BTN = 'display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold';
const PER_RUN = 15;

const extractNoViewRef = (content) => { const m = /NOVIEW\s*([A-Z0-9]{6})/i.exec(content || ''); return m ? m[1].toUpperCase() : null; };
const tags = (r) => String(r.nhac_da_gui || '').split(',').filter(Boolean);

function ckBlock(ref) {
  return `<p>Chuyển khoản <b>399.000đ</b> tới VietinBank <b>199339288888</b> (LE TU QUYNH), nội dung <b>SEVQR NOVIEW ${ref}</b>.<br>
<img src="https://img.vietqr.io/image/vietinbank-199339288888-compact2.png?amount=399000&addInfo=${encodeURIComponent('SEVQR NOVIEW ' + ref)}&accountName=LE%20TU%20QUYNH" alt="Mã VietQR 399K" width="240"></p>`;
}
const daChuyen = `<p style="font-size:13px;color:#6B7280">Bạn đã chuyển rồi thì bỏ qua thư này và <a href="${KHOA.zalo}">nhắn Zalo cho mình</a> kèm ảnh biên lai nha.</p>`;

// Lời thư theo kiểu thư mời đã chốt (BUOI.moiLai): tiêu đề trúng nỗi vướng, câu hỏi in đậm, gạch đầu dòng, một nút bấm.
const LOI_ICH = `<ul><li><b>Mỗi ngày một việc nhỏ</b>, khỏi ngồi nghĩ hôm nay đăng gì</li><li><b>Tổ khoảng 10 người</b>, có Tổ trưởng nhắc</li><li><b>Zoom mỗi tuần</b>: ngách kênh, câu mở đầu, thuật toán Facebook, kiếm tiền từ kênh</li><li><b>Ngại quay?</b> Đăng ảnh và chữ vẫn được tính</li></ul>`;
const nut = (href, chu) => `<p><a href="${href}" style="${BTN}">${chu}</a></p>`;
const an = (chu) => `<span style="display:none;max-height:0;overflow:hidden">${chu}</span>`;

function mail(kind, row, ref, escHtml) {
  const m = noiDungThu(kind, row, ref, escHtml);
  return { subject: m.subject, html: ganNguon(m.html) };
}

function noiDungThu(kind, row, ref, escHtml) {
  const chao = `<p>Chào ${escHtml(row.name)},</p>`;
  const dung = '<p style="font-size:13px;color:#6B7280">Không muốn nhận nhắc nữa, bạn trả lời thư này một chữ "dừng" nha.</p>';
  if (kind === 'dk') return { subject: 'CHƯA XONG: chuyển 399K để giữ chỗ Kênh Nổ View', html: `${an('Chuyển 399K là có chỗ: 30 ngày xây kênh Facebook, có tổ và người nhắc.')}${chao}
<p><b>Muốn kênh Facebook có view mà cứ đăng được vài hôm lại nghỉ?</b><br>Bạn mới đăng ký <b>Kênh Nổ View</b>, <b>chưa có chỗ</b>. Chuyển khoản xong, bạn sẽ nhận thư xác nhận. Khai giảng ${KHOA.khaiGiang}.</p>
${LOI_ICH}${ckBlock(ref)}<p>Tiền về là bạn nhận thư xác nhận tự động.</p>${nut(KHOA.trang, 'Xem lại 30 ngày làm gì')}${daChuyen}` };
  if (kind === 'chao') return { subject: 'Xong! Bạn có chỗ trong Kênh Nổ View: 30 ngày xây kênh từ 4/1', html: `${an('Một việc làm ngay: gửi link kênh Facebook để được xếp tổ.')}${chao}
<p><b>Từ ${KHOA.ngayMot}, bạn không phải xây kênh một mình nữa.</b><br>Mình đã nhận 399.000đ, chỗ của bạn đã giữ. Khai giảng ${KHOA.khaiGiang}.</p>
${LOI_ICH}<p><b>Việc 1:</b> vào nhóm Zalo của khoá để nhận thông báo và làm quen cả nhà.</p>${nut(KHOA.nhom, 'Vào nhóm Zalo Kênh Nổ View')}
<p><b>Việc 2:</b> gửi mình link trang Facebook của bạn để mình xếp tổ.</p>${nut(KHOA.zalo, 'Gửi link kênh qua Zalo')}` };
  if (kind === 'r1') return { subject: 'Đăng hoài không ai xem? Chỗ Kênh Nổ View của bạn còn chờ', html: `${an('Chuyển 399K để giữ chỗ, nhận đăng ký đến hết 2/1.')}${chao}
<p><b>Vẫn chưa biết đăng gì để kênh Facebook có người xem?</b><br>Bạn đã đăng ký mà mình chưa thấy chuyển khoản.</p>
${LOI_ICH}<p>Nhận đăng ký đến hết <b>${KHOA.khaiGiang}</b>.</p>${ckBlock(ref)}${nut(KHOA.trang, 'Xem lại 30 ngày làm gì')}${daChuyen}${dung}` };
  if (kind === 'r2') return { subject: 'ĐỪNG PHÍ: hết hôm nay đóng đăng ký Kênh Nổ View', html: `${an('Hôm nay 2/1 là ngày cuối giữ chỗ 30 ngày xây kênh Facebook.')}${chao}
<p><b>Thêm một tháng nữa đăng rồi bỏ?</b><br>Hôm nay là ngày cuối nhận đăng ký khoá này.</p>
${LOI_ICH}${ckBlock(ref)}${nut(KHOA.trang, 'Xem lại 30 ngày làm gì')}${daChuyen}${dung}` };
  return { subject: 'Mai 4/1 đăng bài đầu tiên: bạn chuẩn bị 2 thứ', html: `${an('Link kênh Facebook và một chuyện thật của bạn. Chưa cần quay.')}${chao}
<p><b>Sợ mai ngồi trước màn hình không biết viết gì?</b><br>Tối nay chuẩn bị sẵn 2 thứ là đủ:</p>
<ul><li><b>Link trang Facebook</b> bạn sẽ làm</li><li><b>Một chuyện thật của bạn</b> để viết bài đầu tiên. Ảnh và chữ là được, chưa cần quay</li></ul>${nut(KHOA.nhom, 'Vào nhóm Zalo Kênh Nổ View')}<p style="font-size:13px;color:#6B7280">Cần hỏi riêng thì <a href="${KHOA.zalo}">nhắn Zalo cho mình</a>.</p>` };
}

// Đánh dấu trước rồi mới gửi: lọc theo giá trị nhac_da_gui cũ nên 2 lần chạy chồng nhau không gửi trùng.
async function claim(supabaseAdmin, row, add, extra) {
  const next = [...tags(row), ...add].join(',');
  const u = await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${row.id}&nhac_da_gui=eq.${encodeURIComponent(row.nhac_da_gui || '')}`, {
    method: 'PATCH', prefer: 'return=representation', body: JSON.stringify({ nhac_da_gui: next, ...extra }),
  });
  const ok = u.ok && (await u.json()).length > 0;
  if (ok) row.nhac_da_gui = next;
  return ok;
}

async function send({ sendEmail, escHtml }, kind, row) {
  if (!row.email) return false;
  const m = mail(kind, row, row.ref, escHtml);
  const out = await sendEmail({ to: row.email, subject: m.subject, html: m.html, fromName: FROM }).catch(() => null);
  return !!(out && out.ok);
}

// Tiền về: đánh dấu đã trả và gửi thư chào. Trả về 'matched' | 'unmatched_amount' | 'unmatched_code'.
async function confirmPayment(deps, ref, amount) {
  if (Number(amount) !== KHOA.amount) return 'unmatched_amount';
  const q = await deps.supabaseAdmin(`xay_kenh_buoi_dang_ky?ref=eq.${ref}&select=id,name,email,ref,status,nhac_da_gui`);
  const row = q.ok ? (await q.json())[0] : null;
  if (!row || tags(row).includes('nv_paid')) return 'unmatched_code';
  // Người đăng ký từ trang Zoom giữ nguyên status của buổi Zoom, chỉ thêm dấu nv_paid.
  const extra = row.status === 'no_view_cho_ck' ? { status: 'no_view_da_ck' } : {};
  if (!(await claim(deps.supabaseAdmin, row, ['nv_paid', 'nv_chao'], extra))) return 'unmatched_code';
  await send(deps, 'chao', row);
  const to = process.env.XAY_KENH_NOTIFY_EMAIL || process.env.ZOOM_LEAD_NOTIFY_EMAIL;
  if (to) await deps.sendEmail({ to, signature: false, subject: `Đã nhận 399K Kênh Nổ View: ${row.name}`, html: `<p>${deps.escHtml(row.name)} — ${deps.escHtml(row.email || '')} — mã ${ref}. Nhớ xếp tổ.</p>` }).catch(() => {});
  return 'matched';
}

// Gọi từ cron mỗi 15 phút. Chỉ gửi trong giờ 8h–21h (giờ Việt Nam).
async function sendNoViewReminders(deps, now = Date.now()) {
  const hour = new Date(now + 7 * 3600000).getUTCHours();
  if (hour < 8 || hour >= 21 || now > Date.parse(KHOA.truocNgayMotIso) + 2 * 86400000) return { sent: 0 };
  const q = await deps.supabaseAdmin('xay_kenh_buoi_dang_ky?status=neq.hoan_tien&email=not.is.null&select=id,name,email,ref,status,nhac_da_gui,created_at&order=created_at.desc&limit=1000');
  if (!q.ok) return { sent: 0, error: 'không đọc được danh sách' };
  const rows = await q.json();
  const email = (r) => String(r.email).trim().toLowerCase();
  // Người đã chuyển khoản từ TRƯỚC khi có tự xác nhận: tiền nằm trong sepay_transactions mà dòng đăng ký chưa có nv_paid. Không nhắc họ.
  const tx = await deps.supabaseAdmin('sepay_transactions?content=ilike.*NOVIEW*&select=content&limit=1000');
  if (!tx.ok) return { sent: 0, error: 'không đọc được giao dịch' };
  const daCk = new Set((await tx.json()).map((t) => extractNoViewRef(t.content)));
  const paid = new Set(rows.filter((r) => tags(r).includes('nv_paid') || daCk.has(r.ref)).map(email));
  const seen = new Set();
  let sent = 0;
  for (const r of rows) {
    if (sent >= PER_RUN) break;
    const em = email(r);
    if (seen.has(em)) continue;
    let kind = null;
    if (tags(r).includes('nv_paid')) {
      if (now >= Date.parse(KHOA.truocNgayMotIso) && now < Date.parse(KHOA.truocNgayMotIso) + 2 * 3600000 && !tags(r).includes('nv_pre')) kind = 'pre';
    } else if (r.status === 'no_view_cho_ck' && !paid.has(em) && now <= Date.parse(KHOA.hanIso)) {
      seen.add(em); // chỉ xét lần đăng ký mới nhất của mỗi email
      if (now >= Date.parse(KHOA.nhacCuoiIso)) { if (!tags(r).includes('nv_r2')) kind = 'r2'; }
      else if (now - Date.parse(r.created_at) >= 20 * 3600000 && !tags(r).includes('nv_r1')) kind = 'r1';
    }
    if (!kind) continue;
    seen.add(em);
    if (await claim(deps.supabaseAdmin, r, ['nv_' + kind], {}) && await send(deps, kind, r)) sent++;
  }
  return { sent };
}

module.exports = { KHOA, extractNoViewRef, confirmPayment, sendNoViewReminders, mail };
