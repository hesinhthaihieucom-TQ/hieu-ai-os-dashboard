// Khoá "Lộ trình 90 ngày xây kênh" (nằm trong khoá Huấn Luyện 1:1) — CHỈ trả nội dung cho học viên đã đăng ký.
// Nội dung (data.js, frames.js, guides.js) cất trong api/_lib/lotrinh/ và chỉ được gửi về sau khi xác minh,
// không còn nằm ở file tĩnh ai cũng tải được. Link riêng từng học viên: /lotrinh90ngay/<slug>/.
//
// Được vào khi: (1) slug nằm trong danh sách STUDENTS bên dưới, VÀ (2) tài khoản đăng nhập thuộc 1 trong:
//   - admin (profiles.role = 'admin'),
//   - đã đóng khoá Huấn Luyện 1:1 (sepay_transactions nội dung *HL11*<ref_code>*, đúng 1 trong 2 mức 5.900.000đ / 8.900.000đ,
//     cùng cách api/hl11-status.js kiểm tra),
//   - được cấp tay: profiles.hl11_access = true (cần chạy supabase/schema_lo_trinh_kenh.sql để có cột này),
//   - email nằm trong biến môi trường Vercel LOTRINH_EMAILS (cách nhau dấu phẩy).
// Thêm học viên mới = thêm 1 dòng vào STUDENTS (slug không dấu, chữ thường, nối bằng dấu gạch ngang).
const fs = require('fs');
const path = require('path');
const { requireUser } = require('./_lib/auth');
const { supabaseAdmin } = require('./_lib/supabase-admin');

const STUDENTS = {
  'kim-hanh': 'Kim Hạnh',
  'hanh': 'Kim Hạnh', // link ngắn, đường dẫn mới để Zalo/Facebook đọc lại ảnh xem trước
};
const OWNER_EMAILS = ['ruby.tuquynh911@gmail.com', 'hackhoai061@gmail.com']; // email Quỳnh + email học viên Kim Hạnh (được vào Lộ trình 90 ngày)
const AMOUNTS = [5900000, 8900000];
const FILES = ['data.js', 'frames.js', 'guides.js'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const slug = String((req.method === 'GET' ? req.query.slug : (req.body || {}).slug) || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const user = await requireUser(req);
  if (!user) { res.status(401).json({ error: 'Bạn cần đăng nhập.' }); return; }

  const name = STUDENTS[slug];
  if (!name) { res.status(200).json({ ok: true, access: false, reason: 'link' }); return; }

  const email = String(user.email || '').toLowerCase();
  let access = OWNER_EMAILS.includes(email) || String(process.env.LOTRINH_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(email);

  if (!access) {
    const profResp = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=id,role,ref_code`);
    const prof = (profResp.ok ? await profResp.json() : [])[0];
    if (prof && prof.role === 'admin') access = true;
    if (!access) {
      // cột hl11_access có thể chưa tạo: truy vấn riêng, lỗi thì bỏ qua
      const gResp = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=hl11_access`);
      const g = gResp.ok ? (await gResp.json())[0] : null;
      if (g && g.hl11_access === true) access = true;
    }
    if (!access && prof && prof.ref_code && /^[A-Za-z0-9]+$/.test(prof.ref_code)) {
      const pattern = encodeURIComponent('*HL11*' + prof.ref_code + '*');
      const payResp = await supabaseAdmin(`sepay_transactions?content=ilike.${pattern}&transfer_amount=in.(${AMOUNTS.join(',')})&select=id&limit=1`);
      const rows = payResp.ok ? await payResp.json() : [];
      if (rows.length) access = true;
    }
  }

  if (!access) { res.status(200).json({ ok: true, access: false, reason: 'chua-dang-ky', name }); return; }

  const dir = path.join(__dirname, '_lib', 'lotrinh');
  const js = FILES.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;\n');
  res.status(200).json({ ok: true, access: true, name, js });
};
