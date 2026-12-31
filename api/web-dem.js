// Bộ đếm cho website Hệ Sinh Thái HIỂU (bảng web_dem, xem supabase/schema_web_dem.sql).
// POST {s, t}: cộng 1. GET: tổng số 30 ngày cho trang so-dem. Chỉ có con số, không nhận thông tin cá nhân nào.
const { supabaseAdmin } = require('./_lib/supabase-admin');

const SU_KIEN = ['xem', 'test_mo', 'test_xong', 'zalo'];
const TRANG = ['trang-chu', 'san-pham', 'ket-qua', 'cau-chuyen', 'qua-tang', 'cong-tac-vien'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
      const s = b && b.s, t = b && b.t;
      if (!SU_KIEN.includes(s) || !TRANG.includes(t)) { res.status(400).end(); return; }
      const r = await supabaseAdmin('rpc/web_dem_tang', { method: 'POST', body: JSON.stringify({ p_su_kien: s, p_trang: t }), prefer: 'return=minimal' });
      if (!r.ok) console.error('web-dem tang failed', r.status);
      res.status(204).end();
      return;
    }
    if (req.method !== 'GET') { res.status(405).end(); return; }
    const tu = new Date(Date.now() + 7 * 3600e3 - 29 * 86400e3).toISOString().slice(0, 10);
    const r = await supabaseAdmin(`web_dem?ngay=gte.${tu}&select=ngay,su_kien,trang,so&order=ngay.desc&limit=1000`);
    if (!r.ok) { res.status(503).json({ error: 'chua_bat' }); return; }
    res.status(200).json({ dong: await r.json() });
  } catch (e) {
    console.error('web-dem', e.message);
    res.status(503).json({ error: 'loi' });
  }
};
