// Hiểu Mệnh: tạo đơn mở khóa 199.000đ cho 1 bộ thông tin. Nhận MÃ BĂM (sha256 hex) của họ tên + ngày sinh,
// KHÔNG nhận tên/ngày sinh thật. Trả ref 6 ký tự để trang dựng QR "SEVQR HMN<ref>". Đã trả rồi thì báo paid luôn.
// Bảng: hieumenh_unlocks (supabase/schema_hieu_menh.sql). Webhook nhận tiền: nhánh HMN ở api/sepay-webhook.js.
const crypto = require('crypto');
const { supabaseAdmin } = require('./_lib/supabase-admin');

const ALPHABET = 'ABCDEFGHJKMNPQRTUVWYZ23456789'; // bỏ S/X/I/L/O/0/1 cho khỏi đọc nhầm
const makeRef = () => Array.from(crypto.randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join('');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  const hash = String(b.hash || '').toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(hash)) { res.status(400).json({ ok: false, error: 'Mã không hợp lệ.' }); return; }
  let lastWhy = '';
  try {
    const paid = await supabaseAdmin(`hieumenh_unlocks?profile_hash=eq.${hash}&status=eq.da_thanh_toan&select=ref&limit=1`);
    if (paid.ok && (await paid.json())[0]) { res.status(200).json({ ok: true, paid: true }); return; }
    // Dùng lại đơn đang chờ trong 3 giờ qua để khách bấm nhiều lần không sinh nhiều mã.
    const since = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
    const pend = await supabaseAdmin(`hieumenh_unlocks?profile_hash=eq.${hash}&status=eq.cho_thanh_toan&created_at=gte.${encodeURIComponent(since)}&select=ref&order=created_at.desc&limit=1`);
    const prow = pend.ok ? (await pend.json())[0] : null;
    if (prow) { res.status(200).json({ ok: true, paid: false, ref: prow.ref, amount: 199000 }); return; }
    for (let i = 0; i < 4; i++) {
      const ref = makeRef();
      const r = await supabaseAdmin('hieumenh_unlocks', { method: 'POST', prefer: 'return=minimal', body: JSON.stringify({ ref, profile_hash: hash, amount: 199000 }) });
      if (r.ok) { res.status(200).json({ ok: true, paid: false, ref, amount: 199000 }); return; }
      const why = await r.text().catch(() => ''); console.error('hieumenh_unlocks insert failed', r.status, why); lastWhy = r.status + ' ' + why.slice(0, 200);
    }
  } catch (e) { console.error('hieumenh-order', e.message); lastWhy = 'exc ' + e.message; }
  res.status(500).json({ ok: false, why: lastWhy, error: 'Chưa tạo được mã chuyển khoản, bạn thử lại hoặc nhắn Zalo giúp mình.' });
};
