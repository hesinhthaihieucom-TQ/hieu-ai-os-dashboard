// Cron (vercel.json, chạy mỗi 15 phút): (1) gửi email NHẮC tham gia buổi Zoom xay-kenh/ cho mọi người đã đăng ký buổi (đã chuyển 79K, đăng ký miễn phí, hoặc chưa chuyển nhưng vẫn vào Zoom; người chưa chuyển nhận thêm lời mời gói quà).
// Ba mốc: 8h sáng hôm buổi, 1 tiếng trước, 15 phút trước (xem reminderPlan() trong api/_lib/xay-kenh-buoi.js), mỗi mốc 1 lần/người.
// Cần cột nhac_da_gui trong bảng xay_kenh_buoi_dang_ky (đã thêm vào supabase/schema_xay_kenh_leads.sql) — chưa chạy SQL thì
// cron trả báo lỗi rõ ràng và KHÔNG gửi gì (tránh gửi trùng khi không đánh dấu được).
const { supabaseAdmin } = require('../_lib/supabase-admin');
const { sendEmail, escHtml } = require('../_lib/send-email');
const { BUOI, RESCHEDULE, rescheduleEmail, reminderPlan, reminderEmail, giftUpsellBlock, unpaidWelcomeEmailHtml, tieuDeChao } = require('../_lib/xay-kenh-buoi');
const { sendInvites } = require('../_lib/xay-kenh-moi-lai');
const { sendNoViewReminders } = require('../_lib/kenh-no-view');
const { sendSauBuoi, sendThuTuan } = require('../_lib/xay-kenh-thu');

