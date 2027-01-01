// Đăng ký buổi chia sẻ 30/11 (phí cam kết năng lượng 79K) từ trang xay-kenh/. Tạo 1 dòng
// xay_kenh_buoi_dang_ky với mã ref ngẫu nhiên, trả ref cho trang dựng mã QR. KHÔNG kích hoạt gì tự động:
// mã ở đây cố ý không dính tiền tố app nào (XNH/SPS/CRM/SPUP) để webhook SePay không nhận nhầm
// (xem schema_xay_kenh_leads.sql) — Quỳnh đối chiếu sao kê theo ref rồi gửi link buổi qua Zalo.
const crypto = require('crypto');
const { supabaseAdmin } = require('./_lib/supabase-admin');
const { sendEmail, escHtml } = require('./_lib/send-email');
const { BUOI, freeWelcomeEmailHtml, unpaidWelcomeEmailHtml, tieuDeChao } = require('./_lib/xay-kenh-buoi');

const { handleUnsubscribe } = require('./_lib/xay-kenh-moi-lai');

const ALPHABET = 'ABCDEFGHJKMNPQRTUVWYZ23456789'; // bỏ S/X/I/L/O/0/1 cho khỏi đọc nhầm và khỏi dính tiền tố SPS/XNH
const makeRef = () => Array.from(crypto.randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join('');

module.exports = async (req, res) => {
  if (req.query && req.query.huy) { await handleUnsubscribe(req, res, supabaseAdmin); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const name = String(b.name || '').trim().slice(0, 120);
  const zalo = String(b.zalo || '').replace(/[\s.\-]/g, '').slice(0, 20);
  const email = String(b.email || '').trim().slice(0, 160);
  // free = đăng ký miễn phí (12/05 Quỳnh chốt: ai cũng vào được buổi, chỉ ai chuyển 79K mới nhận quà). Mặc định giữ hành vi cũ (chờ CK).
  const free = b.mode === 'free';
  if (!name) { res.status(400).json({ error: 'Vui lòng nhập tên.' }); return; }
  if (!/^0\d{9}$/.test(zalo)) { res.status(400).json({ error: 'Số Zalo cần đủ 10 số, bắt đầu bằng 0.' }); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ error: 'Vui lòng nhập email để nhận thư chào mừng.' }); return; }

  // Soi kênh (từ 1/1/2027): link Facebook, nghề, ngách ghi vào cột note.
  const cat = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const fb = cat(b.fb, 300), nghe = cat(b.nghe, 120), ngach = cat(b.ngach, 200);
  const soi = fb ? `FB: ${fb} | Nghề: ${nghe || '-'} | Ngách: ${ngach || '-'}` : '';

  // Mã trùng (unique) cực hiếm — thử lại vài lần là đủ.
  let ref = null;
  for (let i = 0; i < 4 && !ref; i++) {
    const candidate = makeRef();
    try {
      const r = await supabaseAdmin('xay_kenh_buoi_dang_ky', {
        method: 'POST',
        body: JSON.stringify({ name, zalo, email, ref: candidate, amount: 79000, status: free ? 'mien_phi' : 'cho_thanh_toan', ...(soi ? { note: soi } : {}) }),
        prefer: 'return=minimal',
      });
      if (r.ok) ref = candidate;
      else console.error('xay_kenh_buoi_dang_ky insert failed', r.status, await r.text().catch(() => ''));
    } catch (e) { console.error('xay_kenh_buoi_dang_ky insert error', e.message); }
  }
  if (!ref) { res.status(500).json({ error: 'Chưa lưu được đăng ký, bạn thử lại hoặc nhắn Zalo giúp mình.' }); return; }

  // Nguồn đăng ký (utm_source). Ghi riêng: chưa có cột src thì PATCH lỗi, đăng ký vẫn thành công.
  const src = String(b.src || '').replace(/[^\w.\-]/g, '').slice(0, 40);
  if (src) await supabaseAdmin(`xay_kenh_buoi_dang_ky?ref=eq.${ref}`, { method: 'PATCH', body: JSON.stringify({ src }) }).catch(() => {});

  // Biến môi trường có thể trỏ hộp khác (1/1 chị không thấy thư nào), nên luôn gửi thêm về Gmail của chị.
  const nhanBao = new Set(['ruby.tuquynh911@gmail.com', process.env.XAY_KENH_NOTIFY_EMAIL || process.env.ZOOM_LEAD_NOTIFY_EMAIL].filter(Boolean).map((x) => x.trim().toLowerCase()));
  for (const to of nhanBao) {
    await sendEmail({
      to,
      signature: false,
      subject: `Soi kênh 1/1: ${name} (${free ? 'miễn phí' : 'chờ CK 79K'})`,
      html: `<p><b>${escHtml(name)}</b> — Zalo: ${escHtml(zalo)}${email ? ' — ' + escHtml(email) : ''}</p><p>${escHtml(soi)}</p><p>Mã CK: <code>SEVQR BUOI29 ${ref}</code></p>`,
    }).catch(() => {});
  }
  if (free) {
    // Gửi ngay link Zoom + nhóm Zalo; hỏng thì thôi (trang vẫn hiện nút vào nhóm Zalo).
    await sendEmail({
      to: email, fromName: BUOI.brand,
      subject: tieuDeChao(),
      html: freeWelcomeEmailHtml(name, ref, escHtml),
    }).catch(() => {});
  }
  if (!free) {
    // Chưa chuyển 79K vẫn vào được Zoom: gửi ngay link Zoom + nhóm Zalo, kèm lời mời mua gói quà tặng kèm. Hỏng thì thôi.
    await sendEmail({
      to: email, fromName: BUOI.brand,
      subject: tieuDeChao(),
      html: unpaidWelcomeEmailHtml(name, ref, escHtml),
    }).then(async (out) => {
      // Đánh dấu đã gửi thư chào để cron bù thư không gửi trùng. Cột chưa có thì PATCH lỗi, bỏ qua (cron cũng cần cột này).
      if (out && out.ok) await supabaseAdmin(`xay_kenh_buoi_dang_ky?ref=eq.${ref}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: 'moi' }) }).catch(() => {});
    }).catch(() => {});
  }
  res.status(200).json({ ok: true, ref });
};
