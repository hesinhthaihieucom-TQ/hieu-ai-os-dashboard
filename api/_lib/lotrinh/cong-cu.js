// Bộ công cụ xây kênh cho học viên bộ kit (Quỳnh 04/12: "cần thêm bộ công cụ xây kênh như ở lộ trình của chị Hạnh đợt trước").
// Lấy lại đúng nội dung mục "Tài liệu và công cụ" của lộ trình 1:1 (data.js, frames.js, guides.js là script chạy trên trình duyệt,
// nên chạy trong vm để đọc), bỏ các phần viết riêng cho chị Hạnh: ví dụ điền sẵn (vd), nhận định "với Hạnh", các hướng dẫn
// ngách/trục/soi kênh/săn bài mẫu (bộ kit đã tự làm ở lệnh 1, 2, 4). Tên "Hạnh" còn sót trong câu chữ đổi thành "bạn".
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const BO_HUONG_DAN = ['nganh', 'truc', 'quansat', 'sanmau'];
let cache = null;

function doiTen(v) {
  if (typeof v === 'string') return v.replace(/chị Hạnh/g, 'bạn').replace(/Hạnh/g, 'bạn').replace(/bận tiệm/g, 'bận việc');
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
    for (const f of ['data.js', 'frames.js', 'guides.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx);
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