async function guiNhacToi0101(now) {
  if (now < Date.parse('2027-01-01T18:29:00+07:00') || now >= Date.parse('2027-01-01T19:25:00+07:00')) return {};
  const KEY = 'nhac-toi-2027-01-01';
  const q = await supabaseAdmin(
    `xay_kenh_buoi_dang_ky?status=in.(da_thanh_toan,mien_phi,cho_thanh_toan)&email=not.is.null&created_at=gte.${encodeURIComponent('2027-01-01T00:00:00+07:00')}&select=id,name,email,nhac_da_gui&order=created_at.asc&limit=100`
  );
  if (!q.ok) return { loi: 'khong doc duoc danh sach' };
  let sent = 0, failed = 0;
  for (const r of await q.json()) {
    const done = String(r.nhac_da_gui || '').split(',').filter(Boolean);
    if (done.includes(KEY)) continue;
    const out = await sendEmail({
      to: r.email, fromName: BUOI.brand,
      subject: '1 tiếng nữa Quỳnh soi kênh. Link Zoom đây ạ',
      html: `<p>Chào ${escHtml(r.name)},</p><p>Còn 1 tiếng nữa, <b>19h30 tối nay</b> Quỳnh soi kênh, khai kênh đầu năm.</p><p>👉 Vào phòng Zoom:<br><a href="${BUOI.zoomUrl}">${BUOI.zoomUrl}</a></p><p>Bạn mở sẵn trang Facebook của mình để Quỳnh soi nhé.<br>Quỳnh soi lần lượt theo thứ tự đăng ký.</p><p>Hẹn gặp bạn,<br>Tú Quỳnh</p>`,
    });
    if (out && out.ok) {
      sent++; done.push(KEY);
      const p = await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: done.join(',') }) });
      if (!p.ok) break; // không đánh dấu được thì dừng, tránh lần chạy sau gửi trùng cả loạt
    } else failed++;
    await new Promise(ok => setTimeout(ok, 600)); // Resend chỉ nhận vài thư mỗi giây
  }
  return { sent, failed };
}

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers['authorization'] || '';
    if (auth !== `Bearer ${secret}`) { res.status(401).json({ error: 'unauthorized' }); return; }
  }
  if (!process.env.RESEND_API_KEY) { res.status(200).json({ ok: false, reason: 'RESEND_API_KEY chưa cấu hình, không gửi được email.' }); return; }

  const now = Date.now();
  // Đặt trước chỗ thoát sớm: thư Kênh Nổ View vẫn phải chạy sau khi buổi Zoom đã bắt đầu.
  let noView = {};
  try { noView = await sendNoViewReminders({ supabaseAdmin, sendEmail, escHtml }); }
  catch (e) { console.error('gui thu no view loi', e.message); }
  // Thư nhắc MỘT LẦN cho buổi tối 1/1 (Quỳnh duyệt lời và duyệt gửi chiều 1/1): chỉ người đăng ký trong ngày 1/1.
  // Đặt trước chỗ thoát sớm vì startIso còn là buổi 30/12 đã huỷ. Qua khung 18h30-19h25 thì tự không chạy nữa.
  let nhacToi = {};
  try { nhacToi = await guiNhacToi0101(now); }
  catch (e) { console.error('gui thu nhac toi 1/1 loi', e.message); }
  const start = new Date(BUOI.startIso).getTime();
  if (now >= start) {
    // Thư sau buổi và thư thứ Sáu (api/_lib/xay-kenh-thu.js).
    let sauBuoi = {}, thuTuan = {};
    try { sauBuoi = await sendSauBuoi({ supabaseAdmin, sendEmail, escHtml }); }
    catch (e) { console.error('gui thu sau buoi loi', e.message); }
    try { thuTuan = await sendThuTuan({ supabaseAdmin, sendEmail, escHtml }); }
    catch (e) { console.error('gui thu tuan loi', e.message); }
    res.status(200).json({ ok: true, sent: 0, reason: 'buổi đã bắt đầu', noView, nhacToi, sauBuoi, thuTuan }); return;
  }
  // Bù thư chào cho người đã đăng ký mà CHƯA chuyển 79K và chưa nhận email nào (đăng ký trước khi có thư này, Quỳnh 06/12).
  // Mỗi người 1 lần (đánh dấu 'moi' trong nhac_da_gui; đăng ký mới được đánh dấu sẵn lúc tạo nên không bị gửi trùng).
  // Tối đa 25 thư mỗi lần chạy để không quá thời gian của hàm; lần chạy 15 phút sau gửi tiếp phần còn lại.
  let sentMoi = 0;
  try {
    const qm = await supabaseAdmin(
      `xay_kenh_buoi_dang_ky?status=eq.cho_thanh_toan&email=not.is.null&created_at=gte.${encodeURIComponent(BUOI.registeredFromIso)}&select=id,name,email,ref,nhac_da_gui&order=created_at.asc&limit=200`
    );
    if (qm.ok) {
      for (const r of await qm.json()) {
        if (sentMoi >= 25) break;
        const done = String(r.nhac_da_gui || '').split(',').filter(Boolean);
        if (done.includes('moi') || !r.ref) continue;
        const out = await sendEmail({ to: r.email, fromName: BUOI.brand, subject: tieuDeChao(), html: unpaidWelcomeEmailHtml(r.name, r.ref, escHtml) });
        if (out && out.ok) {
          done.push('moi'); sentMoi++;
          await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: done.join(',') }) });
        }
      }
    }
  } catch (e) { console.error('gui thu chao chua ck loi', e.message); }
  // Thư xin lỗi dời lịch (xem RESCHEDULE): gửi hỏng thì không đánh dấu, lần chạy sau gửi lại.
  let sentDoi = 0, failedDoi = 0;
  try {
    const qd = await supabaseAdmin(
      `xay_kenh_buoi_dang_ky?status=in.(da_thanh_toan,mien_phi,cho_thanh_toan)&email=not.is.null&created_at=gte.${encodeURIComponent(BUOI.registeredFromIso)}&created_at=lt.${encodeURIComponent(RESCHEDULE.before)}&select=id,name,email,nhac_da_gui`
    );
    if (qd.ok) {
      for (const r of await qd.json()) {
        const done = String(r.nhac_da_gui || '').split(',').filter(Boolean);
        if (done.includes(RESCHEDULE.key)) continue;
        const mail = rescheduleEmail(r.name, escHtml);
        const out = await sendEmail({ to: r.email, subject: mail.subject, html: mail.html, fromName: BUOI.brand });
        if (out && out.ok) {
          done.push(RESCHEDULE.key); sentDoi++;
          await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: done.join(',') }) });
        } else { failedDoi++; console.error('gui thu doi lich loi', out && out.status, out && out.error); }
        await new Promise(ok => setTimeout(ok, 600)); // Resend chỉ nhận vài thư mỗi giây
      }
    }
  } catch (e) { console.error('gui thu doi lich loi', e.message); }
  // Mời người đăng ký các buổi trước (xem api/_lib/xay-kenh-moi-lai.js).
  let moiLai = {};
  try { moiLai = await sendInvites({ supabaseAdmin, sendEmail, escHtml }); }
  catch (e) { console.error('gui thu moi lai loi', e.message); }
  // Chung khung 9h với thư mời Zoom: lượt nào đã gửi thư mời thì thôi thư thứ Sáu, để không vượt hạn mức ngày.
  if (!moiLai.invited) {
    try { await sendThuTuan({ supabaseAdmin, sendEmail, escHtml }); }
    catch (e) { console.error('gui thu tuan loi', e.message); }
  }
  // Chỉ chạy trong ngày buổi (sớm hơn thì chưa tới mốc nào; tiết kiệm 1 truy vấn).
  const steps = reminderPlan().filter(s => now >= s.at && now < s.at + 90 * 60000 && now < start);
  if (!steps.length) { res.status(200).json({ ok: true, sent: 0, welcomeSent: sentMoi, sentDoi, failedDoi, moiLai, reason: 'chưa tới mốc nhắc nào' }); return; }

  try {
    const q = await supabaseAdmin(
      `xay_kenh_buoi_dang_ky?status=in.(da_thanh_toan,mien_phi,cho_thanh_toan)&email=not.is.null&created_at=gte.${encodeURIComponent(BUOI.registeredFromIso)}&select=id,name,email,ref,status,created_at,nhac_da_gui`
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
        // Chưa chuyển 79K vẫn được nhắc giờ vào Zoom; email chèn thêm lời mời gói quà tặng kèm (kích sale).
        if (r.status === 'cho_thanh_toan' && r.ref) mail.html = mail.html.replace(/<p>Hẹn gặp bạn,<\/p>\s*$/, giftUpsellBlock(r.ref) + '<p>Hẹn gặp bạn,</p>');
        const out = await sendEmail({ to: r.email, subject: mail.subject, html: mail.html, fromName: BUOI.brand });
        if (out && out.ok) {
          done.push(step.key); sent++;
          await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: done.join(',') }) });
        } else { failed++; }
      }
    }
    res.status(200).json({ ok: true, sent, failed, registrants: rows.length, moiLai });
  } catch (e) {
    res.status(200).json({ ok: false, error: e.message });
  }
};
