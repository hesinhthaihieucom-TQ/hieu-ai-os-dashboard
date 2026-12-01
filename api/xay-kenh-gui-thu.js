// TẠM THỜI (xoá sau khi gửi thử xong): gửi mẫu email chào mừng + 3 email nhắc về hộp thư của chị Quỳnh để xem trước nội dung.
// Chỉ chạy khi có đúng mã trong ?k= và CHỈ gửi tới 1 địa chỉ cố định, không nhận địa chỉ từ bên ngoài.
const { sendEmail, escHtml } = require('./_lib/send-email');
const { BUOI, reminderPlan, reminderEmail, welcomeEmailHtml } = require('./_lib/xay-kenh-buoi');
const TO = 'ruby.tuquynh911@gmail.com';
module.exports = async (req, res) => {
  if ((req.query && req.query.k) !== '969ee9a6b9fd307d1c995193') { res.status(404).end(); return; }
  const out = [];
  out.push(await sendEmail({ to: TO, subject: '[GỬI THỬ 1/4] Chào mừng bạn đến buổi chia sẻ Facebook ' + BUOI.timeLabel + ' ' + BUOI.dateLabel, html: welcomeEmailHtml('Lan Anh (gửi thử)', escHtml) }));
  for (const [i, step] of reminderPlan().entries()) {
    const m = reminderEmail(step, 'Lan Anh (gửi thử)', escHtml);
    out.push(await sendEmail({ to: TO, subject: '[GỬI THỬ ' + (i + 2) + '/4] ' + m.subject, html: m.html }));
  }
  res.status(200).json({ ok: true, results: out });
};
