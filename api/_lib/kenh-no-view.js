// Kênh Nổ View: tự xác nhận chuyển khoản 399K và bộ email cho khách (Quỳnh chốt 26/12: chương trình nào cũng có email tự động).
// Khoá mới thì đổi khối KHOA bên dưới. Dấu đã gửi nằm ở cột nhac_da_gui: nv_paid, nv_chao, nv_r1, nv_r2, nv_pre.
const KHOA = {
  amount: 399000,
  khaiGiang: 'thứ Bảy 2/1', ngayMot: 'thứ Hai 4/1',
  hanIso: '2027-01-02T23:59:59+07:00',
  nhacCuoiIso: '2027-01-02T08:00:00+07:00',
  truocNgayMotIso: '2027-01-03T19:00:00+07:00',
  trang: 'https://hesinhthaihieu.com/xay-kenh/kenh-no-view/',
  zalo: 'https://zalo.me/0866849193',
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

function mail(kind, row, ref, escHtml) {
  const chao = `<p>Chào ${escHtml(row.name)},</p>`;
  const dung = '<p style="font-size:13px;color:#6B7280">Không muốn nhận nhắc nữa, bạn trả lời thư này một chữ "dừng" nha.</p>';
  if (kind === 'chao') return { subject: 'Đã nhận 399K: bạn có chỗ trong Kênh Nổ View', html: `${chao}
<p>Mình nhận được tiền rồi. Bạn đã có chỗ trong <b>Kênh Nổ View</b>, khai giảng ${KHOA.khaiGiang}, ngày làm việc đầu tiên là ${KHOA.ngayMot}.</p>
<p><b>Một việc cần làm ngay:</b> nhắn Zalo cho mình link trang Facebook của bạn để mình xếp tổ.</p>
<p><a href="${KHOA.zalo}" style="${BTN}">Nhắn Zalo gửi link kênh</a></p>` };
  if (kind === 'r1') return { subject: 'Chỗ Kênh Nổ View của bạn còn chờ chuyển khoản', html: `${chao}
<p>Bạn đã đăng ký Kênh Nổ View mà mình chưa thấy chuyển khoản. 30 ngày, mỗi ngày một việc nhỏ, có tổ và có người nhắc. Nhận đăng ký đến hết ${KHOA.khaiGiang}.</p>
${ckBlock(ref)}<p><a href="${KHOA.trang}">Xem lại chương trình</a></p>${daChuyen}${dung}` };
  if (kind === 'r2') return { subject: 'Hết hôm nay là đóng đăng ký Kênh Nổ View', html: `${chao}
<p>Hôm nay là ngày cuối nhận đăng ký khoá này. Nếu bạn muốn đăng đều mà không làm một mình thì vào luôn nha.</p>
${ckBlock(ref)}${daChuyen}${dung}` };
  return { subject: 'Mai là ngày 1 Kênh Nổ View: chuẩn bị 2 thứ', html: `${chao}
<p>Mai, ${KHOA.ngayMot}, mình bắt đầu. Tối nay bạn chuẩn bị giúp mình:</p>
<ol><li>Link trang Facebook bạn sẽ làm.</li><li>Một chuyện thật của bạn để viết bài đầu tiên. Ảnh và chữ là được, chưa cần quay.</li></ol>
<p><a href="${KHOA.zalo}" style="${BTN}">Cần hỏi thì nhắn Zalo</a></p>` };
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
