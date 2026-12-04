// Ladipage "Bộ Kit Xây Kênh Tự Động" (xay-kenh/he-thong-tu-dong/) — dò khách đã chuyển khoản chưa. Cùng pattern api/hl11-status.js:
// tìm thẳng sepay_transactions theo nội dung "SEVQR KIT <ref_code>" + đúng giá bộ kit, không đụng AMOUNT_TO_DAYS ở
// sepay-webhook.js. Quyền vào trang Lộ trình/ghi bài do api/hieukenh-publish.js (PAID_RULES, cờ KIT) tự mở theo cùng
// dữ liệu này, nên ở đây chỉ báo "đã trả" để ladipage hiện link, không PATCH profiles.
const { supabaseAdmin } = require('./_lib/supabase-admin');
const { KIT_AMOUNTS } = require('./hieukenh-publish');

module.exports = async (req, res) => {
  const refCode = (req.method === 'GET' ? req.query.ref_code : (req.body || {}).ref_code) || '';
  if (!refCode || !/^[A-Za-z0-9]+$/.test(refCode)) { res.status(400).json({ error: 'Thiếu mã đối chiếu.' }); return; }
  const pattern = encodeURIComponent('*KIT*' + refCode + '*');
  const r = await supabaseAdmin(`sepay_transactions?content=ilike.${pattern}&transfer_amount=in.(${KIT_AMOUNTS.join(',')})&select=id&limit=1`);
  const rows = r.ok ? await r.json() : [];
  res.status(200).json({ ok: true, paid: rows.length > 0 });
};
