// Mời lại người đăng ký các buổi Zoom TRƯỚC (Quỳnh chốt 26/12: ai từng đăng ký đều được email mời vào buổi sau, khỏi đăng ký lại).
// Mỗi buổi mỗi email nhận tối đa 2 thư: thư mời (gửi ngay khi BUOI đổi sang buổi mới) và thư nhắc 8h sáng hôm buổi.
// Người bấm "không nhận thư mời nữa" được đánh dấu 'huy' trong nhac_da_gui và không bao giờ nhận lại thư mời.
const { BUOI } = require('./xay-kenh-buoi');

const SITE = 'https://hieu-ai-os-dashboard.vercel.app';
// Gói Resend miễn phí chỉ cho 100 thư/ngày cho CẢ hệ sinh thái (thư mua hàng, kích hoạt dùng chung), nên chỉ gửi thư mời lại
// trong đúng 1 giờ mỗi ngày: 4 lượt cron x 15 = tối đa 60 thư/ngày, người còn lại nhận vào hôm sau. Nâng gói thì tăng được.
const PER_RUN = 15;
const PAGE = 1000;
const BTN = 'display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold';

// Các chương trình xây kênh đang mở, gắn cuối thư mời (không gắn vào thư nhắc sáng). Đổi giá trang bán thì sửa cả ở đây.
const GOC = 'https://hesinhthaihieu.com';
const UTM = '?utm_source=email';
const muc = (url, ten, gia, mota) => `<p style="margin:10px 0"><a href="${GOC}${url}${UTM}" style="color:#C2410C;font-weight:bold">${ten}</a> · ${gia}<br>${mota}</p>`;
const CHUONG_TRINH = `<div style="margin:22px 0;padding:14px 16px;border:1px solid #FED7AA;border-radius:12px;background:#FFF7ED"><p style="margin:0 0 6px"><b>Muốn đi tiếp cùng mình? Chọn theo chỗ bạn đang vướng:</b></p>
${muc('/xay-kenh/kenh-no-view/', 'Kênh Nổ View', '399.000đ', 'Chưa đăng đều được: 30 ngày mỗi ngày một việc nhỏ, có tổ nhắc nhau. Nhận đăng ký đến hết 2/1.')}
${muc('/xay-kenh/he-thong-tu-dong/', 'Hiểu Kênh', '1.990.000đ', 'Không có thời gian viết và đăng: AI viết sẵn bài, đăng và trả lời bình luận, bạn duyệt.')}
${muc('/xay-nhan-hieu-1-1/lp/', 'Huấn luyện 1:1', '7.900.000đ', 'Muốn có người định hướng riêng: 3 buổi trực tiếp với mình và đồng hành theo kênh của bạn.')}</div>`;

const tags = (r) => String(r.nhac_da_gui || '').split(',').filter(Boolean);

function inviteEmail(kind, row, escHtml) {
  const khi = `${BUOI.timeLabel} ${BUOI.dateLabel}`;
  const lead = kind === 'moi'
    ? `<span style="display:none;max-height:0;overflow:hidden">${BUOI.moiLai.xemTruoc}</span><p>Chào ${escHtml(row.name)},</p>${BUOI.moiLai.noiDung}`
    : `<p>Chào ${escHtml(row.name)},</p><p>Tối nay <b>${khi}</b> mình chỉ cách dùng AI tìm ngách kênh trên Zoom. Bạn đã có chỗ sẵn, tới giờ bấm vào phòng nha.</p>`;
  const them = kind === 'moi' ? CHUONG_TRINH : '';
  return {
    subject: kind === 'moi' ? BUOI.moiLai.tieuDe : `Tối nay 19h30: tìm ngách kênh bằng AI`,
    html: `${lead}<p><a href="${BUOI.zoomUrl}" style="${BTN}">Vào phòng Zoom 19h30 ${BUOI.dateLabel}</a><br><span style="font-size:13px;color:#6B7280">Nếu nút không bấm được, copy link này: ${BUOI.zoomUrl}</span></p><p>Nhóm Zalo của buổi: <a href="${BUOI.zaloGroup}">tham gia nhóm</a></p>${them}<p>Hẹn gặp bạn,</p><p style="font-size:12px;color:#9CA3AF">Không muốn nhận thư mời Zoom nữa? <a href="${SITE}/api/xay-kenh-buoi-dang-ky?huy=${row.ref}" style="color:#9CA3AF">Bấm vào đây</a></p>`,
  };
}

