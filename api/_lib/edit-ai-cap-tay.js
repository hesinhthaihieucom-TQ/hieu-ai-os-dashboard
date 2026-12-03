// Khoá "Làm Chủ Edit Video Bằng AI": danh sách sđt được chị Quỳnh CẤP TAY (tặng kèm bộ kit, học viên 1:1...) mà không chuyển khoản.
// Lưu ở bảng edit_ai_cap_tay (supabase/schema_edit_video_ai.sql), KHÔNG để sđt trong mã nguồn vì kho mã công khai.
// Bảng chưa tạo thì coi như không ai được cấp tay, không làm hỏng đường kiểm tra chuyển khoản.
const { supabaseAdmin } = require('./supabase-admin');

async function duocCapTay(phone) {
  try {
    const r = await supabaseAdmin(`edit_ai_cap_tay?phone=eq.${encodeURIComponent(phone)}&select=phone&limit=1`);
    return r.ok ? (await r.json()).length > 0 : false;
  } catch (e) { return false; }
}

module.exports = { duocCapTay };
