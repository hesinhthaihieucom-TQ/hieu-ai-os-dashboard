// Ảnh/video đi kèm bài đăng của bộ kit "Xây Kênh Viral Tự Động" (Quỳnh 03/12): học viên bấm "Tải ảnh/video" ở tab
// Bài hôm nay, file đi THẲNG từ trình duyệt lên Supabase Storage bằng link ký sẵn (video vài chục MB không qua được
// body hàm Vercel ~4.5MB, cùng cách api/dung-video-upload-url.js). Lệnh 5 trong Claude của học viên lấy link tải
// (action 'get') để tải file về máy rồi mới đăng tự động bằng Chrome, nên không cần chép file tay.
// Bucket riêng 'hieukenh-media', không public; path luôn bắt đầu bằng user.id nên chỉ chủ file (hoặc admin) lấy được.
// Bucket tự tạo ở lần tải đầu (service role gọi Storage API), không bắt chị Quỳnh chạy thêm SQL.
const { requireUser } = require('./_lib/auth');
const { supabaseAdmin, SUPABASE_URL } = require('./_lib/supabase-admin');
const { checkAccess } = require('./hieukenh-publish');

const BUCKET = 'hieukenh-media';
const KIT_PATH = 'kit/Hieu_de_Xay_Kenh.zip';
const EDITAI_KIT_PATH = 'kit/Hieu-Kenh-Edit-Video-AI.zip'; // công cụ khoá Edit Video bằng AI, tải lại là ghi đè (api/edit-ai-hoc.js lấy link từ đây)
const MAX_MB = 50; // gói Supabase hiện tại giới hạn 50MB mỗi file; video dài hơn thì học viên nén hoặc để trên máy

function hdr(key) { return { 'content-type': 'application/json', apikey: key, Authorization: `Bearer ${key}` }; }

async function ensureBucket(key) {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/bucket/${BUCKET}`, { headers: hdr(key) });
  if (r.ok) return;
  await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
    method: 'POST', headers: hdr(key),
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false, file_size_limit: MAX_MB * 1024 * 1024 }),
  });
}

async function isAdmin(userId) {
  const pr = await supabaseAdmin(`profiles?id=eq.${encodeURIComponent(userId)}&select=role`);
  const rows = pr.ok ? await pr.json() : [];
  return !!(rows[0] && rows[0].role === 'admin');
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'Chỉ nhận POST.' }); return; }
  const user = await requireUser(req);
  if (!user) { res.status(401).json({ error: 'Bạn cần đăng nhập trang lộ trình trước.' }); return; }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) { res.status(500).json({ error: 'Máy chủ chưa cấu hình khoá lưu trữ.' }); return; }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  body = body || {};
  try {
    // Chị Quỳnh tải file zip bộ kit lên 1 chỗ cố định, trang Bắt đầu của học viên lấy link tải từ đây (api/lo-trinh-content.js).
    // Tải lại là ghi đè, học viên luôn nhận bản mới nhất mà không phải gửi lại link Zalo.
    if (body.action === 'kit_up') {
      const laQuynh = String(user.email || '').toLowerCase() === 'ruby.tuquynh911@gmail.com';
      if (!laQuynh && !(await isAdmin(user.id))) { res.status(403).json({ error: 'Chỉ admin tải bộ kit lên được.' }); return; }
      await ensureBucket(key);
      const kp = body.which === 'editai' ? EDITAI_KIT_PATH : KIT_PATH;
      const r = await fetch(`${SUPABASE_URL}/storage/v1/object/upload/sign/${BUCKET}/${kp}`, { method: 'POST', headers: Object.assign(hdr(key), { 'x-upsert': 'true' }), body: '{}' });
      if (!r.ok) { res.status(500).json({ error: 'Chưa tạo được link tải lên.' }); return; }
      const d = await r.json();
      res.status(200).json({ uploadUrl: `${SUPABASE_URL}/storage/v1${d.url}`, path: kp });
      return;
    }
    if (body.action === 'sign') {
      const acc = await checkAccess(user);
      if (!acc.ok) { res.status(403).json({ error: 'Tài khoản chưa mở bộ kit nên chưa tải file lên được.' }); return; }
      const size = +body.size || 0;
      if (size > MAX_MB * 1024 * 1024) { res.status(413).json({ error: `File ${Math.round(size / 1048576)}MB, quá ${MAX_MB}MB. Nén video nhỏ lại (CapCut xuất 720p) rồi tải lại.` }); return; }
      const ngay = /^\d{4}-\d{2}-\d{2}$/.test(body.ngay || '') ? body.ngay : 'khac';
      const safe = String(body.ten || 'file').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80) || 'file';
      const path = `${user.id}/${ngay}/${Date.now()}-${safe}`;
      await ensureBucket(key);
      const r = await fetch(`${SUPABASE_URL}/storage/v1/object/upload/sign/${BUCKET}/${path}`, { method: 'POST', headers: hdr(key), body: '{}' });
      if (!r.ok) { res.status(500).json({ error: 'Chưa tạo được link tải lên, thử lại giúp mình.' }); return; }
      const d = await r.json();
      res.status(200).json({ uploadUrl: `${SUPABASE_URL}/storage/v1${d.url}`, path });
      return;
    }
    if (body.action === 'get' || body.action === 'xoa') {
      const paths = (Array.isArray(body.paths) ? body.paths : []).filter(p => typeof p === 'string' && !p.includes('..')).slice(0, 40);
      if (!paths.length) { res.status(400).json({ error: 'Thiếu file.' }); return; }
      if (paths.some(p => !p.startsWith(`${user.id}/`)) && !(await isAdmin(user.id))) { res.status(403).json({ error: 'Không có quyền với file này.' }); return; }
      if (body.action === 'xoa') {
        await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}`, { method: 'DELETE', headers: hdr(key), body: JSON.stringify({ prefixes: paths }) });
        res.status(200).json({ ok: true });
        return;
      }
      const r = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${BUCKET}`, { method: 'POST', headers: hdr(key), body: JSON.stringify({ expiresIn: 3600, paths }) });
      const d = r.ok ? await r.json() : [];
      res.status(200).json({ files: d.map(x => ({ path: x.path, url: x.signedURL ? `${SUPABASE_URL}/storage/v1${x.signedURL}` : null, error: x.error || null })) });
      return;
    }
    res.status(400).json({ error: 'Thiếu action (sign, get, xoa).' });
  } catch (e) {
    res.status(500).json({ error: 'Có lỗi xảy ra, thử lại giúp mình.' });
  }
};
