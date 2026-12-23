// Hiểu Mệnh: bộ thông tin (mã băm) này đã mở khóa chưa? Trả duy nhất {paid:true|false}, không lộ gì khác.
const { supabaseAdmin } = require('./_lib/supabase-admin');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const hash = String((req.query && req.query.hash) || '').toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(hash)) { res.status(400).json({ ok: false }); return; }
  try {
    const r = await supabaseAdmin(`hieumenh_unlocks?profile_hash=eq.${hash}&status=eq.da_thanh_toan&select=ref&limit=1`);
    const rows = r.ok ? await r.json() : [];
    res.status(200).json({ ok: true, paid: !!rows[0] });
  } catch (e) {
    res.status(200).json({ ok: true, paid: false });
  }
};
