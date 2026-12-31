// Bộ kit "Hiểu để Xây Kênh" tự đẩy các bảng (hồ sơ, lịch, hôm nay, duyệt đăng, tuần) lên trang
// Lộ trình 90 ngày của CHÍNH học viên đó: /lotrinh90ngay/<tên>/. Claude của học viên gọi API này bằng phiên đăng nhập
// của họ (Bearer token lấy từ trang đã đăng nhập), nên không có khoá hệ thống nào nằm ở máy học viên.
//
// Vì sao tự cấp link thay vì thêm từng người vào danh sách như STUDENTS ở lo-trinh-content.js: chị Quỳnh không muốn
// phải làm tay cho từng học viên. Slug sinh từ tên, chỉ học viên đó và admin xem được (kiểm ở api/lo-trinh-content.js).
//
// Ai được ghi: học viên đã đóng khoá Huấn Luyện 1:1 hoặc mua riêng bộ kit 1.490.000đ (cả hai tự động, xem checkAccess), hoặc được cấp tay: admin (OWNER_EMAILS /
// profiles.role='admin'), email trong biến Vercel HIEUKENH_EMAILS, profiles.hieukenh_access = true.
// Cần chạy supabase/schema_hieukenh.sql để có bảng và cột hieukenh_access.
const { requireUser } = require('./_lib/auth');
const { supabaseAdmin } = require('./_lib/supabase-admin');

const OWNER_EMAILS = ['ruby.tuquynh911@gmail.com'];
const PAGE_KEYS = ['ho-so', 'lich', 'hom-nay', 'duyet-dang', 'tuan', 'bo-link'];
const MAX_PAGE_BYTES = 1200 * 1024;  // 1 trang (24/12: lịch 8 bài/ngày + kho bài mẫu vượt 300KB)
const MAX_TOTAL_BYTES = 2000 * 1024; // cả lần gửi
const RESERVED = ['kim-hanh', 'hanh', 'index', 'index-html', 'api', 'img', 'hoc-vien', 'quan-tri'];  // 'quan-tri' = trang quản trị lộ trình của chị Quỳnh (lo-trinh-90-ngay/quan-tri.html), file tĩnh thắng rewrite nên tên này mà thành slug học viên thì trang của họ không mở được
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
  if (typeof v === 'string') return v.length > 30000 ? v.slice(0, 30000) : v; // bài mẫu chép từ video có bài dài tới 28.000 chữ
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

// 2 đường tự mở quyền (chị Quỳnh chốt 2026-12-01), đều dò thẳng sepay_transactions như api/hl11-status.js, không đụng
// AMOUNT_TO_DAYS ở sepay-webhook.js:
//  1) Chương trình Huấn Luyện 1:1 (bộ kit nằm trong đó): nội dung CK "SEVQR HL11 <ref_code>", đúng 5.900.000đ / 7.900.000đ / 8.900.000đ.
//  2) Mua riêng bộ kit: nội dung CK "SEVQR KIT <ref_code>", đúng 1.490.000đ. Số tiền này TRÙNG giá ladipage Zoom
//     "dựng video AI" (zoom-dung-video-ai/) nhưng không lẫn: Zoom nhận tiền bằng cờ "SEVQR VIDEO" qua API đăng ký riêng
//     và webhook SePay không có mức 1.490.000đ, còn đây khớp bằng CẢ cờ KIT lẫn số tiền (cùng cách cờ GN21 ở sepay-webhook.js).
// Giữ thêm 3 lối cấp tay cho trường hợp đặc biệt (tặng, đóng bằng cách khác): admin, biến HIEUKENH_EMAILS, cột profiles.hieukenh_access.
const PAID_RULES = [
  { flag: 'HL11', amounts: [5900000, 6320000, 6900000, 7900000, 8900000] },
  { flag: 'KIT', amounts: [1490000, 1592000, 1990000, 2990000] }, // 1.990.000 = ưu đãi 24h từ lúc khách mở ladipage xay-kenh/he-thong-tu-dong, hết 24h thành 2.990.000 (Quỳnh chốt 2026-12-04); giữ 1.490.000 cho khách đã thấy giá cũ
];
const KIT_PRICE = 1990000;
const KIT_AMOUNTS = [1490000, 1592000, 1990000, 2990000]; // 1.592.000 = giảm 20% đợt 31/12/2026–1/1/2027
// trùng PAYMENT_BANK ở nhan-hieu/js/app-shell.js, nhớ đổi cả hai nếu đổi tài khoản
const PAYMENT_BANK = { ngan_hang: 'VietinBank', so_tai_khoan: '199339288888', ten_tai_khoan: 'LE TU QUYNH' };

async function checkAccess(user) {
  const email = String(user.email || '').toLowerCase();
  if (OWNER_EMAILS.includes(email)) return { ok: true };
  if (String(process.env.HIEUKENH_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(email)) return { ok: true };
  const r = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=role,ref_code`);
  const prof = (r.ok ? await r.json() : [])[0];
  if (prof && prof.role === 'admin') return { ok: true };
  // cột hieukenh_access có thể chưa tạo: truy vấn riêng, lỗi thì coi như chưa có quyền
  const g = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=hieukenh_access`);
  const row = g.ok ? (await g.json())[0] : null;
  if (row && row.hieukenh_access === true) return { ok: true };
  const ref = prof && prof.ref_code && /^[A-Za-z0-9]+$/.test(prof.ref_code) ? prof.ref_code : '';
  if (ref) {
    for (const rule of PAID_RULES) {
      // dấu * là ký tự đại diện của ilike, chịu được việc ngân hàng đổi khoảng trắng/chèn chữ vào nội dung CK
      const pattern = encodeURIComponent('*' + rule.flag + '*' + ref + '*');
      const pay = await supabaseAdmin(`sepay_transactions?content=ilike.${pattern}&transfer_amount=in.(${rule.amounts.join(',')})&select=id&limit=1`);
      const rows = pay.ok ? await pay.json() : [];
      if (rows.length) return { ok: true };
    }
  }
  return { ok: false, ref };
}

