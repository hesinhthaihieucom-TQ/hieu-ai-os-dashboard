// Cấu hình + mẫu email của PHỄU "buổi chia sẻ xây kênh Facebook qua Zoom" (trang xay-kenh/).
// Mỗi lần mở buổi mới CHỈ sửa object BUOI bên dưới (ngày giờ, link Zoom, mốc tính người đăng ký) — cả email chào mừng
// (api/sepay-webhook.js) lẫn email nhắc lịch (api/cron/xay-kenh-nhac-buoi.js) đều đọc từ đây. Riêng ladipage
// xay-kenh/index.html vẫn còn chữ ngày viết tay ở nhiều chỗ, đổi ngày thì phải thay cả bên đó.
const BUOI = {
  dateLabel: '5/12',
  timeLabel: '19h30 tối',
  startIso: '2026-12-05T19:30:00+07:00',
  // Chỉ người đăng ký SAU mốc này mới được nhắc/gửi link (người đã trả phí cho buổi cũ không bị nhắc nhầm buổi mới).
  registeredFromIso: '2026-12-01T00:00:00+07:00',
  zoomUrl: 'https://us06web.zoom.us/j/83466191366?pwd=0q5qPIWtOBmjR6JXfcBbNk6VkvY1ZS.1',
  zaloGroup: 'https://zalo.me/g/iestml7pbiricqiyzmfa',
  docs: [
    { name: 'Bộ công cụ 7 bước lập kênh Facebook', url: 'https://hesinhthaihieu.com/tailieu/bo-cong-cu-7-buoc/' },
    { name: 'Checklist 3 tháng xây kênh Facebook', url: 'https://hesinhthaihieu.com/tailieu/checklist-3-thang/' },
    // Trang này chưa có route trên domain hesinhthaihieu.com (cần thêm prefix /hoi-dap-100 trong cloudflare-worker/worker.js
    // rồi deploy tay trên Cloudflare) nên tạm dùng link Vercel — đổi sang domain chính sau khi đã thêm route.
    { name: 'Bộ 100 câu hỏi đáp xây kênh Facebook', url: 'https://hieu-ai-os-dashboard.vercel.app/hoi-dap-100/' },
  ],
};

// Mốc nhắc, tính theo giờ bắt đầu buổi. Mỗi mốc gửi 1 lần/người (đánh dấu bằng cột nhac_da_gui).
// at: thời điểm gửi (ms). Tính theo ICT (UTC+7) từ startIso, không phụ thuộc múi giờ máy chạy.
function reminderPlan() {
  const start = new Date(BUOI.startIso).getTime();
  const day = BUOI.startIso.slice(0, 10);
  return [
    { key: 'sang', at: new Date(`${day}T08:00:00+07:00`).getTime(), subject: `Hôm nay 19h30 có buổi Zoom xây kênh Facebook`, lead: 'Hôm nay là buổi chia sẻ rồi nè. Tối nay <b>' + BUOI.timeLabel + '</b> mình gặp nhau trên Zoom.' },
    { key: 't60', at: start - 60 * 60000, subject: `1 tiếng nữa vào Zoom xây kênh Facebook`, lead: 'Còn khoảng <b>1 tiếng</b> nữa là tới buổi chia sẻ. Bạn chuẩn bị sẵn trang Facebook hoặc kênh đang làm để mình chỉ thẳng nhé.' },
    { key: 't15', at: start - 15 * 60000, subject: `Còn 15 phút: bấm link vào Zoom`, lead: 'Còn <b>15 phút</b> nữa là bắt đầu. Bạn bấm nút bên dưới để vào phòng Zoom ngay.' },
  ];
}

const BTN = 'display:inline-block;margin-top:6px;background:#EA580C;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold';

function zoomBlock() {
  return `<p style="margin:14px 0"><b>👉 Link vào Zoom (${BUOI.timeLabel} ${BUOI.dateLabel}):</b><br><a href="${BUOI.zoomUrl}" style="${BTN}">Vào phòng Zoom</a><br><span style="font-size:13px;color:#6B7280">Nếu nút không bấm được, copy link này dán vào trình duyệt: ${BUOI.zoomUrl}</span></p>`;
}

function docsBlock() {
  return `<p><b>📚 Bộ tài liệu tặng kèm (xem được ngay):</b></p><ul>${BUOI.docs.map(d => `<li><a href="${d.url}">${d.name}</a></li>`).join('')}</ul>`;
}

function reminderEmail(step, name, escHtml) {
  return {
    subject: step.subject,
    html: `<p>Chào ${escHtml(name)},</p><p>${step.lead}</p>${zoomBlock()}<p>Cần hỗ trợ gì thì nhắn Zalo cho mình: <a href="https://zalo.me/0866849193">0866 849 193</a>. Vào nhóm Zalo của buổi để nhận thông báo kịp thời: <a href="${BUOI.zaloGroup}">tham gia nhóm</a>.</p><p>Hẹn gặp bạn,<br>Tú Quỳnh</p>`,
  };
}

module.exports = { BUOI, reminderPlan, zoomBlock, docsBlock, reminderEmail };