// Gom theo email: 1 người đăng ký nhiều buổi chỉ nhận 1 thư; ai đã đăng ký đúng buổi này thì theo luồng nhắc riêng, không mời lại.
function pickTargets(rows, key) {
  const from = new Date(BUOI.registeredFromIso).getTime();
  const people = new Map();
  for (const r of rows) {
    const email = String(r.email || '').trim().toLowerCase();
    if (!email) continue;
    const p = people.get(email) || { skip: false, row: null };
    const done = tags(r);
    if (done.includes('huy') || done.includes(key) || new Date(r.created_at).getTime() >= from) p.skip = true;
    p.row = r; // rows xếp cũ -> mới nên giữ lại dòng mới nhất (tên mới nhất)
    people.set(email, p);
  }
  return Array.from(people.values()).filter((p) => !p.skip).map((p) => p.row);
}

async function sendInvites({ supabaseAdmin, sendEmail, escHtml, now = Date.now(), wait = 600 }) {
  const start = new Date(BUOI.startIso).getTime();
  if (now >= start) return { invited: 0 };
  const morning = new Date(`${BUOI.startIso.slice(0, 10)}T08:00:00+07:00`).getTime();
  const kind = now >= morning ? 'sang' : 'moi';
  const gioVN = new Date(now + 7 * 3600000).getUTCHours();
  if (gioVN !== (kind === 'sang' ? 8 : 9)) return { invited: 0 };
  const key = `${kind === 'moi' ? 'moilai' : 'sanglai'}-${BUOI.startIso.slice(0, 10)}`;

  const rows = [];
  for (let offset = 0; ; offset += PAGE) {
    const q = await supabaseAdmin(`xay_kenh_buoi_dang_ky?status=in.(da_thanh_toan,mien_phi,cho_thanh_toan)&email=not.is.null&select=id,name,email,ref,nhac_da_gui,created_at&order=created_at.asc,id.asc&limit=${PAGE}&offset=${offset}`);
    if (!q.ok) return { invited: 0, error: 'không đọc được danh sách đăng ký' };
    const page = await q.json();
    rows.push(...page);
    if (page.length < PAGE) break;
  }

  let invited = 0;
  for (const r of pickTargets(rows, key).slice(0, PER_RUN)) {
    const mail = inviteEmail(kind, r, escHtml);
    const out = await sendEmail({ to: r.email, subject: mail.subject, html: mail.html, fromName: BUOI.brand });
    if (!out || !out.ok) {
      console.error('gui thu moi lai loi', out && out.status, out && out.error);
      if (out && out.status === 429) break; // hết hạn mức gửi: dừng, lần sau thử lại
      continue;
    }
    invited++;
    const done = tags(r); done.push(key);
    const p = await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: done.join(',') }) });
    if (!p.ok) return { invited, error: 'không đánh dấu được, dừng để tránh gửi trùng' };
    if (wait) await new Promise((ok) => setTimeout(ok, wait));
  }
  return { invited };
}

// Trang huỷ nhận thư. GET chỉ hiện nút xác nhận (trình quét link trong hộp thư hay tự mở link), POST mới huỷ thật.
async function handleUnsubscribe(req, res, supabaseAdmin) {
  const ref = String((req.query && req.query.huy) || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const page = (body) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Thư mời Zoom</title><div style="font:18px/1.6 sans-serif;max-width:420px;margin:60px auto;padding:0 20px;text-align:center">${body}</div>`);
  };
  if (req.method !== 'POST') {
    page(`<p>Bạn muốn dừng nhận thư mời Zoom xây kênh?</p><form method="post" action="?huy=${ref}"><button style="${BTN};border:0;font-size:18px">Dừng nhận thư mời</button></form>`);
    return;
  }
  const q = await supabaseAdmin(`xay_kenh_buoi_dang_ky?ref=eq.${ref}&select=email`);
  const found = q.ok ? await q.json() : [];
  if (!found[0] || !found[0].email) { page('<p>Không tìm thấy đăng ký này. Bạn nhắn Zalo 0866 849 193 giúp mình nha.</p>'); return; }
  const email = found[0].email.replace(/[\\%_]/g, '\\$&'); // ilike: khớp đúng email, không coi _ % là ký tự đại diện
  const all = await supabaseAdmin(`xay_kenh_buoi_dang_ky?email=ilike.${encodeURIComponent(email)}&select=id,nhac_da_gui`);
  let ok = all.ok;
  for (const r of all.ok ? await all.json() : []) {
    const done = tags(r);
    if (done.includes('huy')) continue;
    done.push('huy');
    const p = await supabaseAdmin(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ nhac_da_gui: done.join(',') }) });
    ok = ok && p.ok;
  }
  page(ok ? '<p>Đã dừng. Bạn sẽ không nhận thư mời Zoom nữa.</p>' : '<p>Chưa dừng được, bạn thử lại sau giúp mình.</p>');
}

module.exports = { sendInvites, pickTargets, inviteEmail, handleUnsubscribe };
