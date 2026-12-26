// Gửi email giao dịch (transactional) qua Resend — dùng chung cho MỌI app trong hệ sinh thái, chỉ
// cần truyền to/subject/html. Cần biến môi trường RESEND_API_KEY trên Vercel — CHƯA có thì no-op
// im lặng (trả về {skipped:true}), KHÔNG làm vỡ luồng webhook/kích hoạt tài khoản chính nào đang gọi
// hàm này — gửi email chỉ là tiện ích phụ, không bao giờ là điều kiện để kích hoạt tài khoản.
const RESEND_FROM = process.env.RESEND_FROM_EMAIL || 'Hệ Sinh Thái HIỂU <onboarding@resend.dev>';

// Chữ ký cuối MỌI email gửi tới khách (chị Quỳnh chốt 2026-12-01 "chữ ký này áp dụng cho tất cả"). Email báo nội bộ gửi cho chính
// chị Quỳnh thì truyền signature:false. Link Facebook/TikTok đã bỏ phần tham số theo dõi.
const SIGNATURE_HTML = `<div style="margin-top:22px;padding-top:12px;border-top:1px solid #E5E7EB;font-family:sans-serif;font-size:14.5px;line-height:1.6;color:#374151"><b style="font-size:16px;color:#111827">Tú Quỳnh</b><br>Founder | Hiểu Hạnh<br><i>Hệ sinh thái phát triển: Sức khỏe – Tâm thức – Tài chính</i><br>📩 Email: <a href="mailto:Ruby.tuquynh911@gmail.com">Ruby.tuquynh911@gmail.com</a><br>📱 Zalo/Phone: <a href="https://zalo.me/0866849193">0866849193</a><br>Facebook: <a href="https://www.facebook.com/tuquynh911/">facebook.com/tuquynh911</a><br>TikTok: <a href="https://www.tiktok.com/@hieudehanhphuc_tuquynh">@hieudehanhphuc_tuquynh</a></div>`;

// Tên hiển thị người gửi lấy từ biến RESEND_FROM_EMAIL (dùng chung mọi app, có thể đang là tên app khác).
// Truyền fromName để đổi RIÊNG tên hiển thị cho 1 loại email mà vẫn giữ nguyên địa chỉ gửi đã xác minh với Resend.
function fromWithName(fromName) {
  if (!fromName) fromName = 'Hệ Sinh Thái HIỂU'; // mặc định chung; mỗi chương trình truyền tên riêng: "Tên chương trình - Hệ Sinh Thái HIỂU"
  const m = /<([^>]+)>/.exec(RESEND_FROM);
  const addr = m ? m[1] : RESEND_FROM;
  return `${fromName} <${addr}>`;
}

async function sendEmail({ to, subject, html, fromName, signature = true }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { skipped: true, reason: 'RESEND_API_KEY chưa được cấu hình' };
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: fromWithName(fromName), to, subject, html: signature ? html + SIGNATURE_HTML : html }),
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      return { ok: false, status: resp.status, error: errText };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

// Thoát HTML tối thiểu cho nội dung chèn vào email (vd full_name) — tránh vỡ layout nếu lỡ có ký tự
// đặc biệt, không phải chống XSS trình duyệt (email không chạy JS) nhưng vẫn là thói quen an toàn.
function escHtml(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Gắn utm_source=email vào mọi link về web của mình trong thư (để biết đăng ký đến từ email). Bỏ qua link /api/ (nút huỷ nhận thư).
function ganNguon(html) {
  return String(html).replace(/href="(https:\/\/(?:hesinhthaihieu\.com|hieu-ai-os-dashboard\.vercel\.app)(?!\/api\/)[^"]*)"/g, (m, url) => {
    const u = new URL(url);
    u.searchParams.set('utm_source', 'email');
    return `href="${u.toString()}"`;
  });
}

module.exports = { sendEmail, escHtml, SIGNATURE_HTML, ganNguon };
