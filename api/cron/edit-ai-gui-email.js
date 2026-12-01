// Cron (vercel.json, mỗi 15 phút): lưới an toàn gửi email chào mừng khoá Edit Video AI cho người đã trả phí mà chưa được gửi
// (vd khách đóng trang ngay sau khi chuyển khoản nên trang không kịp kích hoạt gửi). Chỉ quét đăng ký 30 ngày gần nhất.
const { supabaseAdmin } = require('../_lib/supabase-admin');
const { sendEditAiWelcomeIfDue } = require('../_lib/edit-ai-email');

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers['authorization'] || '';
    if (auth !== `Bearer ${secret}`) { res.status(401).json({ error: 'unauthorized' }); return; }
  }
  if (!process.env.RESEND_API_KEY) { res.status(200).json({ ok: false, reason: 'RESEND_API_KEY chưa cấu hình.' }); return; }
  try {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const q = await supabaseAdmin(`edit_ai_dang_ky?email_sent_at=is.null&created_at=gte.${encodeURIComponent(since)}&select=phone&limit=100`);
    if (!q.ok) { res.status(200).json({ ok: false, reason: 'không đọc được bảng edit_ai_dang_ky (đã chạy supabase/schema_edit_video_ai.sql chưa?)' }); return; }
    const rows = await q.json();
    let sent = 0;
    for (const r of rows) { if (await sendEditAiWelcomeIfDue(r.phone, false)) sent++; }
    res.status(200).json({ ok: true, pending: rows.length, sent });
  } catch (e) { res.status(200).json({ ok: false, error: e.message }); }
};
