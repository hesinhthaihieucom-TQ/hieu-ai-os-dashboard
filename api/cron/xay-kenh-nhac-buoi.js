// Cron (vercel.json, chạy mỗi 15 phút): (1) gửi email NHẮC tham gia buổi Zoom xay-kenh/ cho mọi người đã đăng ký buổi (đăng ký miễn phí hoặc đã chuyển 79K).
// Ba mốc: 8h sáng hôm buổi, 1 tiếng trước, 15 phút trước (xem reminderPlan() trong api/_lib/xay-kenh-buoi.js), mỗi mốc 1 lần/người.
// Cần cột nhac_da_gui trong bảng xay_kenh_buoi_dang_ky (đã thêm vào supabase/schema_xay_kenh_leads.sql) — chưa chạy SQL thì
// cron trả báo lỗi rõ ràng và KHÔNG gửi gì (tránh gửi trùng khi không đánh dấu được).
const { supabaseAdmin } = require('../_lib/supabase-admin');
const { sendEmail, escHtml } = require('../_lib/send-email');
const { BUOI, reminderPlan, reminderEmail, unpaidPlan, unpaidReminderEmail } = require('../_lib/xay-kenh-buoi');

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers['authorization'] || '';
    if (auth !== `Bearer ${secret}`) { res.status(401).json({ error: 'unauthorized' }); return; }
  }
  if (!process.env.RESEND_API_KEY) { res.status(200).json({ ok: false, reason: 'RESEND_API_KEY chưa cấu hình, không gửi được email.' }); return; }

  const now = Date.now();
  const start = new Date(BUOI.startIso).getTime();
  if (now >= start) { res.status(200).json({ ok: true, sent: 0, reason: 'buổi đã bắt đầu' }); return; }
  // Chỉ chạy trong ngày buổi (sớm hơn thì chưa tới mốc nào; tiết kiệm 1 truy vấn).
  const steps = reminderPlan().filter(s => now >= s.at && now < s.at + 90 * 60000 && now < start);
  const ckSteps = unpaidPlan().filter(s => now >= s.at && now < s.at + 90 * 60000 && now < start);
  if (!steps.length && !ckSteps.length) { res.status(200).json({ ok: true, sent: 0, reason: 'chưa tới mốc nhắc nào' }); return; }

  try {
    const q = await supabaseAdmin(
      `xay_kenh_buoi_dang_ky?status=in.(da_thanh_toan,mien_phi)&email=not.is.null&created_at=gte.${encodeURIComponent(BUOI.registeredFromIso)}&select=id,name,email,created_at,nhac_da_gui`
    );
    if (!q.ok) {
      const t = await q.text().catch(() => '');
      res.status(200).json({ ok: false, reason: 'không đọc được danh sách (đã chạy SQL cột nhac_da_gui chưa?)', detail: t.slice(0, 200) });
      return;
    }
    const rows = await q.json();
    let sent = 0, failed = 0;
    for (const r of rows) {
      const done = String(r.nhac_da_gui || '').split(',').filter(Boolean);
      const created = new Date(r.created_at).getTime();
      for (const step of steps) {
        // Không nhắc mốc đã qua TRƯỚC khi người này đăng ký (họ vừa nhận email chào mừng kèm link Zoom rồi).
        if (done.includes(step.key) || created > step.at) continue;
        const mail = reminderEmail(step, r.name, escHtml);
        const out = await sendEmail({ to: r.email, subject: mail.subject, html: mail.html, fromName: BUOI.brand });
        if (out && out.ok) {
          done.push(step.key); sent++;
          await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: done.join(',') }) });
        } else { failed++; }
      }
    }
    // Người đăng ký mà CHƯA chuyển 79K: nhắc chuyển khoản (kích chốt), mỗi mốc 1 lần/người.
    if (ckSteps.length) {
      const qu = await supabaseAdmin(
        `xay_kenh_buoi_dang_ky?status=eq.cho_thanh_toan&email=not.is.null&created_at=gte.${encodeURIComponent(BUOI.registeredFromIso)}&select=id,name,email,ref,created_at,nhac_da_gui`
      );
      if (qu.ok) {
        for (const r of await qu.json()) {
          const done = String(r.nhac_da_gui || '').split(',').filter(Boolean);
          const created = new Date(r.created_at).getTime();
          for (const step of ckSteps) {
            if (done.includes(step.key) || created > step.at) continue;
            const mail = unpaidReminderEmail(step, r.name, r.ref, escHtml);
            const out = await sendEmail({ to: r.email, subject: mail.subject, html: mail.html, fromName: BUOI.brand });
            if (out && out.ok) {
              done.push(step.key); sent++;
              await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: done.join(',') }) });
            } else { failed++; }
          }
        }
      }
    }
    res.status(200).json({ ok: true, sent, failed, registrants: rows.length });
  } catch (e) {
    res.status(200).json({ ok: false, error: e.message });
  }
};
