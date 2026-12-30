// Hai loại thư hàng loạt theo tab "Kế hoạch theo kênh": (1) thư sáng hôm sau buổi Zoom, gửi người đăng ký đúng buổi đó;
// (2) thư kiến thức kèm lời mời mỗi thứ Sáu, gửi danh sách cũ. Cả hai có link dừng nhận (dùng chung dấu 'huy' với thư mời Zoom).
// Gói Resend miễn phí 100 thư/ngày cho CẢ hệ sinh thái: mỗi loại chỉ chạy trong đúng 1 giờ (cron 4 lượt), chừa chỗ cho thư giao dịch.
const { BUOI } = require('./xay-kenh-buoi');
const { KHOA } = require('./kenh-no-view');
const { ganNguon } = require('./send-email');
const { loadRecords, SITE } = require('./xay-kenh-moi-lai');

const BTN = 'display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold';
const nut = (href, chu) => `<p><a href="${href}" style="${BTN}">${chu}</a></p>`;
const an = (chu) => `<span style="display:none;max-height:0;overflow:hidden">${chu}</span>`;
const huy = (token) => `<p style="font-size:12px;color:#9CA3AF">Không muốn nhận thư xây kênh nữa? <a href="${SITE}/api/xay-kenh-buoi-dang-ky?huy=${token}" style="color:#9CA3AF">Bấm vào đây</a>.</p>`;
const NGAY = 86400000;
const gioVN = (now) => new Date(now + 7 * 3600000).getUTCHours();
const ngayVN = (now) => new Date(now + 7 * 3600000).toISOString().slice(0, 10);

const NO_VIEW = `<p><b>Kênh Nổ View</b>, 30 ngày xây kênh Facebook:</p>
<ul><li><b>Mỗi ngày một việc nhỏ</b>, khỏi nghĩ hôm nay đăng gì</li><li><b>Tổ khoảng 10 người</b>, có Tổ trưởng nhắc</li><li><b>Tuần 1:</b> ngách kênh và câu mở đầu. <b>Tuần 2:</b> thuật toán. <b>Tuần 3:</b> kiếm tiền từ kênh. <b>Tuần 4:</b> chốt kênh</li><li><b>Ngại quay?</b> Ảnh và chữ vẫn được tính</li></ul>
<p><b>399.000đ</b>, khai giảng thứ Bảy 2/1, nhận đăng ký đến hết ngày đó.</p>${nut(KHOA.trang, 'Giữ chỗ Kênh Nổ View')}`;
const MOI_APP = `<p><b>Ngồi mãi không viết ra chữ nào?</b> App Xây Nhân Hiệu giúp bạn viết bài, sửa kênh và lên lịch đăng bằng AI.</p>${nut('https://hesinhthaihieu.com/webxaynhanhieu/', 'Mở app Xây Nhân Hiệu')}`;

// ===== Thư sau buổi =====
function thuSauBuoi(row, daVaoNoView, escHtml) {
  const s = BUOI.sauBuoi;
  const banGhi = s.banGhi ? `<p><b>Xem lại buổi ${BUOI.dateLabel}:</b> <a href="${s.banGhi}">bản ghi Zoom</a></p>` : '';
  const moi = daVaoNoView ? '<p>Bạn đã ở trong Kênh Nổ View rồi, hẹn gặp bạn ngày khai giảng.</p>'
    : `<p><b>Muốn đăng đều mà không bỏ giữa chừng?</b></p>${NO_VIEW}`;
  return {
    subject: s.tieuDe,
    html: ganNguon(`${an(s.xemTruoc)}<p>Chào ${escHtml(row.name)},</p><p><b>Nghe xong một buổi thì hăng, sang ngày thứ tư kênh lại im?</b></p>${banGhi}
<p><b>Làm ngay 1 việc:</b> viết câu định vị kênh Facebook của bạn: <b>giúp ai</b>, <b>bằng cách nào</b>, <b>đạt kết quả gì</b>.<br>Ví dụ: "Mình giúp mẹ bỉm ghi chép chi tiêu 5 phút mỗi ngày để cuối tháng còn dư tiền."</p>${moi}<p>Hẹn gặp bạn,</p>${huy(row.token)}`),
  };
}

