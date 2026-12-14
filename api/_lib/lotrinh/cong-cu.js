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

// Dạng "tít gắt + cách làm ở bình luận" (Quỳnh chốt 14/12/2026, học từ chính các bài của Quỳnh): học viên nào cũng nên làm.
const DANG_THEM = [{
  id: 'chu-shock-cmt', name: 'Chữ ngắn gắt + cách làm ở bình luận', nen_lam: true,
  ban_chat: 'Thân bài chỉ 5 đến 7 dòng: tít gắt làm người ta khựng lại, 3 gạch đầu dòng, 1 câu chốt, rồi chỉ xuống bình luận. Phần cách làm chi tiết nằm hết ở bình luận của chính bạn.',
  khi_nao_dung: 'Ngách nào cũng dùng được, mỗi ngày 1 bài. Dùng khi bạn có một lộ trình, danh sách hoặc cách làm thật muốn chia sẻ.',
  cach_lam: [
    'Dòng 1 viết HOA, nói thẳng và gắt: "ĐỌC XONG KHÔNG LÀM THÌ ĐỪNG THAN NỮA!", "BỎ NGAY CÁI SUY NGHĨ...", "90 NGÀY. TỪ SỐ 0.".',
    'Viết 3 gạch đầu dòng ngắn, mỗi dòng viết HOA từ đắt nhất.',
    'Thêm 1 câu chốt, rồi dòng cuối: "Cách làm ở dưới 👇" (hoặc "Lộ trình ở dưới", "7 cách ở dưới").',
    'Đăng chữ thuần, không nền màu, không ảnh.',
    'Đăng xong bình luận NGAY phần cách làm, chia 2 đến 4 bình luận, mỗi bình luận một phần có tiêu đề và đánh số.',
    'Bình luận link sản phẩm đăng sau cùng.',
  ],
  nganh_phu_hop: ['Ngách nào cũng hợp'], nganh_khong_hop: ['Không có'], ket_luan: '',
  bai_mau: ['https://www.facebook.com/share/p/1CrspYqaW2/', 'https://www.facebook.com/share/p/1FhGxcFSB1/', 'https://www.facebook.com/share/p/18wYGbioFr/', 'https://www.facebook.com/share/p/1EXgG4EBdq/'],
}];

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
    cache.dang_bai = DANG_THEM.concat(cache.dang_bai);
  } catch (e) {
    cache = null;
    return null;
  }
  return cache;
}

module.exports = { congCu };
