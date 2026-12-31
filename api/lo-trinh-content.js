// Khoá "Lộ trình 90 ngày xây kênh" (nằm trong khoá Huấn Luyện 1:1) — CHỈ trả nội dung cho học viên đã đăng ký.
// Nội dung (data.js, frames.js, guides.js) cất trong api/_lib/lotrinh/ và chỉ được gửi về sau khi xác minh,
// không còn nằm ở file tĩnh ai cũng tải được. Link riêng từng học viên: /lotrinh90ngay/<slug>/.
//
// Được vào khi: (1) slug nằm trong danh sách STUDENTS bên dưới, VÀ (2) tài khoản đăng nhập thuộc 1 trong:
//   - admin (profiles.role = 'admin'),
//   - đã đóng khoá Huấn Luyện 1:1 (sepay_transactions nội dung *HL11*<ref_code>*, đúng 1 trong 3 mức 5.900.000đ / 7.900.000đ / 8.900.000đ,
//     cùng cách api/hl11-status.js kiểm tra),
//   - được cấp tay: profiles.hl11_access = true (cần chạy supabase/schema_lo_trinh_kenh.sql để có cột này),
//   - email nằm trong biến môi trường Vercel LOTRINH_EMAILS (cách nhau dấu phẩy).
// MỖI HỌC VIÊN CÓ BỘ NỘI DUNG RIÊNG (Quỳnh 06/12: "từ giờ mọi học viên đều tách riêng"): api/_lib/lotrinh/hoc-vien/<thư mục>/{data,frames,guides}.js.
// Sửa lộ trình của ai thì chỉ sửa trong thư mục người đó, không ảnh hưởng người khác.
// Thêm học viên mới = copy thư mục của 1 học viên có sẵn sang tên mới + thêm 1 dòng vào STUDENTS (slug không dấu, chữ thường, nối bằng dấu gạch ngang).
const fs = require('fs');
const path = require('path');
const { requireUser } = require('./_lib/auth');
const { supabaseAdmin } = require('./_lib/supabase-admin');

// slug -> [tên hiển thị, thư mục nội dung riêng trong api/_lib/lotrinh/hoc-vien/]
const STUDENTS = {
  'kim-hanh': ['Kim Hạnh', 'kim-hanh'],
  'hanh': ['Kim Hạnh', 'kim-hanh'], // link ngắn, đường dẫn mới để Zalo/Facebook đọc lại ảnh xem trước
};
const OWNER_EMAILS = ['ruby.tuquynh911@gmail.com', 'hackhoai061@gmail.com']; // email Quỳnh + email học viên Kim Hạnh (được vào Lộ trình 90 ngày)
const AMOUNTS = [5900000, 6320000, 6900000, 7900000, 8900000];
const FILES = ['data.js', 'frames.js', 'guides.js'];