// ===== Thư thứ Sáu =====
// Khoá là ngày thứ Sáu gửi. Chỉ thứ Sáu nào có bài ở đây mới có thư: hết bài thì không gửi gì, thêm bài mới sau khi Quỳnh duyệt lời.
// Người chưa tới lượt nhận tiếp thứ Bảy, Chủ nhật (hetHan: mốc ngừng gửi của riêng thư đó). Kiến thức lấy từ Bộ 100 câu hỏi (hoi-dap-100/).
const THU_TUAN = {
  '2027-01-01': {
    hetHan: KHOA.hanIso,
    tieuDe: 'Đừng phí năm 2027: 7 loại bài để kênh Facebook không bí ý tưởng',
    xemTruoc: 'Mỗi ngày một loại bài, hết một tuần không lặp. Kênh Nổ View đóng đăng ký ngày 2/1.',
    noiDung: `<p><b>Mở Facebook ra mà không biết hôm nay đăng gì?</b><br>Luân phiên 7 loại bài, mỗi ngày một loại:</p>
<ul><li><b>Bài ích lợi:</b> một mẹo dùng được ngay</li><li><b>Bài câu chuyện:</b> chuyện thật của bạn</li><li><b>Bài kết quả:</b> việc bạn đã làm được</li><li><b>Bài quan điểm:</b> bạn nghĩ khác ở đâu</li><li><b>Bài hậu trường:</b> một ngày bạn làm việc</li><li><b>Bài tương tác:</b> hỏi người đọc một câu</li><li><b>Bài lời mời:</b> nói rõ bạn giúp được gì</li></ul>`,
    moi: NO_VIEW,
  },
  '2027-01-08': {
    tieuDe: 'DẸP câu mở đầu “Chào mọi người”: 3 phần giữ người xem ở lại',
    xemTruoc: 'Công thức mở bài Facebook: nỗi đau, kết quả, lý do xem tiếp.',
    noiDung: `<p><b>Bài viết kỹ mà người ta lướt qua luôn?</b><br>Thường là do câu đầu. Ghép đủ <b>3 phần</b>:</p>
<ul><li><b>Nỗi đau</b> người đọc đang gặp</li><li><b>Kết quả</b> bạn hứa</li><li><b>Lý do</b> nên xem tiếp</li></ul>
<p>Yếu: "Chào mọi người, hôm nay mình chia sẻ về tiết kiệm."<br>Mạnh: "Mình tiết kiệm được thêm 2 triệu mỗi tháng chỉ bằng một thay đổi nhỏ."</p><p><b>Việc hôm nay:</b> sửa câu đầu của bài gần nhất.</p>`,
    moi: MOI_APP,
  },
  '2027-01-15': {
    tieuDe: 'BỎ NGAY kiểu kênh “cái gì cũng nói”: chốt ngách trong 1 câu',
    xemTruoc: 'Ngách kênh Facebook nằm ở giao của 3 vòng. Viết thử trong 5 phút.',
    noiDung: `<p><b>Đăng đủ thứ mà không ai nhớ bạn là ai?</b><br>Ngách nằm ở giao của <b>3 vòng</b>:</p>
<ul><li>Bạn <b>biết gì</b> hoặc đã trải qua gì</li><li>Ai đó <b>đang cần</b></li><li>Có thể <b>kiếm tiền</b> từ đó</li></ul>
<p>"Giúp phụ nữ 35 đến 45 tuổi dọn nợ thẻ tín dụng" rõ hơn nhiều so với "tài chính".</p>`,
    moi: `<p><b>Tự chọn mãi chưa ra?</b> Huấn luyện 1:1: mình xem đúng kênh của bạn và chỉ cần sửa gì.</p>${nut('https://hesinhthaihieu.com/xay-nhan-hieu-1-1/lp/', 'Xem huấn luyện 1:1')}`,
  },
  '2027-01-22': {
    tieuDe: 'Đừng phí bài đã thắng: 3 dấu hiệu để nhận ra và làm lại',
    xemTruoc: 'Bài 5.000 lượt xem có 20 tin nhắn đáng giá hơn bài 50.000 lượt xem im lặng.',
    noiDung: `<p><b>Cứ phải nghĩ bài mới từ con số 0 mỗi ngày?</b><br>Tìm bài đã thắng theo <b>3 dấu hiệu</b>:</p>
<ul><li>Người ta <b>xem hết</b></li><li>Nhiều <b>chia sẻ</b></li><li>Có <b>tin nhắn thật</b></li></ul>
<p>Rồi giữ nguyên cấu trúc và câu mở đầu, đổi ví dụ. Bài "3 khoản chi nên cắt" thắng thì làm tiếp "3 khoản chi nên cắt khi có con nhỏ".</p>`,
    moi: MOI_APP,
  },
};

