// Danh sách học viên có trang Lộ trình 90 ngày — CHỈ dành cho chị Quỳnh (trang /lotrinh90ngay/quan-tri.html).
// Mục đích: chị tự mở lộ trình của bất kỳ học viên nào bằng 1 cú bấm, không phải nhờ Claude mở hộ từng người.
//
// Hai nhóm:
//  1) Học viên 1:1 có lộ trình riêng (STUDENTS ở api/lo-trinh-content.js, nội dung nằm ở api/_lib/lotrinh/hoc-vien/<thư mục>/).
//  2) Học viên bộ kit "Hiểu để Xây Kênh": trang do bộ kit tự tạo (bảng hieukenh_sites), tự hiện ở đây, không cần thêm tay.
//
// Admin = email chị Quỳnh hoặc profiles.role='admin'. KHÔNG dùng OWNER_EMAILS của lo-trinh-content.js (có cả email học viên
// 1:1) vì sẽ cho họ xem danh sách học viên của người khác.
const { requireUser } = require('./_lib/auth');
const { supabaseAdmin } = require('./_lib/supabase-admin');
const content = require('./lo-trinh-content');

const ADMIN_EMAILS = ['ruby.tuquynh911@gmail.com'];
const SITE = 'https://hesinhthaihieu.com/lotrinh90ngay/';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const user = await requireUser(req);
  if (!user) { res.status(401).json({ error: 'Bạn cần đăng nhập.' }); return; }

  let isAdmin = ADMIN_EMAILS.includes(String(user.email || '').toLowerCase());
  if (!isAdmin) {
    const pr = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=role`);
    const prof = pr.ok ? (await pr.json())[0] : null;
    isAdmin = !!(prof && prof.role === 'admin');
  }
  if (!isAdmin) { res.status(403).json({ error: 'Trang này chỉ dành cho chủ hệ thống.' }); return; }

  // nhóm 1: học viên 1:1 — mỗi thư mục nội dung là 1 người, ưu tiên slug dài nhất làm link chính (link ngắn xếp sau)
  const byDir = {};
  const S = content.STUDENTS || {};
  Object.keys(S).forEach(slug => {
    const v = S[slug];
    const ten = Array.isArray(v) ? v[0] : v;
    const dir = Array.isArray(v) ? v[1] : slug;
    const e = byDir[dir] || (byDir[dir] = { ten, slugs: [] });
    e.slugs.push(slug);
  });
  const mot11 = Object.keys(byDir).map(dir => {
    const e = byDir[dir];
    const slugs = e.slugs.sort((a, b) => b.length - a.length);
    return { ten: e.ten, slug: slugs[0], link: SITE + slugs[0] + '/', linkNgan: slugs.length > 1 ? SITE + slugs[slugs.length - 1] + '/' : null };
  });

  // nhóm 2: học viên bộ kit — trang tự tạo ở lần đẩy đầu tiên
  const sr = await supabaseAdmin('hieukenh_sites?select=user_id,slug,ten,created_at,updated_at&order=updated_at.desc&limit=500');
  const sites = sr.ok ? await sr.json() : [];
  let pages = [];
  if (sites.length) {
    const ids = sites.map(s => s.user_id).filter(x => /^[0-9a-f-]{36}$/i.test(String(x)));
    if (ids.length) {
      const pr = await supabaseAdmin(`hieukenh_pages?user_id=in.(${ids.join(',')})&select=user_id,page_key,updated_at&limit=5000`);
      pages = pr.ok ? await pr.json() : [];
    }
  }
  // Kiểm tra bảng nào còn cũ (Quỳnh 07/12): thiếu bảng nào, bảng Lịch thiếu trường mới nào. Chỉ lấy vài trường nhỏ của Lịch (không tải cả bảng).
  const ALL = [['ho-so', 'Hồ sơ'], ['lich', 'Lịch'], ['bo-link', 'Link'], ['hom-nay', 'Hôm nay'], ['duyet-dang', 'Đăng/Bình luận'], ['tuan', 'Báo cáo tuần']];
  const lichBy = {};
  const idsL = sites.map(s => s.user_id).filter(x => /^[0-9a-f-]{36}$/i.test(String(x)));
  if (idsL.length) {
    const lr = await supabaseAdmin(`hieukenh_pages?user_id=in.(${idsL.join(',')})&page_key=eq.lich&select=user_id,gv:data->gio_vang,so:data->so_bai_ngay,db:data->dang_bieu_do,cd:data->chu_de_bieu_do&limit=500`);
    (lr.ok ? await lr.json() : []).forEach(r => { lichBy[r.user_id] = r; });
  }
  const bo = sites.map(s => {
    const mine = pages.filter(p => p.user_id === s.user_id);
    const last = mine.reduce((m, p) => (p.updated_at > m ? p.updated_at : m), s.updated_at || '');
    const thieuBang = ALL.filter(a => !mine.some(p => p.page_key === a[0])).map(a => a[1]);
    const L = lichBy[s.user_id], thieuTruong = [];
    if (L) { if (!L.gv) thieuTruong.push('giờ vàng'); if (L.so == null) thieuTruong.push('số bài mỗi ngày'); if (!L.db) thieuTruong.push('biểu đồ dạng bài'); if (!L.cd) thieuTruong.push('biểu đồ chủ đề'); }
    return { ten: s.ten, slug: s.slug, link: SITE + s.slug + '/', soBang: mine.length, tongBang: ALL.length, thieuBang, thieuTruong, capNhat: last, taoLuc: s.created_at };
  });

  res.status(200).json({ ok: true, mot11, boKit: bo, chuaCoBang: !sr.ok });
};
