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
// Tên người gửi theo đúng nếp các chương trình khác: "Tên chương trình - Hệ Sinh Thái HIỂU" (chữ ký Tú Quỳnh do send-email.js tự thêm cuối thư).
const FROM = 'Kênh Nổ View - Hệ Sinh Thái HIỂU';
const PER_RUN = 15;

const extractNoViewRef = (content) => { const m = /NOVIEW\s*([A-Z0-9]{6})/i.exec(content || ''); return m ? m[1].toUpperCase() : null; };
const tags = (r) => String(r.nhac_da_gui || '').split(',').filter(Boolean);

// Khung thư và các khối giống thư Hiểu Kênh / Huấn Luyện 1:1 (kit-email.js, hl11-email.js): nút bo tròn, thẻ viền cam, ô lưu ý, dòng Zalo + Spam cuối thư.
const BTN = 'display:inline-block;background:#EA580C;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700;font-size:16px;';
const khung = (tieuDe, ruot) => `
  <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#333;font-size:16px;line-height:1.6;">
    <h2 style="color:#111;margin:0 0 10px;">${tieuDe}</h2>${ruot}
  </div>`;
const nut = (href, chu) => `<a href="${href}" style="${BTN}">${chu}</a>`;
const the = (tag, tieu, thanBai, hanhDong) => `<div style="border:2px solid #EA580C;border-radius:14px;padding:14px 16px;margin-top:14px;"><div style="font-size:13px;font-weight:700;letter-spacing:.06em;color:#EA580C;">${tag}</div><div style="font-size:18px;font-weight:700;color:#111;margin:4px 0 6px;">${tieu}</div><div style="font-size:15.5px;line-height:1.55;">${thanBai}</div>${hanhDong ? `<p style="margin:12px 0 0;">${hanhDong}</p>` : ''}</div>`;
const luuY = (noiDung) => `<div style="background:#FFF7ED;border-radius:12px;padding:14px 16px;margin-top:18px;font-size:15px;">${noiDung}</div>`;
const buoc = (n, t) => `<tr><td style="vertical-align:top;padding:6px 10px 6px 0;"><span style="display:inline-block;width:26px;height:26px;line-height:26px;text-align:center;border-radius:50%;background:#EA580C;color:#fff;font-weight:700;font-size:14px;">${n}</span></td><td style="padding:6px 0;font-size:16px;line-height:1.55;">${t}</td></tr>`;
const cuoiThu = `<p style="margin-top:18px;">Có gì chưa rõ, bạn nhắn Zalo <a href="${KHOA.zalo}">0866 849 193</a>, mình trả lời ngay.</p><p style="color:#6B7280;font-size:14px;">Nếu bạn không thấy thư hoặc không vào được nhóm, kiểm tra thư mục Spam hoặc nhắn Zalo để mình hỗ trợ.</p>`;
const an = (chu) => `<span style="display:none;max-height:0;overflow:hidden">${chu}</span>`;

const LOI_ICH = `<ul style="margin:10px 0 0;padding-left:20px;"><li><b>Mỗi ngày một việc nhỏ</b>, khỏi ngồi nghĩ hôm nay đăng gì</li><li><b>Tổ khoảng 10 người</b>, có Tổ trưởng nhắc</li><li><b>Zoom mỗi tuần</b>: ngách kênh, câu mở đầu, thuật toán Facebook, kiếm tiền từ kênh</li><li><b>Ngại quay?</b> Đăng ảnh và chữ vẫn được tính</li></ul>`;

