// Trả nội dung khoá "Làm Chủ Edit Video Bằng AI — Hướng dẫn làm" CHỈ KHI sđt đã thanh toán (cùng cách kiểm tra với edit-ai-lp-status.js:
// sepay-webhook ghi mọi giao dịch vào sepay_transactions, nội dung CK luôn "SEVQR EDITAI <sđt>").
// OWNER_PHONES: sđt chủ khoá (Quỳnh) luôn được vào để xem/thử app, không cần chuyển khoản.
const crypto = require('crypto');
const { supabaseAdmin } = require('./_lib/supabase-admin');
const { SUPABASE_URL } = require('./_lib/supabase-admin');
const { MODULES } = require('./_lib/edit-ai-hoc-content');
const { kichBan } = require('./_lib/edit-ai-hoc-kieu');
const { duocCapTay } = require('./_lib/edit-ai-cap-tay');
// Link tải công cụ đặt trong BIẾN MÔI TRƯỜNG Vercel EDITAI_KIT_URL (không để trong mã nguồn vì kho mã công khai — ai cũng đọc được; công cụ là sản phẩm trả phí).
const KIT_URL = process.env.EDITAI_KIT_URL || '';
// Ưu tiên file zip mới nhất chị Quỳnh tải lên kho riêng (api/hieukenh-media.js kit_up which:'editai'), link ký 1 ngày; chưa có file thì dùng biến môi trường như cũ.
// Trước đây biến Vercel thắng và bị trỏ vào bản cũ, học viên không nhận được bản mới.
async function kitLink() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (key) {
    try {
      const r = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/hieukenh-media/kit/Hieu-Kenh-Edit-Video-AI.zip`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: key, Authorization: `Bearer ${key}` }, body: JSON.stringify({ expiresIn: 86400 }) });
      const d = r.ok ? await r.json() : null;
      if (d && d.signedURL) return `${SUPABASE_URL}/storage/v1${d.signedURL}&download=Hieu-Kenh-Edit-Video-AI.zip`;
    } catch (e) {}
  }
  return KIT_URL;
}

const GROUP_URL = 'https://zalo.me/g/c9y7thxlocz9b9axgw1k';
const AMOUNTS = [990000, 1290000, 1189000, 1489000]; // +199k = có thêm "hướng dẫn 1:1 + cài dùm" (2026-12-03)
const OWNER_PHONES = ['0866849193'];

// Tự cập nhật công cụ (Quỳnh 10/12): mã riêng suy từ sđt bằng HMAC, công cụ trên máy học viên dùng mã này hỏi bản mới.
function maKit(phone) {
  const k = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!k) return '';
  return phone + '.' + crypto.createHmac('sha256', k).update('editai-cap-nhat:' + phone).digest('hex').slice(0, 32);
}
async function daTra(phone) {
  if (OWNER_PHONES.includes(phone)) return true;
  const pattern = encodeURIComponent('*EDITAI*' + phone + '*');
  const resp = await supabaseAdmin(`sepay_transactions?content=ilike.${pattern}&transfer_amount=in.(${AMOUNTS.join(',')})&select=id&limit=1`);
  const rows = resp.ok ? await resp.json() : [];
  return rows.length > 0 || duocCapTay(phone);
}
async function kiemBanMoi(ma, res) {
  const m = /^(0\d{9})\.[0-9a-f]{32}$/.exec(String(ma || ''));
  const dung = m ? maKit(m[1]) : '';
  if (!dung || dung.length !== ma.length || !crypto.timingSafeEqual(Buffer.from(dung), Buffer.from(ma))) { res.status(401).json({ error: 'Mã cập nhật không đúng.' }); return; }
  if (!(await daTra(m[1]))) { res.status(403).json({ error: 'Số này chưa mua khoá.' }); return; }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const h = { 'content-type': 'application/json', apikey: key, Authorization: `Bearer ${key}` };
  const ls = await fetch(`${SUPABASE_URL}/storage/v1/object/list/hieukenh-media`, { method: 'POST', headers: h, body: JSON.stringify({ prefix: 'kit', search: 'Hieu-Kenh-Edit-Video-AI.zip' }) });
  const f = (ls.ok ? await ls.json() : []).find(x => x.name === 'Hieu-Kenh-Edit-Video-AI.zip');
  const url = await kitLink();
  if (!f || !url) { res.status(500).json({ error: 'Chưa lấy được công cụ.' }); return; }
  res.status(200).json({ ban: String(f.updated_at || ''), url });
}

module.exports = async (req, res) => {
  if (req.method === 'POST' && req.body && req.body.action === 'kit_check') {
    res.setHeader('Cache-Control', 'no-store');
    try { await kiemBanMoi(req.body.ma, res); } catch (e) { res.status(500).json({ error: 'Có lỗi xảy ra, thử lại giúp mình.' }); }
    return;
  }
  const phone = String((req.method === 'GET' ? req.query.phone : (req.body || {}).phone) || '').replace(/[\s.\-]/g, '');
  if (!/^0\d{9}$/.test(phone)) { res.status(400).json({ error: 'Số điện thoại không hợp lệ.' }); return; }
  const paid = await daTra(phone);
  res.setHeader('Cache-Control', 'no-store');
  if (!paid) { res.status(200).json({ ok: true, paid: false }); return; }
  // Chủ khoá thấy thêm kịch bản quay video hướng dẫn ở từng bài.
  const modules = OWNER_PHONES.includes(phone) ? MODULES.map(m => ({ ...m, lessons: m.lessons.map(l => ({ ...l, quay: kichBan(l) })) })) : MODULES;
  res.status(200).json({ ok: true, paid: true, modules, kitUrl: await kitLink(), maCapNhat: maKit(phone), group: GROUP_URL });
};
