// Mời người đã đăng ký BẤT KỲ chương trình xây kênh nào vào buổi Zoom mới (Quỳnh chốt 26/12, khỏi đăng ký lại):
// Zoom + Kênh Nổ View (xay_kenh_buoi_dang_ky), người lấy checklist (xay_kenh_leads), tài khoản tạo từ trang 1:1 và Hiểu Kênh
// (cùng api/hl11-signup, nhận ra bằng user_metadata.hl11_phone), lớp dựng video (zoom_video_leads, edit_ai_dang_ky) và người dùng app
// Xây Nhân Hiệu. Tài khoản đăng nhập dùng chung mọi app nên chỉ lấy người có dấu của app xây kênh (is_student lúc đăng ký,
// hoặc đã dùng định vị / viết bài / chấm bài); tài khoản chỉ dùng app tài chính, sức khoẻ... không bị mời.
// Dấu "đã gửi/đã huỷ" nằm ở nhac_da_gui, note, moi_lai, user_metadata.
// Mỗi buổi mỗi email nhận tối đa 2 thư: thư mời (gửi ngay khi BUOI đổi sang buổi mới) và thư nhắc 8h sáng hôm buổi.
// Người bấm "không nhận thư mời nữa" được đánh dấu 'huy' trong nhac_da_gui và không bao giờ nhận lại thư mời.
const { BUOI } = require('./xay-kenh-buoi');
const { SUPABASE_URL } = require('./supabase-admin');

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
    html: `${lead}<p><a href="${BUOI.zoomUrl}" style="${BTN}">Vào phòng Zoom 19h30 ${BUOI.dateLabel}</a><br><span style="font-size:13px;color:#6B7280">Nếu nút không bấm được, copy link này: ${BUOI.zoomUrl}</span></p><p>Nhóm Zalo của buổi: <a href="${BUOI.zaloGroup}">tham gia nhóm</a></p>${them}<p>Hẹn gặp bạn,</p><p style="font-size:12px;color:#9CA3AF">Không muốn nhận thư mời Zoom nữa? <a href="${SITE}/api/xay-kenh-buoi-dang-ky?huy=${row.token}" style="color:#9CA3AF">Bấm vào đây</a></p>`,
  };
}

const ZOOM_STATUS = ['cho_thanh_toan', 'da_thanh_toan', 'mien_phi'];
const NOTE_TAG = /\s*\[moilai:([^\]]*)\]/;
const fetchFn = (...a) => fetch(...a);

// Trang khác: GoTrue admin API (tags nằm trong user_metadata, PUT gộp thêm khoá chứ không xoá khoá cũ).
async function authAdmin(fetcher, path, opts = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return fetcher(`${SUPABASE_URL}/auth/v1/admin/${path}`, { ...opts, headers: { 'content-type': 'application/json', apikey: key, Authorization: `Bearer ${key}` } });
}

async function readAll(get) {
  const all = [];
  for (let page = 0; ; page++) {
    const list = await get(page);
    all.push(...list);
    if (list.length < PAGE) return all;
  }
}

// Đọc cả 3 nguồn. Lỗi nguồn nào cũng ném ra và không gửi gì: thiếu 1 nguồn là thiếu cả dấu "đã huỷ" nằm ở đó.
async function loadRecords(supabaseAdmin, fetcher) {
  const rest = (table, query) => readAll(async (page) => {
    const q = await supabaseAdmin(`${table}?${query}&order=created_at.asc,id.asc&limit=${PAGE}&offset=${page * PAGE}`);
    if (q.status === 404) return []; // bảng chưa tạo
    if (!q.ok) throw new Error(`không đọc được ${table}`);
    return q.json();
  });
  const patch = (path, body) => supabaseAdmin(path, { method: 'PATCH', body: JSON.stringify(body) });

  const zoom = await rest('xay_kenh_buoi_dang_ky', 'status=neq.hoan_tien&email=not.is.null&select=id,name,email,ref,status,nhac_da_gui,created_at');
  const leads = await rest('xay_kenh_leads', 'email=not.is.null&select=id,name,email,note,created_at');
  const users = await readAll(async (page) => {
    const q = await authAdmin(fetcher, `users?page=${page + 1}&per_page=${PAGE}`);
    if (!q.ok) throw new Error('không đọc được danh sách tài khoản');
    return (await q.json()).users || [];
  });

  // edit_ai_dang_ky chưa có cột moi_lai (chưa chạy lại schema_edit_video_ai.sql) thì bỏ qua nguồn này: không đánh dấu được là gửi trùng mãi.
  const qe = await supabaseAdmin('edit_ai_dang_ky?select=moi_lai&limit=1');
  const editAi = qe.ok ? await rest('edit_ai_dang_ky', 'select=id,name,email,moi_lai,created_at') : [];
  const video = await rest('zoom_video_leads', 'email=not.is.null&select=id,name,email,note,created_at');
  const dungApp = new Set();
  for (const table of ['positioning_results', 'posts', 'content_scores']) {
    const list = await readAll(async (page) => {
      const q = await supabaseAdmin(`${table}?select=user_id&order=user_id.asc&limit=${PAGE}&offset=${page * PAGE}`);
      if (!q.ok) throw new Error(`không đọc được ${table}`);
      return q.json();
    });
    list.forEach((x) => dungApp.add(x.user_id));
  }
  const laXayKenh = (u) => {
    const m = u.user_metadata || {};
    return 'hl11_phone' in m || 'is_student' in m || 'moi_lai' in m || dungApp.has(u.id);
  };

  const split = (v) => String(v || '').split(',').filter(Boolean);
  const byNote = (table, r) => ({
    email: r.email, name: r.name, token: r.id, created_at: r.created_at, tags: split((NOTE_TAG.exec(r.note || '') || [])[1]),
    save: (tags) => patch(`${table}?id=eq.${r.id}`, { note: `${String(r.note || '').replace(NOTE_TAG, '')} [moilai:${tags.join(',')}]`.trim() }),
  });
  return [
    ...zoom.map((r) => ({
      email: r.email, name: r.name, token: r.ref, created_at: r.created_at, tags: split(r.nhac_da_gui),
      zoom: ZOOM_STATUS.includes(r.status),
      save: (tags) => patch(`xay_kenh_buoi_dang_ky?id=eq.${r.id}`, { nhac_da_gui: tags.join(',') }),
    })),
    ...leads.map((r) => byNote('xay_kenh_leads', r)),
    ...video.map((r) => byNote('zoom_video_leads', r)),
    ...editAi.map((r) => ({
      email: r.email, name: r.name, token: r.id, created_at: r.created_at, tags: split(r.moi_lai),
      save: (tags) => patch(`edit_ai_dang_ky?id=eq.${r.id}`, { moi_lai: tags.join(',') }),
    })),
    ...users.filter((u) => u.email && laXayKenh(u)).map((u) => ({
      email: u.email, name: (u.user_metadata || {}).full_name || 'bạn', token: u.id, created_at: u.created_at, tags: split((u.user_metadata || {}).moi_lai),
      save: (tags) => authAdmin(fetcher, `users/${u.id}`, { method: 'PUT', body: JSON.stringify({ user_metadata: { moi_lai: tags.join(',') } }) }),
    })),
  ];
}

