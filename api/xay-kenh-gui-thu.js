// TẠM THỜI (xoá sau khi gửi thử xong): gửi mẫu email chào mừng + 3 email nhắc về hộp thư của chị Quỳnh. Chỉ gửi tới 1 địa chỉ cố định.
const { sendEmail, escHtml } = require('./_lib/send-email');
const { BUOI, reminderPlan, reminderEmail, welcomeEmailHtml } = require('./_lib/xay-kenh-buoi');
const TO = 'ruby.tuquynh911@gmail.com';
module.exports = async (req, res) => {
  if ((req.query && req.query.k) !== 'c2b699e288c367744cc5e6a8') { res.status(404).end(); return; }
  const out = [];
  out.push(await sendEmail({ to: TO, fromName: BUOI.brand, subject: '[GỬI THỬ 1/4] Bạn đã đăng ký Zoom “' + BUOI.title + '” (' + BUOI.timeLabel + ' ' + BUOI.dateLabel + ')', html: welcomeEmailHtml('Lan Anh (gửi thử)', escHtml) }));
  for (const [i, step] of reminderPlan().entries()) {
    const m = reminderEmail(step, 'Lan Anh (gửi thử)', escHtml);
    out.push(await sendEmail({ to: TO, fromName: BUOI.brand, subject: '[GỬI THỬ ' + (i + 2) + '/4] ' + m.subject, html: m.html }));
  }
  res.status(200).json({ ok: true, results: out });
};
