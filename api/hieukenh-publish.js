// Bộ kit "Hiểu để Xây Kênh" tự đẩy các bảng (hồ sơ, lịch, hôm nay, duyệt đăng, tuần) lên trang
// Lộ trình 90 ngày của CHÍNH học viên đó: /lotrinh90ngay/<tên>/. Claude của học viên gọi API này bằng phiên đăng nhập
// của họ (Bearer token lấy từ trang đã đăng nhập), nên không có khoá hệ thống nào nằm ở máy học viên.
//
// Vì sao tự cấp link thay vì thêm từng người vào danh sách như STUDENTS ở lo-trinh-content.js: chị Quỳnh không muốn
// phải làm tay cho từng học viên. Slug sinh từ tên, chỉ học viên đó và admin xem được (kiểm ở api/lo-trinh-content.js).
//
// Ai được ghi: admin (OWNER_EMAILS / profiles.role='admin'), email trong biến Vercel HIEUKENH_EMAILS, hoặc
// profiles.hieukenh_access = true. Cần chạy supabase/schema_hieukenh.sql để có bảng và cột này.
const { requireUser } = require('./_lib/auth');
const { supabaseAdmin } = require('./_lib/supabase-admin');

const OWNER_EMAILS = ['ruby.tuquynh911@gmail.com'];
const PAGE_KEYS = ['ho-so', 'lich', 'hom-nay', 'duyet-dang', 'tuan'];
const MAX_PAGE_BYTES = 300 * 1024;   // 1 trang
const MAX_TOTAL_BYTES = 1000 * 1024; // cả lần gửi
const RESERVED = ['kim-hanh', 'hanh', 'index', 'index-html', 'api', 'img', 'hoc-vien'];
const SITE_ORIGIN = 'https://hesinhthaihieu.com/lotrinh90ngay/';

function slugify(ten) {
  let s = String(ten || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/g, '');
  if (!s) s = 'hoc-vien';
  return s;
}

// Làm sạch dữ liệu do học viên đẩy lên: chỉ cho link https/http (chặn javascript:), cắt chuỗi quá dài,
// bỏ khoá nguy hiểm, giới hạn độ sâu. Trang hiển thị còn esc() mọi chữ lần nữa (lo-trinh-90-ngay/kit-view.js).
function clean(v, depth) {
  if (depth > 9) return null;
  if (v === null || typeof v === 'number' || typeof v === 'boolean') return v;
  if (typeof v === 'string') return v.length > 6000 ? v.slice(0, 6000) : v;
  if (Array.isArray(v)) return v.slice(0, 600).map(x => clean(x, depth + 1));
  if (typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v).slice(0, 80)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      let val = clean(v[k], depth + 1);
      if ((k === 'u' || k === 'link') && typeof val === 'string' && !/^https?:\/\//i.test(val) && val !== '#') val = '#';
      out[k] = val;
    }
    return out;
  }
  return null;
}

