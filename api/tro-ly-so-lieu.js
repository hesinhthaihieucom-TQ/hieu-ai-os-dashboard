// Số liệu cho Trợ lý kiểm soát (bản tin mỗi sáng của chị Quỳnh, chạy trên máy chị). CHỈ ĐỌC, chỉ trả CON SỐ:
// không tên, Zalo, email, mã chuyển khoản — lỡ lộ khoá thì cũng không lộ khách.
// Khoá ngẫu nhiên 256 bit nằm trên máy chị; ở đây chỉ giữ mã băm nên để trong repo được, khỏi thêm biến trên Vercel.
// Đổi khoá = đổi KHOA_BAM.
const crypto = require('crypto');
const { supabaseAdmin } = require('./_lib/supabase-admin');

const KHOA_BAM = '2fa7d46ad0ecc5251720185bab30e686c0cc7da60ba55467b98ae7a9be38f207';
const TRAN = 1000;

const dungKhoa = (khoa) => crypto.timingSafeEqual(
  crypto.createHash('sha256').update(khoa).digest(),
  Buffer.from(KHOA_BAM, 'hex'),
);

// 0h giờ Việt Nam của (hôm nay - (soNgay - 1)), trả về dạng ISO để lọc created_at.
function tuLuc(soNgay, bayGio = Date.now()) {
  const LECH = 7 * 3600000;
  const dauNgayVN = Math.floor((bayGio + LECH) / 86400000) * 86400000 - LECH;
  return new Date(dauNgayVN - (soNgay - 1) * 86400000).toISOString();
}

async function doc(path) {
  const r = await supabaseAdmin(`${path}&order=created_at.desc&limit=${TRAN}`);
  if (!r.ok) throw new Error(`${path.split('?')[0]}: ${r.status}`);
  return r.json();
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.status(405).json({ ok: false }); return; }
  if (!dungKhoa(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''))) { res.status(401).json({ ok: false }); return; }

  const soNgay = Math.min(31, Math.max(1, parseInt(req.query && req.query.days, 10) || 2));
  const tu = tuLuc(soNgay);
  try {
    const [dangKy, giaoDich] = await Promise.all([
      doc(`xay_kenh_buoi_dang_ky?created_at=gte.${tu}&select=status,src`),
      doc(`sepay_transactions?created_at=gte.${tu}&select=status,transfer_amount`),
    ]);
    const nguon = {};
    for (const d of dangKy) { const k = String(d.src || 'không rõ').slice(0, 40); nguon[k] = (nguon[k] || 0) + 1; }
    const khop = giaoDich.filter((g) => g.status === 'matched');
    res.status(200).json({
      ok: true,
      tu,
      so_ngay: soNgay,
      zoom: { dang_ky: dangKy.length, da_chuyen_khoan: dangKy.filter((d) => d.status === 'da_thanh_toan').length, theo_nguon: nguon },
      chuyen_khoan: {
        khop: khop.length,
        tien_khop: khop.reduce((s, g) => s + Number(g.transfer_amount || 0), 0),
        chua_khop: giaoDich.filter((g) => String(g.status).startsWith('unmatched')).length,
      },
      bi_cat: dangKy.length === TRAN || giaoDich.length === TRAN,
    });
  } catch (e) {
    console.error('tro-ly-so-lieu', e.message);
    res.status(502).json({ ok: false });
  }
};
module.exports.tuLuc = tuLuc;