// Học viên của bộ kit "Hiểu để Xây Kênh": trang riêng do bộ kit tự tạo (api/hieukenh-publish.js), KHÔNG nằm trong STUDENTS.
// Chỉ chủ trang và admin xem được. Admin ở đây = email chị Quỳnh hoặc profiles.role='admin'. KHÔNG dùng OWNER_EMAILS
// ở trên làm admin, vì danh sách đó có cả email học viên 1:1 (Hạnh) và sẽ cho họ xem trang của người khác.
const KIT_ADMIN_EMAILS = ['ruby.tuquynh911@gmail.com'];
// Trang mẫu cho khách chưa mua xem thử (Quỳnh 04/12: "cho xem tự do, không sửa được thôi"): ai có link cũng xem được, KHÔNG cần đăng nhập.
// Chỉ ĐỌC: máy chủ không gửi kèm link tải bộ kit, bộ công cụ, bảng "bo-link" (link aff riêng), và mọi API ghi
// (hieukenh-publish / hieukenh-media) vẫn đòi đúng chủ trang nên người lạ không sửa được dù có mở devtools.
const DEMO_SLUGS = ['tu-quynh'];
const DEMO_HIDE_PAGES = [];
// Bảng bo-link hiện cho khách xem thử để thấy tính năng tự gắn link aff (Quỳnh 04/12), nhưng link thật bị cắt khỏi dữ liệu trước khi gửi:
// khách thấy tên món, hoa hồng, câu mời; link riêng (kể cả link nằm trong câu mời) thay bằng chữ, đối thủ không chép được.
const URL_RE = /https?:\/\/[^\s)\]]+/gi;
function anLinkDemo(data) {
  if (!data || !Array.isArray(data.sp)) return data;
  const strip = (t) => typeof t === 'string' ? t.replace(URL_RE, '[link riêng của bạn]') : t;
  const sp = data.sp.map(x => Object.assign({}, x, { an_link: !!(x.link || (x.links || []).length), link: '', links: [], moi: strip(x.moi), ghi: strip(x.ghi) }));
  return Object.assign({}, data, { sp, mac_dinh: strip(data.mac_dinh) });
}
// Link tải bộ kit đặt trong biến Vercel HIEUKENH_KIT_URL (kho mã công khai, bộ kit là sản phẩm trả phí). Chưa đặt thì trang
// bảo học viên nhắn Zalo để nhận.
const KIT_DL = process.env.HIEUKENH_KIT_URL || '';
const KIT_ZALO = 'https://zalo.me/0866849193';
const { checkAccess, KIT_PRICE, PAYMENT_BANK } = require('./hieukenh-publish');
const { SUPABASE_URL } = require('./_lib/supabase-admin');
const { congCu } = require('./_lib/lotrinh/cong-cu');
// Không đặt biến thì lấy file zip chị Quỳnh đã tải lên kho riêng (api/hieukenh-media.js action kit_up), link ký 1 ngày
async function kitLink() {
  if (KIT_DL) return KIT_DL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return '';
  try {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/hieukenh-media/kit/Hieu_de_Xay_Kenh.zip`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: key, Authorization: `Bearer ${key}` }, body: JSON.stringify({ expiresIn: 86400 }) });
    if (!r.ok) return '';
    const d = await r.json();
    return d && d.signedURL ? `${SUPABASE_URL}/storage/v1${d.signedURL}&download=Hieu_de_Xay_Kenh.zip` : '';
  } catch (e) { return ''; }
}

async function serveDemo(res, slug) {
  const sr = await supabaseAdmin(`hieukenh_sites?slug=eq.${encodeURIComponent(slug)}&select=user_id,ten`);
  const site = sr.ok ? (await sr.json())[0] : null;
  if (!site) { res.status(200).json({ ok: true, access: false, reason: 'link' }); return; }
  const pr = await supabaseAdmin(`hieukenh_pages?user_id=eq.${encodeURIComponent(site.user_id)}&select=page_key,data,updated_at`);
  const rows = pr.ok ? await pr.json() : [];
  const pages = {};
  rows.forEach(r => { if (!DEMO_HIDE_PAGES.includes(r.page_key)) pages[r.page_key] = { data: r.page_key === 'bo-link' ? anLinkDemo(r.data) : r.data, updated_at: r.updated_at }; });
  res.status(200).json({ ok: true, access: true, mode: 'kit', demo: true, name: site.ten, pages, kitUrl: '', zalo: KIT_ZALO, congcu: null });
}

async function serveKit(res, user, slug, req) {
  const email = String(user.email || '').toLowerCase();
  let isAdmin = KIT_ADMIN_EMAILS.includes(email);
  if (!isAdmin) {
    const pr = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=role`);
    const prof = pr.ok ? (await pr.json())[0] : null;
    isAdmin = !!(prof && prof.role === 'admin');
  }
  // Admin xem danh sách trang học viên bộ kit (để mở đúng trang khi học viên báo lỗi)
  if (isAdmin && String((req && req.query && req.query.ds) || '') === '1') {
    const all = await supabaseAdmin('hieukenh_sites?select=slug,ten,created_at&order=created_at.desc&limit=200');
    res.status(200).json({ ok: true, access: false, reason: 'ds', ds: all.ok ? await all.json() : [] }); return;
  }
  if (!slug) {
    // vào /lotrinh90ngay/ không kèm tên: nếu đã có trang riêng thì chuyển tới đúng trang đó
    const mine = await supabaseAdmin(`hieukenh_sites?user_id=eq.${encodeURIComponent(user.id)}&select=slug`);
    const row = mine.ok ? (await mine.json())[0] : null;
    if (row) { res.status(200).json({ ok: true, access: true, mode: 'redirect', slug: row.slug }); return; }
    // Người vừa mua bộ kit, chưa chạy lệnh nào nên chưa có trang riêng: vẫn cho vào, hiện tab "Bắt đầu" hướng dẫn cài
    // (Quỳnh 03/12: mua xong là có tài khoản vào trang này ngay, tự cài theo hướng dẫn giống khoá Edit Video AI)
    const acc = isAdmin ? { ok: true } : await checkAccess(user);
    if (acc && acc.ok) {
      const nr = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(user.id)}&select=full_name`);
      const np = nr.ok ? (await nr.json())[0] : null;
      const ten = (np && np.full_name) || String(user.email || '').split('@')[0];
      res.status(200).json({ ok: true, access: true, mode: 'kit', name: ten, pages: {}, kitUrl: await kitLink(), zalo: KIT_ZALO, congcu: congCu() }); return;
    }
    // Chưa mua: đưa luôn thông tin chuyển khoản mua bộ kit (mã riêng theo ref_code), chuyển xong SePay ghi nhận là tự mở
    const ref = acc && acc.ref;
    res.status(200).json({ ok: true, access: false, reason: 'chua-mua', mua_rieng: ref ? Object.assign({ gia: KIT_PRICE, noi_dung: 'SEVQR KIT ' + ref }, PAYMENT_BANK) : null }); return;
  }
  const sr = await supabaseAdmin(`hieukenh_sites?slug=eq.${encodeURIComponent(slug)}&select=user_id,ten`);
  const site = sr.ok ? (await sr.json())[0] : null;
  if (!site) { res.status(200).json({ ok: true, access: false, reason: 'link' }); return; }
  if (site.user_id !== user.id && !isAdmin) {
    if (DEMO_SLUGS.includes(slug)) { await serveDemo(res, slug); return; } // đăng nhập bằng tài khoản khác vẫn xem được bản mẫu, chỉ đọc
    res.status(200).json({ ok: true, access: false, reason: 'khong-phai-cua-ban' }); return;
  }
  const pr = await supabaseAdmin(`hieukenh_pages?user_id=eq.${encodeURIComponent(site.user_id)}&select=page_key,data,updated_at`);
  const rows = pr.ok ? await pr.json() : [];
  const pages = {};
  rows.forEach(r => { pages[r.page_key] = { data: r.data, updated_at: r.updated_at }; });
  res.status(200).json({ ok: true, access: true, mode: 'kit', name: site.ten, pages, kitUrl: await kitLink(), zalo: KIT_ZALO, congcu: congCu() });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const slug = String((req.method === 'GET' ? req.query.slug : (req.body || {}).slug) || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  // ?demo=1: chủ trang tự xem đúng giao diện khách thấy (đang đăng nhập thì mặc định hiện bản đầy đủ nên không tự thấy được)
  if (DEMO_SLUGS.includes(slug) && String(req.query.demo || '') === '1') { await serveDemo(res, slug); return; }
  const user = await requireUser(req);
  if (!user && DEMO_SLUGS.includes(slug)) { await serveDemo(res, slug); return; }
  if (!user) { res.status(401).json({ error: 'Bạn cần đăng nhập.' }); return; }

  const stu = STUDENTS[slug];
  const name = stu && stu[0];
  if (!stu) { await serveKit(res, user, slug, req); return; }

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

  const dir = path.join(__dirname, '_lib', 'lotrinh', 'hoc-vien', stu[1]);
  const js = FILES.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;\n');
  res.status(200).json({ ok: true, access: true, name, js });
};

// Cho api/lo-trinh-admin.js đọc danh sách học viên 1:1 (chị Quỳnh mở lộ trình từng người ở /lotrinh90ngay/quan-tri.html), không phải chép lại danh sách ở 2 chỗ.
module.exports.STUDENTS = STUDENTS;
