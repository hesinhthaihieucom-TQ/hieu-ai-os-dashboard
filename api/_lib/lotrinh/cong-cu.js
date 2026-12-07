// Bộ công cụ xây kênh cho học viên bộ kit (Quỳnh 04/12: "cần thêm bộ công cụ xây kênh như ở lộ trình của chị Hạnh đợt trước").
// Lấy lại đúng nội dung mục "Tài liệu và công cụ" của lộ trình 1:1 (data.js, frames.js, guides.js là script chạy trên trình duyệt,
// nên chạy trong vm để đọc), bỏ các phần viết riêng cho chị Hạnh: ví dụ điền sẵn (vd), nhận định "với Hạnh", các hướng dẫn
// ngách/trục/soi kênh/săn bài mẫu (bộ kit đã tự làm ở lệnh 1, 2, 4). Tên "Hạnh" còn sót trong câu chữ đổi thành "bạn".
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const BO_HUONG_DAN = ['nganh', 'truc', 'quansat', 'sanmau'];
let cache = null;
const SUA = [
  ['bạn đang có 5,6K theo dõi và khách quen ở trang cá nhân.', 'Trang cá nhân đã có người theo dõi và khách quen thì nên giữ.'],
  ['Đây là gợi ý, bạn và Quỳnh quyết.', 'Đây là gợi ý, bạn tự quyết.'],
  ['Tên bạn · Chăm da', 'Tên bạn · Ngách của bạn'],
  ['Kim bạn · Chăm da', 'Tên bạn · Ngách của bạn'],
  ['bận tiệm', 'bận việc'],
  ['Không bật thì tuần 4 không soi số được.', 'Không bật thì Claude không đọc được số liệu kênh.'],
  ['để tuần 4 so sánh', 'để so sánh sau 1 tháng'],
  ['Làm Sửa Kênh trong app trước (ngày 2).', 'Làm Sửa Kênh trong app Xây Nhân Hiệu trước.'],
  ['lấy 3 chuyện đã khoanh ở ngày 1.', 'lấy 3 chuyện thật trong tab Hồ sơ kênh.'],
  ['(link ở ngày 7)', '(link ở mục Học thêm)'],
  ['theo bảng giờ gợi ý: 7h30, 10h30, 13h, 17h, 20h.', 'theo giờ vàng ở tab Lịch đăng tuần.'],
  ['Làm cho 3 bài mỗi ngày trong 7 ngày tới.', 'Làm cho đủ số bài mỗi ngày bạn đã chọn, trong 7 ngày tới.'],
  ['kiểm tra đủ 21 bài, đủ giờ.', 'kiểm tra đủ bài, đủ giờ.'],
];

function doiTen(v) {
  if (typeof v === 'string') {
    let t = v.replace(/chị Hạnh/g, 'bạn').replace(/Kim Hạnh/g, 'Tên bạn').replace(/Hạnh/g, 'bạn');
    // các câu gắn với số liệu, ngày học và giờ đăng riêng của lộ trình 1:1 chị Hạnh
    SUA.forEach(([a, b]) => { t = t.split(a).join(b); });
    return t.replace(/(^|[.!?:]\s+)bạn/g, '$1Bạn');
  }
  if (Array.isArray(v)) return v.map(doiTen);
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach(k => { o[k] = doiTen(v[k]); }); return o; }
  return v;
}

function congCu() {
  if (cache) return cache;
  try {
    const ctx = { console: { log() {}, warn() {} } };
    ctx.window = ctx;
    vm.createContext(ctx);
    for (const f of ['data.js', 'frames.js', 'guides.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, 'hoc-vien', 'kim-hanh', f), 'utf8'), ctx);
    vm.runInContext('this.__cc={G:GUIDES,A:APP_FORMATS,GEAR:GEAR,LEARN:LEARN,F:window.FRAMES||{}}', ctx);
    const x = ctx.__cc;
    const huongDan = x.G.filter(g => !BO_HUONG_DAN.includes(g.k)).map(g => ({
      k: g.k, t: g.t, time: g.time, why: g.why, fx: g.fx || null, frame: g.frame && x.F[g.frame] ? x.F[g.frame] : '',
      exs: g.exs || null, prompt: g.prompt || null, steps: g.steps || [], xong: g.xong || [], luu: g.luu || '',
    }));
    const dangBai = x.A.map(a => ({ id: a.id, name: a.name, ban_chat: a.ban_chat, khi_nao_dung: a.khi_nao_dung, cach_lam: a.cach_lam || [], nganh_phu_hop: a.nganh_phu_hop || [], nganh_khong_hop: a.nganh_khong_hop || [], ket_luan: a.ket_luan || '' }));
    cache = doiTen({ huong_dan: huongDan, dang_bai: dangBai, do_nghe: x.GEAR, hoc: x.LEARN });
  } catch (e) {
    cache = null;
    return null;
  }
  return cache;
}

module.exports = { congCu };