function ckBlock(ref) {
  return the('CÁCH GIỮ CHỖ', 'Chuyển khoản 399.000đ',
    `VietinBank <b>199339288888</b> (LE TU QUYNH)<br>Nội dung: <b>SEVQR NOVIEW ${ref}</b><br><img src="https://img.vietqr.io/image/vietinbank-199339288888-compact2.png?amount=399000&addInfo=${encodeURIComponent('SEVQR NOVIEW ' + ref)}&accountName=LE%20TU%20QUYNH" alt="Mã VietQR 399K" width="240" style="margin-top:8px;">`,
    '') + `<p style="margin:10px 0 0;font-size:15px;">Tiền về là bạn nhận thư xác nhận tự động.</p>`;
}
// Mời thêm các chương trình khác của hệ sinh thái (Quỳnh 27/12: ai đăng ký chương trình nào cũng được mời thêm sản phẩm khác, như thư Edit Video AI và thư Zoom). Không ghi giá.
const moiKhac = `<p style="font-weight:700;color:#111;margin:24px 0 0;">🌱 Các chương trình khác của Hệ Sinh Thái HIỂU</p>
<ul style="margin:8px 0 0;padding-left:20px;">
<li><b>App Xây Nhân Hiệu:</b> AI giúp tìm định vị, viết bài, chấm điểm và lên lịch đăng, dùng trên điện thoại. <a href="https://hesinhthaihieu.com/webxaynhanhieu/lp/">Dùng thử miễn phí</a></li>
<li><b>Bộ kit Xây Kênh Tự Động:</b> AI tìm bài viral, xếp lịch đăng, trả lời bình luận thay bạn. <a href="https://hesinhthaihieu.com/xay-kenh/he-thong-tu-dong/">Xem chi tiết</a></li>
<li><b>Làm Chủ Edit Video Bằng AI:</b> tự dựng video ngắn, không cần rành phần mềm. <a href="https://hesinhthaihieu.com/edit-video-ai/lp/">Xem chi tiết</a></li>
<li><b>Huấn Luyện 1:1 Xây Nhân Hiệu:</b> có người kèm, đi cùng và sửa từng bài tới khi kênh có kết quả. <a href="https://hesinhthaihieu.com/xay-nhan-hieu-1-1/lp/">Xem chi tiết</a></li>
</ul>`;
const daChuyen = `<p style="font-size:13px;color:#6B7280;margin-top:14px;">Bạn đã chuyển rồi thì bỏ qua thư này và <a href="${KHOA.zalo}">nhắn Zalo cho mình</a> kèm ảnh biên lai nha.</p>`;
const dung = '<p style="font-size:13px;color:#6B7280;">Không muốn nhận nhắc nữa, bạn trả lời thư này một chữ "dừng" nha.</p>';

function mail(kind, row, ref, escHtml) {
  const m = noiDungThu(kind, row, ref, escHtml);
  return { subject: m.subject, html: ganNguon(m.html) };
}