// Mã cập nhật bộ kit (Quỳnh 10/12: bộ kit tự cập nhật, học viên khỏi tải lại). Suy từ user.id bằng HMAC nên không
// phải thêm cột trong CSDL. Mã chỉ dùng để tải bộ kit; api/hieukenh-media.js vẫn kiểm lại quyền mua mỗi lần.
function maKit(userId) {
  const k = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!k) return '';
  return userId + '.' + require('crypto').createHmac('sha256', k).update('kit-cap-nhat:' + userId).digest('hex').slice(0, 32);
}

const handler = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'Chỉ nhận POST.' }); return; }

  const user = await requireUser(req);
  if (!user) { res.status(401).json({ error: 'Bạn cần đăng nhập trang lộ trình trước khi đẩy bảng lên.' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') { res.status(400).json({ error: 'Dữ liệu gửi lên không đọc được.' }); return; }

  const acc = await checkAccess(user);
  if (!acc.ok) {
    res.status(403).json({
      error: 'Bộ kit nằm trong chương trình Huấn Luyện 1:1 và tự mở khi hệ thống nhận được học phí. Nếu chưa đăng ký 1:1 bạn có thể mua riêng bộ kit. Đã chuyển khoản mà vẫn thấy lỗi này thì nhắn Zalo để được kiểm tra.',
      reason: 'chua-cap-quyen',
      mua_rieng: acc.ref
        ? { gia: KIT_PRICE, noi_dung: 'SEVQR KIT ' + acc.ref, ...PAYMENT_BANK }
        : null,
    });
    return;
  }

  // Trang luôn gửi kèm slug đang xem (03/12: admin mở trang chị Hạnh, bấm trên trang thì lịch chị Hạnh bị lưu đè vào trang của Quỳnh).
  // Slug là trang của chính người gửi thì đi đường thường; slug của người khác thì chỉ admin được ghi, ghi vào đúng học viên đó.
  // Admin sửa hộ trang của học viên (Quỳnh 03/12: "sửa luôn lịch tuần của chị Hạnh" khi không vào được máy học viên).
  // Chỉ admin; ghi vào user của slug đó, không tạo trang mới, không đổi tên trang.
  let target = user, siteHo = null;
  if (body.slug) {
    const email = String(user.email || '').toLowerCase();
    let laAdmin = OWNER_EMAILS.includes(email);
    if (!laAdmin) { const ra = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=role`); const pa = (ra.ok ? await ra.json() : [])[0]; laAdmin = !!(pa && pa.role === 'admin'); }
    const rs = await supabaseAdmin(`hieukenh_sites?slug=eq.${encodeURIComponent(String(body.slug))}&select=user_id,slug,ten`);
    siteHo = rs.ok ? (await rs.json())[0] : null;
    if (!siteHo) { res.status(404).json({ error: 'Không tìm thấy trang học viên này.' }); return; }
    if (siteHo.user_id === user.id) siteHo = null; // trang của chính mình: đi đường thường
    else { if (!laAdmin) { res.status(403).json({ error: 'Chỉ admin mới sửa hộ trang học viên.' }); return; } target = { id: siteHo.user_id }; }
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
    // Admin sửa hộ thì đóng dấu giờ vào bảng (Quỳnh 21/12: "tự cập nhật lên bộ kit của chị Chi"): Claude bên máy học viên
    // đầu mỗi lệnh đọc dấu này, thấy mới hơn lần đồng bộ trước thì chép phần chị sửa trên trang về máy, khỏi dán câu lệnh.
    if (siteHo) data.sua_ho = { luc: new Date().toISOString() };
    rows.push({ user_id: target.id, page_key: k, data, updated_at: new Date().toISOString() });
  }
  if (total > MAX_TOTAL_BYTES) { res.status(413).json({ error: 'Tổng dữ liệu gửi lên quá lớn.' }); return; }

  if (siteHo) {
    const upH = await supabaseAdmin('hieukenh_pages?on_conflict=user_id,page_key', { method: 'POST', body: JSON.stringify(rows), prefer: 'resolution=merge-duplicates,return=minimal' });
    if (!upH.ok) { res.status(500).json({ error: 'Không lưu được bảng lên máy chủ. Thử lại giúp mình.' }); return; }
    res.status(200).json({ ok: true, slug: siteHo.slug, url: SITE_ORIGIN + siteHo.slug + '/', saved: keys, sua_ho: true });
    return;
  }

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

  res.status(200).json({ ok: true, slug: site.slug, url: SITE_ORIGIN + site.slug + '/', saved: keys, ma_cap_nhat: maKit(user.id) });
};
module.exports = handler;
// dùng chung cho api/hieukenh-media.js (tải ảnh/video bài đăng), để quyền đọc ghi file khớp đúng quyền đẩy bảng
module.exports.checkAccess = checkAccess;
module.exports.maKit = maKit;
module.exports.KIT_PRICE = KIT_PRICE;
module.exports.KIT_AMOUNTS = KIT_AMOUNTS;
module.exports.PAYMENT_BANK = PAYMENT_BANK;
