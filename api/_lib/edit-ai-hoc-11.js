// Học viên Huấn Luyện 1:1 được TẶNG khoá Edit Video AI (Quỳnh 14/12) nên vào trang học bằng tài khoản email, không cần chuyển khoản riêng.
// Cùng cách xác định học viên 1:1 như api/lo-trinh-content.js: admin, cấp tay (profiles.hl11_access), email trong biến LOTRINH_EMAILS,
// hoặc đã chuyển học phí "SEVQR HL11 <ref_code>". Không nhận chỉ email trơn vì ai biết email cũng vào được.
const { supabaseAdmin } = require('./supabase-admin');

const AMOUNTS = [5900000, 6320000, 6900000, 7900000, 8900000];

async function laHocVien11(userId, email) {
  const em = String(email || '').toLowerCase();
  if (em && String(process.env.LOTRINH_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).includes(em)) return true;
  const id = encodeURIComponent(userId);
  const profResp = await supabaseAdmin(`profiles?id=eq.${id}&select=role,ref_code`);
  const prof = (profResp.ok ? await profResp.json() : [])[0];
  if (!prof) return false;
  if (prof.role === 'admin') return true;
  // cột hl11_access có thể chưa tạo: truy vấn riêng, lỗi thì bỏ qua
  const gResp = await supabaseAdmin(`profiles?id=eq.${id}&select=hl11_access`);
  const g = gResp.ok ? (await gResp.json())[0] : null;
  if (g && g.hl11_access === true) return true;
  if (!prof.ref_code || !/^[A-Za-z0-9]+$/.test(prof.ref_code)) return false;
  const pattern = encodeURIComponent('*HL11*' + prof.ref_code + '*');
  const payResp = await supabaseAdmin(`sepay_transactions?content=ilike.${pattern}&transfer_amount=in.(${AMOUNTS.join(',')})&select=id&limit=1`);
  return payResp.ok ? (await payResp.json()).length > 0 : false;
}

module.exports = { laHocVien11 };
