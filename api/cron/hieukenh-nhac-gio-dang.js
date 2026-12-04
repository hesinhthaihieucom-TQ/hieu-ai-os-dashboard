// Cron (vercel.json, mỗi 15 phút): đẩy thông báo "sắp đến giờ đăng" cho học viên Hiểu Kênh đã bật nhắc trên điện thoại
// (Quỳnh 04/12). Dùng lại bảng push_subscriptions (app='hieukenh') + api/_lib/push.js + notification_log chống gửi trùng,
// KHÔNG cần chạy SQL mới. Giờ đăng lấy từ bảng 'hom-nay' của học viên: các bài đã chọn (da_chon) và bài lệnh 4 soạn cho hôm nay.
// Nhắc trước giờ đăng tối đa 15 phút (đúng nhịp cron), mỗi bài đúng 1 lần.
const { supabaseAdmin } = require('../_lib/supabase-admin');
const { notifyOnce, vapidConfigured } = require('../_lib/push');

function gioSo(g) { const m = /(\d+)\s*[h:g]\s*(\d*)/i.exec(String(g || '')); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : null; }
function normNgay(s) {
  s = String(s || '');
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  return m ? `${m[3]}-${('0' + m[2]).slice(-2)}-${('0' + m[1]).slice(-2)}` : s;
}
function vnNow() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const g = (t) => p.find(x => x.type === t).value;
  return { iso: `${g('year')}-${g('month')}-${g('day')}`, min: (+g('hour') % 24) * 60 + (+g('minute')) };
}

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers['authorization'] || '';
    if (auth !== `Bearer ${secret}`) { res.status(401).json({ error: 'unauthorized' }); return; }
  }
  if (!vapidConfigured()) { res.status(200).json({ ok: false, reason: 'VAPID chưa cấu hình.' }); return; }
  try {
    const now = vnNow();
    const sr = await supabaseAdmin('push_subscriptions?app=eq.hieukenh&select=user_id');
    const users = [...new Set((sr.ok ? await sr.json() : []).map(r => r.user_id))];
    let sent = 0;
    for (const uid of users) {
      const pr = await supabaseAdmin(`hieukenh_pages?user_id=eq.${uid}&page_key=eq.hom-nay&select=data`);
      const D = ((pr.ok ? await pr.json() : [])[0] || {}).data || {};
      const si = await supabaseAdmin(`hieukenh_sites?user_id=eq.${uid}&select=slug`);
      const slug = ((si.ok ? await si.json() : [])[0] || {}).slug;
      const url = slug ? `/lotrinh90ngay/${slug}/` : '/lotrinh90ngay/';
      const items = {};
      if (normNgay(D.ngay) === now.iso) (D.bai || []).forEach(b => { if (b && b.gio) items[b.gio] = b.chude || ''; });
      (D.da_chon || []).forEach(x => { if (x && x.ngay === now.iso && x.gio) items[x.gio] = (x.chude || x.tieu || items[x.gio] || ''); });
      for (const gio of Object.keys(items)) {
        const m = gioSo(gio); if (m == null) continue;
        const d = m - now.min;
        if (d < -3 || d > 15) continue;
        const r = await notifyOnce(uid, `hk:${now.iso}:${gio}`, {
          title: `⏰ Sắp đến giờ đăng ${gio}`,
          body: items[gio] ? `Bài "${String(items[gio]).slice(0, 80)}" đã sẵn sàng, mở Hiểu Kênh để sao chép và đăng.` : 'Có bài đã sẵn sàng, mở Hiểu Kênh để sao chép và đăng.',
          url,
        }, 'hieukenh');
        if (r && r.sent) sent += r.sent;
      }
    }
    res.status(200).json({ ok: true, users: users.length, sent });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
