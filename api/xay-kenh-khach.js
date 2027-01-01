// Bảng khách đăng ký soi kênh (trang /xay-kenh/khach/) — CHỈ chị Quỳnh xem được: phải đăng nhập đúng email chủ,
// máy chủ tự kiểm token. Chỉ đọc. Có tên, Zalo, email khách nên tuyệt đối không mở công khai.
const { requireUser } = require('./_lib/auth');
const { supabaseAdmin } = require('./_lib/supabase-admin');

const ADMIN_EMAILS = ['ruby.tuquynh911@gmail.com'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.status(405).json({ error: 'Method not allowed' }); return; }
  const user = await requireUser(req);
  if (!user) { res.status(401).json({ error: 'Bạn cần đăng nhập.' }); return; }
  if (!ADMIN_EMAILS.includes(String(user.email || '').toLowerCase())) { res.status(403).json({ error: 'Trang này chỉ dành cho chủ hệ thống.' }); return; }

  const soNgay = Math.min(90, Math.max(1, parseInt(req.query && req.query.days, 10) || 7));
  const tu = new Date(Date.now() - soNgay * 86400000).toISOString();
  const r = await supabaseAdmin(`xay_kenh_buoi_dang_ky?created_at=gte.${tu}&select=name,zalo,email,note,status,created_at&order=created_at.asc&limit=1000`);
  if (!r.ok) { res.status(502).json({ error: 'Chưa đọc được dữ liệu, thử lại sau.' }); return; }
  res.status(200).json({ ok: true, khach: await r.json() });
};
