// Đăng ký Zoom SOI KÊNH đầu năm (1/1/2027) từ trang xay-kenh/soi-kenh/. Dùng lại bảng xay_kenh_buoi_dang_ky
// với status riêng 'soi_kenh' để cron nhắc Zoom và webhook SePay không đụng tới. Link Facebook, nghề, ngách
// nằm trong cột note nên không cần đổi schema. Mỗi đăng ký báo 1 email để chị Quỳnh soi theo thứ tự.
const crypto = require('crypto');
const { supabaseAdmin } = require('./_lib/supabase-admin');
const { sendEmail, escHtml } = require('./_lib/send-email');

// Có link phòng Zoom thì dán vào đây: trang cảm ơn và email cho khách sẽ hiện nút vào phòng.
const ZOOM_URL = '';
const NHOM_ZALO = 'https://zalo.me/g/1npxcsp9wlgbkv0kza70';

const cat = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const name = cat(b.name, 120);
  const zalo = String(b.zalo || '').replace(/[\s.\-]/g, '').slice(0, 20);
  const email = cat(b.email, 160);
  let fb = cat(b.fb, 300);
  const nghe = cat(b.nghe, 120);
  const ngach = cat(b.ngach, 200);
  if (!name) { res.status(400).json({ error: 'Bác nhập giúp em tên ạ.' }); return; }
  if (!/^0\d{9}$/.test(zalo)) { res.status(400).json({ error: 'Số Zalo cần đủ 10 số, bắt đầu bằng 0.' }); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ error: 'Email chưa đúng, bác xem lại giúp em.' }); return; }
  if (!/^(https?:\/\/)?([\w-]+\.)*(facebook\.com|fb\.com|fb\.me)\/\S+$/i.test(fb)) { res.status(400).json({ error: 'Bác dán link Facebook (dạng facebook.com/...) giúp em.' }); return; }
  if (!/^https?:/i.test(fb)) fb = 'https://' + fb;

  const ref = crypto.randomBytes(5).toString('hex').toUpperCase();
  const note = `SOI KENH 1/1 | FB: ${fb} | Nghề: ${nghe || '-'} | Ngách: ${ngach || '-'}`;
  const r = await supabaseAdmin('xay_kenh_buoi_dang_ky', {
    method: 'POST',
    body: JSON.stringify({ name, zalo, email, ref, amount: 0, status: 'soi_kenh', note }),
    prefer: 'return=minimal',
  }).catch(() => null);
  if (!r || !r.ok) {
    console.error('soi-kenh insert failed', r ? r.status : 'network', r ? await r.text().catch(() => '') : '');
    res.status(500).json({ error: 'Chưa lưu được, bác bấm lại giúp em ạ.' }); return;
  }

  const to = process.env.XAY_KENH_NOTIFY_EMAIL || process.env.ZOOM_LEAD_NOTIFY_EMAIL;
  if (to) {
    await sendEmail({
      to, signature: false,
      subject: `Soi kênh 1/1: ${name}`,
      html: `<p><b>${escHtml(name)}</b> — Zalo: ${escHtml(zalo)} — ${escHtml(email)}</p><p>Facebook: <a href="${escHtml(fb)}">${escHtml(fb)}</a><br>Nghề: ${escHtml(nghe || '-')}<br>Ngách: ${escHtml(ngach || '-')}</p>`,
    }).catch(() => {});
  }
  const vao = ZOOM_URL
    ? `<p><a href="${ZOOM_URL}">Vào phòng Zoom 19h30</a></p>`
    : `<p>Link phòng Zoom em gửi trong nhóm Zalo trước giờ học: <a href="${NHOM_ZALO}">vào nhóm</a></p>`;
  await sendEmail({
    to: email, fromName: 'Hiểu Để Xây Kênh - Hệ Sinh Thái HIỂU',
    subject: 'Em đã nhận kênh của bác: Zoom soi kênh 19h30 tối 1/1',
    html: `<p>Chào ${escHtml(name)},</p><p>Em đã nhận đăng ký soi kênh của bác. Hẹn bác <b>19h30 tối thứ Sáu, 1/1/2027</b>.</p>${vao}<p>Bác nhớ để trang Facebook ở chế độ công khai để em mở xem được nhé.</p>`,
  }).catch(() => {});
  res.status(200).json({ ok: true, zoom: ZOOM_URL });
};