// Gom theo email: 1 người đăng ký nhiều chương trình chỉ nhận 1 thư; ai đã đăng ký đúng buổi này thì theo luồng nhắc riêng.
function pickTargets(records, key) {
  const from = new Date(BUOI.registeredFromIso).getTime();
  const people = new Map();
  for (const r of records) {
    const email = String(r.email || '').trim().toLowerCase();
    if (!email) continue;
    const p = people.get(email) || { skip: false, row: null };
    if (r.tags.includes('huy') || r.tags.includes(key) || (r.zoom && new Date(r.created_at).getTime() >= from)) p.skip = true;
    p.row = r;
    people.set(email, p);
  }
  return Array.from(people.values()).filter((p) => !p.skip).map((p) => p.row);
}

async function sendInvites({ supabaseAdmin, sendEmail, escHtml, fetcher = fetchFn, now = Date.now(), wait = 600 }) {
  const start = new Date(BUOI.startIso).getTime();
  if (now >= start) return { invited: 0 };
  const morning = new Date(`${BUOI.startIso.slice(0, 10)}T08:00:00+07:00`).getTime();
  const kind = now >= morning ? 'sang' : 'moi';
  const gioVN = new Date(now + 7 * 3600000).getUTCHours();
  if (gioVN !== (kind === 'sang' ? 8 : 9)) return { invited: 0 };
  const key = `${kind === 'moi' ? 'moilai' : 'sanglai'}-${BUOI.startIso.slice(0, 10)}`;

  let records;
  try { records = await loadRecords(supabaseAdmin, fetcher); }
  catch (e) { return { invited: 0, error: e.message }; }

  let invited = 0;
  for (const r of pickTargets(records, key).slice(0, PER_RUN)) {
    const mail = inviteEmail(kind, r, escHtml);
    const out = await sendEmail({ to: r.email, subject: mail.subject, html: mail.html, fromName: BUOI.brand });
    if (!out || !out.ok) {
      console.error('gui thu moi lai loi', out && out.status, out && out.error);
      if (out && out.status === 429) break; // hết hạn mức gửi: dừng, lần sau thử lại
      continue;
    }
    invited++;
    const p = await r.save([...r.tags, key]);
    if (!p.ok) return { invited, error: 'không đánh dấu được, dừng để tránh gửi trùng' };
    if (wait) await new Promise((ok) => setTimeout(ok, wait));
  }
  return { invited };
}

// Trang huỷ nhận thư. GET chỉ hiện nút xác nhận (trình quét link trong hộp thư hay tự mở link), POST mới huỷ thật.
async function handleUnsubscribe(req, res, supabaseAdmin, fetcher = fetchFn) {
  const token = String((req.query && req.query.huy) || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 40); // mã ref hoặc uuid
  const page = (body) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Thư mời Zoom</title><div style="font:18px/1.6 sans-serif;max-width:420px;margin:60px auto;padding:0 20px;text-align:center">${body}</div>`);
  };
  if (req.method !== 'POST') {
    page(`<p>Bạn muốn dừng nhận thư mời Zoom xây kênh?</p><form method="post" action="?huy=${token}"><button style="${BTN};border:0;font-size:18px">Dừng nhận thư mời</button></form>`);
    return;
  }
  try {
    const records = await loadRecords(supabaseAdmin, fetcher);
    const hit = records.find((r) => r.token === token);
    if (!hit) { page('<p>Không tìm thấy đăng ký này. Bạn nhắn Zalo 0866 849 193 giúp mình nha.</p>'); return; }
    const email = hit.email.trim().toLowerCase();
    let ok = true;
    for (const r of records) {
      if (r.email.trim().toLowerCase() !== email || r.tags.includes('huy')) continue;
      ok = (await r.save([...r.tags, 'huy'])).ok && ok;
    }
    page(ok ? '<p>Đã dừng. Bạn sẽ không nhận thư mời Zoom nữa.</p>' : '<p>Chưa dừng được, bạn thử lại sau giúp mình.</p>');
  } catch (e) {
    console.error('huy thu moi loi', e.message);
    page('<p>Chưa dừng được, bạn thử lại sau giúp mình.</p>');
  }
}

module.exports = { sendInvites, pickTargets, inviteEmail, handleUnsubscribe };