async function hasAccess(user) {
  const email = String(user.email || '').toLowerCase();
  if (OWNER_EMAILS.includes(email)) return true;
  if (String(process.env.HIEUKENH_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(email)) return true;
  const r = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=role`);
  const prof = (r.ok ? await r.json() : [])[0];
  if (prof && prof.role === 'admin') return true;
  // cột hieukenh_access có thể chưa tạo: truy vấn riêng, lỗi thì coi như chưa có quyền
  const g = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=hieukenh_access`);
  const row = g.ok ? (await g.json())[0] : null;
  return !!(row && row.hieukenh_access === true);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'Chỉ nhận POST.' }); return; }

  const user = await requireUser(req);
  if (!user) { res.status(401).json({ error: 'Bạn cần đăng nhập trang lộ trình trước khi đẩy bảng lên.' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') { res.status(400).json({ error: 'Dữ liệu gửi lên không đọc được.' }); return; }

  if (!(await hasAccess(user))) {
    res.status(403).json({ error: 'Tài khoản này chưa được mở bộ kit. Nhắn Zalo để được cấp.', reason: 'chua-cap-quyen' });
    return;
  }

  const pagesIn = body.pages && typeof body.pages === 'object' ? body.pages : {};
  const keys = Object.keys(pagesIn).filter(k => PAGE_KEYS.includes(k));
  if (!keys.length) { res.status(400).json({ error: 'Không có bảng hợp lệ để đẩy. Các mục nhận: ' + PAGE_KEYS.join(', ') + '.' }); return; }

  const rows = [];
  let total = 0;
  for (const k of keys) {
    const data = clean(pagesIn[k], 0);
    if (!data || typeof data !== 'object' || Array.isArray(data)) { res.status(400).json({ error: `Bảng "${k}" sai cấu trúc (cần một đối tượng JSON).` }); return; }
    const bytes = Buffer.byteLength(JSON.stringify(data), 'utf8');
    if (bytes > MAX_PAGE_BYTES) { res.status(413).json({ error: `Bảng "${k}" quá lớn (${Math.round(bytes / 1024)}KB, tối đa ${MAX_PAGE_BYTES / 1024}KB).` }); return; }
    total += bytes;
    rows.push({ user_id: user.id, page_key: k, data, updated_at: new Date().toISOString() });
  }
  if (total > MAX_TOTAL_BYTES) { res.status(413).json({ error: 'Tổng dữ liệu gửi lên quá lớn.' }); return; }

  // trang của học viên: đã có thì giữ nguyên slug, chưa có thì tạo từ tên
  const siteResp = await supabaseAdmin(`hieukenh_sites?user_id=eq.${encodeURIComponent(user.id)}&select=slug,ten`);
  if (!siteResp.ok) { res.status(503).json({ error: 'Chưa có bảng lưu trữ. Chị Quỳnh cần chạy supabase/schema_hieukenh.sql.', reason: 'chua-co-bang' }); return; }
  let site = (await siteResp.json())[0];
  const ten = String(body.ten || '').trim().slice(0, 60) || (site && site.ten) || String(user.email || '').split('@')[0] || 'Học viên';

  if (!site) {
    const base = RESERVED.includes(slugify(ten)) ? 'hoc-vien-' + Math.random().toString(36).slice(2, 6) : slugify(ten);
    let slug = base;
    for (let i = 0; i < 6; i++) {
      const ex = await supabaseAdmin(`hieukenh_sites?slug=eq.${encodeURIComponent(slug)}&select=user_id`);
      const taken = ex.ok ? (await ex.json()).length > 0 : false;
      if (!taken) break;
      slug = base.slice(0, 24) + '-' + Math.random().toString(36).slice(2, 6);
    }
    const ins = await supabaseAdmin('hieukenh_sites', { method: 'POST', body: JSON.stringify({ user_id: user.id, slug, ten }), prefer: 'return=representation' });
    if (!ins.ok) { res.status(500).json({ error: 'Không tạo được trang. Thử lại giúp mình.' }); return; }
    site = (await ins.json())[0] || { slug, ten };
  } else if (ten && ten !== site.ten) {
    await supabaseAdmin(`hieukenh_sites?user_id=eq.${encodeURIComponent(user.id)}`, { method: 'PATCH', body: JSON.stringify({ ten, updated_at: new Date().toISOString() }), prefer: 'return=minimal' });
  }

  const up = await supabaseAdmin('hieukenh_pages?on_conflict=user_id,page_key', { method: 'POST', body: JSON.stringify(rows), prefer: 'resolution=merge-duplicates,return=minimal' });
  if (!up.ok) { res.status(500).json({ error: 'Không lưu được bảng lên máy chủ. Thử lại giúp mình.' }); return; }

  res.status(200).json({ ok: true, slug: site.slug, url: SITE_ORIGIN + site.slug + '/', saved: keys });
};
