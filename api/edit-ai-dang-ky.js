// Ladipage edit-video-ai/lp/ gọi khi khách bấm "lấy mã QR": lưu họ tên + SĐT + email để sau khi họ chuyển khoản hệ thống TỰ GỬI email
// link học (api/_lib/edit-ai-email.js). Lỗi (bảng chưa tạo, mạng...) KHÔNG bao giờ chặn khách thanh toán: luôn trả 200 và chỉ ghi cờ saved.
const { supabaseAdmin } = require('./_lib/supabase-admin');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  const b = req.body || {};
  const name = String(b.name || '').trim().slice(0, 120);
  const phone = String(b.phone || '').replace(/[\s.\-]/g, '');
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200);
  if (!name || !/^0\d{9}$/.test(phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ ok: false, error: 'Thông tin chưa hợp lệ.' }); return; }
  let saved = false;
  try {
    // Cùng SĐT đăng ký lại thì cập nhật tên/email, KHÔNG xoá cờ đã gửi email (merge-duplicates chỉ ghi đè các cột được gửi lên).
    const r = await supabaseAdmin('edit_ai_dang_ky?on_conflict=phone', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: JSON.stringify({ name, phone, email }),
    });
    saved = r.ok;
  } catch (e) { /* bỏ qua */ }
  res.status(200).json({ ok: true, saved });
};
