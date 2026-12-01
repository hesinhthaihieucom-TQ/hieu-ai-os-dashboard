// TẠM THỜI (xoá sau khi gửi thử xong): gửi 1 email mẫu khoá Edit Video AI về hộp thư của chị Quỳnh. Chỉ gửi tới 1 địa chỉ cố định.
const { sendEmail } = require('./_lib/send-email');
const { buildHtml } = require('./_lib/edit-ai-email');
module.exports = async (req, res) => {
  if ((req.query && req.query.k) !== '8368b0a5e2f93004faf187ce') { res.status(404).end(); return; }
  const r = await sendEmail({ to: 'ruby.tuquynh911@gmail.com', fromName: 'Làm Chủ Edit Video Bằng AI - Hệ Sinh Thái HIỂU', subject: '[GỬI THỬ] Link học khoá “Làm Chủ Edit Video Bằng AI” và việc cần làm ngay', html: buildHtml('Lan Anh (gửi thử)', '0912345678') });
  res.status(200).json({ ok: true, result: r });
};
