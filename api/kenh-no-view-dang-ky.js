// Đăng ký chương trình Kênh Nổ View (399K) từ trang xay-kenh/kenh-no-view/. Dùng lại bảng xay_kenh_buoi_dang_ky
// nhưng status riêng 'no_view_cho_ck': cron nhắc Zoom chỉ đọc cho_thanh_toan/da_thanh_toan/mien_phi và webhook SePay
// chỉ đổi từ cho_thanh_toan/mien_phi, nên dòng này không bị gửi nhầm thư Zoom hay tự kích hoạt gì. Không cần đổi schema.
// Quỳnh đối chiếu sao kê theo mã trong nội dung CK "SEVQR NOVIEW <ref>" rồi xếp tổ.
const crypto = require('crypto');
const { supabaseAdmin } = require('./_lib/supabase-admin');
const { sendEmail, escHtml } = require('./_lib/send-email');

const ALPHABET = 'ABCDEFGHJKMNPQRTUVWYZ23456789'; // bỏ S/X/I/L/O/0/1 cho khỏi đọc nhầm và khỏi dính tiền tố SPS/XNH
const makeRef = () => Array.from(crypto.randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join('');

const { mail } = require('./_lib/kenh-no-view');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const name = String(b.name || '').trim().slice(0, 120);
  const zalo = String(b.zalo || '').replace(/[\s.\-]/g, '').slice(0, 20);
  const email = String(b.email || '').trim().slice(0, 160);
  if (!name) { res.status(400).json({ error: 'Vui lòng nhập tên.' }); return; }
  if (!/^0\d{9}$/.test(zalo)) { res.status(400).json({ error: 'Số Zalo cần đủ 10 số, bắt đầu bằng 0.' }); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ error: 'Vui lòng nhập email để nhận thư xác nhận.' }); return; }

  let ref = null;
  for (let i = 0; i < 4 && !ref; i++) {
    const candidate = makeRef();
    try {
      const r = await supabaseAdmin('xay_kenh_buoi_dang_ky', {
        method: 'POST',
        body: JSON.stringify({ name, zalo, email, ref: candidate, amount: 399000, status: 'no_view_cho_ck', note: 'Kenh No View' }),
        prefer: 'return=minimal',
      });
      if (r.ok) ref = candidate;
      else console.error('kenh-no-view insert failed', r.status, await r.text().catch(() => ''));
    } catch (e) { console.error('kenh-no-view insert error', e.message); }
  }
  if (!ref) { res.status(500).json({ error: 'Chưa lưu được đăng ký, bạn thử lại hoặc nhắn Zalo giúp mình.' }); return; }

  // Nguồn đăng ký (utm_source). Ghi riêng: chưa có cột src thì PATCH lỗi, đăng ký vẫn thành công.
  const src = String(b.src || '').replace(/[^\w.\-]/g, '').slice(0, 40);
  if (src) await supabaseAdmin(`xay_kenh_buoi_dang_ky?ref=eq.${ref}`, { method: 'PATCH', body: JSON.stringify({ src }) }).catch(() => {});

  const to = process.env.XAY_KENH_NOTIFY_EMAIL || process.env.ZOOM_LEAD_NOTIFY_EMAIL;
  if (to) {
    await sendEmail({
      to, signature: false,
      subject: `Đăng ký Kênh Nổ View: ${name} (chờ CK 399K)`,
      html: `<p><b>${escHtml(name)}</b> — Zalo: ${escHtml(zalo)} — ${escHtml(email)}</p><p>Mã CK: <code>SEVQR NOVIEW ${ref}</code></p>`,
    }).catch(() => {});
  }
  // Thư xác nhận cho khách: nhắc cách chuyển khoản và bước nhắn Zalo. Hỏng thì thôi, trang vẫn hiện mã QR.
  const thu = mail('dk', { name }, ref, escHtml);
  await sendEmail({ to: email, fromName: 'Kênh Nổ View - Hệ Sinh Thái HIỂU', subject: thu.subject, html: thu.html }).catch(() => {});
  res.status(200).json({ ok: true, ref });
};