function noiDungThu(kind, row, ref, escHtml) {
  const chao = `<p>Chào ${escHtml(row.name || 'bạn')},</p>`;
  if (kind === 'dk') return { subject: 'CHƯA XONG: chuyển 399K để giữ chỗ Kênh Nổ View', html: khung('⏳ Chưa xong, bạn chuyển 399K để giữ chỗ nhé', `${an('Chuyển 399K là có chỗ: 30 ngày xây kênh Facebook, có tổ và người nhắc.')}${chao}
<p>Bạn mới đăng ký <b>Kênh Nổ View</b>, hiện <b>chưa có chỗ</b>. Khai giảng ${KHOA.khaiGiang}.</p>
${the('BẠN SẼ CÓ', '30 ngày xây kênh có người đồng hành', LOI_ICH)}${ckBlock(ref)}
<p style="margin:16px 0 0;">${nut(KHOA.trang, 'Xem lại 30 ngày làm gì →')}</p>${daChuyen}${moiKhac}${cuoiThu}`) };
  if (kind === 'chao') return { subject: 'Xong! Bạn có chỗ trong Kênh Nổ View: 30 ngày xây kênh từ 4/1', html: khung('🎉 Bạn đã có chỗ trong Kênh Nổ View!', `${an('Hai việc làm ngay: vào nhóm Zalo và gửi link kênh Facebook để được xếp tổ.')}${chao}
<p>Mình đã nhận được <b>399.000đ</b>. Cảm ơn bạn đã tin tưởng. Từ <b>${KHOA.ngayMot}</b>, bạn không phải xây kênh một mình nữa. Khai giảng ${KHOA.khaiGiang}.</p>
<p style="font-weight:700;color:#111;margin:18px 0 0;">Hai việc làm ngay hôm nay</p>
${the('VIỆC 1', 'Vào nhóm Zalo của khoá', 'Nhận thông báo, làm quen cả nhà và hỏi khi cần.', nut(KHOA.nhom, 'Vào nhóm Zalo →'))}
${the('VIỆC 2', 'Gửi link trang Facebook của bạn', 'Để mình xếp bạn vào tổ khoảng 10 người, có Tổ trưởng nhắc mỗi ngày.', nut(KHOA.zalo, 'Gửi link kênh qua Zalo →'))}
<p style="font-weight:700;color:#111;margin:24px 0 0;">30 ngày bạn nhận được</p>${LOI_ICH}
${luuY('<b>Lưu ý:</b> bạn chưa quay được cũng không sao, đăng ảnh và chữ vẫn được tính. Chỉ cần làm đều mỗi ngày.')}${moiKhac}${cuoiThu}`) };
  if (kind === 'r1') return { subject: 'Đăng hoài không ai xem? Chỗ Kênh Nổ View của bạn còn chờ', html: khung('Chỗ Kênh Nổ View của bạn còn chờ', `${an('Chuyển 399K để giữ chỗ, nhận đăng ký đến hết 2/1.')}${chao}
<p><b>Vẫn chưa biết đăng gì để kênh Facebook có người xem?</b><br>Bạn đã đăng ký mà mình chưa thấy chuyển khoản. Nhận đăng ký đến hết <b>${KHOA.khaiGiang}</b>.</p>
${the('BẠN SẼ CÓ', '30 ngày xây kênh có người đồng hành', LOI_ICH)}${ckBlock(ref)}
<p style="margin:16px 0 0;">${nut(KHOA.trang, 'Xem lại 30 ngày làm gì →')}</p>${daChuyen}${cuoiThu}${dung}`) };
  if (kind === 'r2') return { subject: 'ĐỪNG PHÍ: hết hôm nay đóng đăng ký Kênh Nổ View', html: khung('⏰ Hôm nay là ngày cuối giữ chỗ', `${an('Hôm nay 2/1 là ngày cuối giữ chỗ 30 ngày xây kênh Facebook.')}${chao}
<p><b>Thêm một tháng nữa đăng rồi bỏ?</b><br>Hôm nay là ngày cuối nhận đăng ký khoá này.</p>
${the('BẠN SẼ CÓ', '30 ngày xây kênh có người đồng hành', LOI_ICH)}${ckBlock(ref)}
<p style="margin:16px 0 0;">${nut(KHOA.trang, 'Xem lại 30 ngày làm gì →')}</p>${daChuyen}${cuoiThu}${dung}`) };
  return { subject: 'Mai 4/1 đăng bài đầu tiên: bạn chuẩn bị 2 thứ', html: khung('📝 Mai đăng bài đầu tiên, bạn chuẩn bị 2 thứ', `${an('Link kênh Facebook và một chuyện thật của bạn. Chưa cần quay.')}${chao}
<p><b>Sợ mai ngồi trước màn hình không biết viết gì?</b> Tối nay chuẩn bị sẵn 2 thứ là đủ:</p>
<table style="border-collapse:collapse;width:100%;">${buoc(1, '<b>Link trang Facebook</b> bạn sẽ làm.')}${buoc(2, '<b>Một chuyện thật của bạn</b> để viết bài đầu tiên. Ảnh và chữ là được, chưa cần quay.')}</table>
${the('NHÓM ZALO', 'Vào nhóm để nhận thông báo ngày 1', 'Chưa vào nhóm thì vào ngay nhé.', nut(KHOA.nhom, 'Vào nhóm Zalo →'))}${cuoiThu}`) };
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