function thuTuanCuaNgay(now) {
  for (let lui = 0; lui <= 2; lui++) {
    const ngay = ngayVN(now - lui * NGAY);
    const thu = THU_TUAN[ngay];
    if (thu && !(thu.hetHan && now > Date.parse(thu.hetHan))) return { ngay, thu };
  }
  return null;
}

function thuTuan(thu, row, daVaoNoView, escHtml) {
  const moi = daVaoNoView && thu.moi === NO_VIEW ? '' : thu.moi;
  return { subject: thu.tieuDe, html: ganNguon(`${an(thu.xemTruoc)}<p>Chào ${escHtml(row.name)},</p>${thu.noiDung}${moi}<p>Tú Quỳnh</p>${huy(row.token)}`) };
}

// ===== Chọn người nhận và gửi =====
// Gom theo email: ai đã huỷ hoặc đã nhận đúng thư này (ở bất kỳ dòng đăng ký nào) thì bỏ.
function gom(records, key) {
  const people = new Map();
  for (const r of records) {
    const email = String(r.email || '').trim().toLowerCase();
    if (!email) continue;
    const p = people.get(email) || { skip: false, row: null, noView: false, buoiNay: false };
    if (r.tags.includes('huy') || r.tags.includes(key)) p.skip = true;
    if (r.tags.includes('nv_paid')) p.noView = true;
    if (r.zoom && new Date(r.created_at).getTime() >= Date.parse(BUOI.registeredFromIso)) p.buoiNay = true;
    p.row = r;
    people.set(email, p);
  }
  return Array.from(people.values()).filter((p) => !p.skip);
}

async function guiDanhSach({ sendEmail, wait = 600 }, people, key, max, soan, doiDau) {
  let sent = 0;
  for (const p of people.slice(0, max)) {
    const m = soan(p);
    const out = await sendEmail({ to: p.row.email, subject: m.subject, html: m.html, fromName: BUOI.brand });
    if (!out || !out.ok) {
      console.error('gui thu hang loat loi', out && out.status, out && out.error);
      if (out && out.status === 429) break;
      continue;
    }
    sent++;
    const luu = await p.row.save([...p.row.tags.filter((t) => !doiDau || !t.startsWith(doiDau)), key]);
    if (!luu.ok) return { sent, error: 'không đánh dấu được, dừng để tránh gửi trùng' };
    if (wait) await new Promise((ok) => setTimeout(ok, wait));
  }
  return { sent };
}

// Sáng hôm sau buổi, 8h (giờ VN): tối đa 20 x 4 lượt = 80 thư.
async function sendSauBuoi(deps, now = Date.now()) {
  const start = Date.parse(BUOI.startIso);
  if (BUOI.huy || !BUOI.sauBuoi || ngayVN(now) !== ngayVN(start + NGAY) || gioVN(now) !== 8) return { sent: 0 };
  const key = `sau-${BUOI.startIso.slice(0, 10)}`;
  const records = await loadRecords(deps.supabaseAdmin, deps.fetcher || ((...a) => fetch(...a)));
  return guiDanhSach(deps, gom(records, key).filter((p) => p.buoiNay), key, 20, (p) => thuSauBuoi(p.row, p.noView, deps.escHtml));
}

// Thứ Sáu 9h (giờ VN), còn người thì tiếp thứ Bảy, Chủ nhật: tối đa 15 x 4 lượt = 60 thư/ngày.
async function sendThuTuan(deps, now = Date.now()) {
  const nay = gioVN(now) === 9 ? thuTuanCuaNgay(now) : null;
  if (!nay) return { sent: 0 };
  const key = `tin-${nay.ngay}`;
  const records = await loadRecords(deps.supabaseAdmin, deps.fetcher || ((...a) => fetch(...a)));
  return guiDanhSach(deps, gom(records, key), key, 15, (p) => thuTuan(nay.thu, p.row, p.noView, deps.escHtml), 'tin-');
}

module.exports = { sendSauBuoi, sendThuTuan, thuSauBuoi, thuTuan, THU_TUAN };
