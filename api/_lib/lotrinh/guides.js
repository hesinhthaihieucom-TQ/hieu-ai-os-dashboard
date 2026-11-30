/* Hướng dẫn từng bước nhỏ cho các việc ở tuần 1 (dọn nền). Mỗi hướng dẫn có: công thức, ví dụ điền sẵn cho Hạnh,
   các bước nhỏ (có đường đi bấm ở đâu), hình vẽ, và dấu hiệu “xong”.
   Link từ các ngày: {{GD:khoa|chữ}}. Tên mục trên Facebook có thể khác chút tuỳ máy, cứ theo màn hình của Hạnh. */

/* ---------- Hình vẽ (SVG) ---------- */
(function () {
  var O = '#EA580C', SOFT = '#FFEDD5', CREAM = '#FFFBF5', INK = '#1F2937', MUTE = '#6B7280', BR = '#7C2D12', LINE = '#FED7AA';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function tx(x, y, s, size, fill, weight, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 13) + '" fill="' + (fill || INK) + '" font-weight="' + (weight || 600) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(s) + '</text>';
  }
  function num(x, y, n) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + O + '"/>' + tx(x, y + 4.5, String(n), 13, '#fff', 800, 'middle'); }
  function svg(body, label) { return '<svg viewBox="0 0 360 240" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro,system-ui,sans-serif">' + body + '</svg>'; }
  function notes(list, x0, y0) {
    var out = '', y = y0;
    list.forEach(function (t, i) {
      out += num(x0, y - 4, i + 1);
      var words = t.split(' '), line = '', lines = [];
      words.forEach(function (w) { if ((line + ' ' + w).trim().length > 20) { lines.push(line.trim()); line = w; } else { line += ' ' + w; } });
      lines.push(line.trim());
      lines.forEach(function (l, k) { out += tx(x0 + 18, y + k * 16, l, 13, BR, 600); });
      y += lines.length * 16 + 16;
    });
    return out;
  }
  var F = window.FRAMES || (window.FRAMES = {});

  /* Trang cá nhân đã dọn đúng */
  F.hoso = svg(
    '<rect x="8" y="8" width="170" height="224" rx="12" fill="#fff" stroke="' + LINE + '" stroke-width="2"/>'
    + '<rect x="14" y="14" width="158" height="56" rx="6" fill="' + SOFT + '"/>' + tx(93, 46, 'Chị em sống nhẹ, da đẹp', 11.5, O, 800, 'middle')
    + '<circle cx="42" cy="78" r="22" fill="#fff" stroke="' + LINE + '" stroke-width="3"/><circle cx="42" cy="75" r="8" fill="#FDBA74"/><path d="M26 92 q16 -12 32 0" fill="#FDBA74"/>'
    + tx(72, 88, 'Kim Hạnh · Chăm da', 11.5, INK, 800)
    + '<rect x="18" y="108" width="150" height="6" rx="3" fill="' + LINE + '"/><rect x="18" y="120" width="130" height="6" rx="3" fill="' + LINE + '"/><rect x="18" y="132" width="110" height="6" rx="3" fill="' + LINE + '"/>'
    + '<rect x="18" y="152" width="70" height="24" rx="12" fill="' + O + '"/>' + tx(53, 168, 'Nhắn tin', 11.5, '#fff', 800, 'middle')
    + '<rect x="96" y="152" width="70" height="24" rx="12" fill="' + SOFT + '"/>' + tx(131, 168, 'Theo dõi', 11.5, BR, 800, 'middle')
    + '<rect x="18" y="190" width="70" height="30" rx="6" fill="' + CREAM + '" stroke="' + LINE + '"/><rect x="96" y="190" width="70" height="30" rx="6" fill="' + CREAM + '" stroke="' + LINE + '"/>'
    + num(176, 36, 1) + num(14, 76, 2) + num(176, 86, 3) + num(176, 122, 4) + num(176, 164, 5)
    + notes(['Ảnh bìa: 1 câu dưới 8 chữ', 'Ảnh đại diện: mặt rõ, sáng', 'Tên có từ khoá: chăm da', 'Giới thiệu: giúp ai, chuyện gì', 'Nút Nhắn tin để khách hỏi'], 196, 40),
    'Trang cá nhân đã dọn nền');

  /* Ảnh đại diện tốt và xấu */
  F.avatar = svg(
    '<rect x="10" y="10" width="160" height="220" rx="14" fill="#fff" stroke="#BBF7D0" stroke-width="2"/>'
    + tx(90, 34, 'Nên', 14, '#15803D', 800, 'middle')
    + '<circle cx="90" cy="110" r="58" fill="#FFF7ED" stroke="' + LINE + '" stroke-width="3"/><circle cx="90" cy="98" r="24" fill="#FDBA74"/><path d="M52 150 q38 -34 76 0 v10 q-38 24 -76 0z" fill="#FDBA74"/>'
    + '<path d="M80 104 q10 8 20 0" stroke="' + BR + '" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + tx(90, 196, 'Gần mặt, sáng, mỉm cười', 12, INK, 700, 'middle') + tx(90, 214, 'Nhìn thẳng, nền gọn', 12, MUTE, 600, 'middle')
    + '<rect x="190" y="10" width="160" height="220" rx="14" fill="#fff" stroke="#FECACA" stroke-width="2"/>'
    + tx(270, 34, 'Đừng', 14, '#B91C1C', 800, 'middle')
    + '<circle cx="270" cy="110" r="58" fill="#374151"/><circle cx="252" cy="104" r="7" fill="#9CA3AF"/><circle cx="288" cy="112" r="7" fill="#9CA3AF"/><circle cx="270" cy="128" r="5" fill="#9CA3AF"/>'
    + tx(270, 196, 'Tối, xa, ảnh nhóm', 12, INK, 700, 'middle') + tx(270, 214, 'Kính đen, che mặt', 12, MUTE, 600, 'middle'),
    'Ảnh đại diện nên và đừng');

  /* Ảnh bìa */
  F.bia = svg(
    '<rect x="10" y="12" width="340" height="104" rx="12" fill="' + SOFT + '" stroke="' + LINE + '" stroke-width="2"/>'
    + '<circle cx="48" cy="118" r="28" fill="#fff" stroke="' + LINE + '" stroke-width="3"/><circle cx="48" cy="114" r="10" fill="#FDBA74"/>'
    + tx(200, 62, 'Chị em sống nhẹ, da đẹp', 20, O, 800, 'middle') + tx(200, 88, 'Chuyện nhà · Chuyện da · Chuyện nghề', 12, BR, 600, 'middle')
    + num(24, 28, 1) + num(330, 100, 2) + num(48, 150, 3)
    + tx(18, 190, '1  Chữ to, 1 câu, dưới 8 chữ', 13, BR, 700) + tx(18, 210, '2  Chữ nằm xa góc dưới trái (ảnh đại diện che)', 13, BR, 700) + tx(18, 230, '3  Ảnh đại diện nằm đè lên góc dưới trái', 13, BR, 700),
    'Ảnh bìa một câu');

  /* Góc quay thử */
  F.gocquay = svg(
    '<rect x="8" y="8" width="344" height="224" rx="14" fill="' + CREAM + '" stroke="' + LINE + '" stroke-width="2"/>'
    + '<rect x="120" y="14" width="120" height="14" rx="4" fill="#BAE6FD"/>' + tx(180, 25, 'Cửa sổ (ánh sáng)', 11, '#075985', 800, 'middle')
    + '<circle cx="180" cy="120" r="22" fill="#FDBA74"/>' + tx(180, 124, 'Hạnh', 11, BR, 800, 'middle')
    + '<rect x="166" y="190" width="28" height="30" rx="5" fill="' + INK + '"/>' + tx(180, 232, 'Điện thoại trên giá', 11, INK, 800, 'middle')
    + '<rect x="262" y="104" width="12" height="40" rx="5" fill="#FDE68A" stroke="#CA8A04"/>' + tx(290, 90, 'Đèn nhỏ', 11.5, '#854D0E', 800, 'middle')
    + '<rect x="70" y="100" width="12" height="48" rx="3" fill="#fff" stroke="' + MUTE + '"/>' + tx(52, 90, 'Bìa phản sáng', 11, MUTE, 800, 'middle')
    + '<path d="M180 40 L180 96" stroke="#38BDF8" stroke-width="3" stroke-dasharray="5 5"/>'
    + '<path d="M180 188 L180 146" stroke="' + O + '" stroke-width="3"/>'
    + num(150, 60, 1) + num(240, 160, 2) + num(150, 205, 3),
    'Góc quay thử');

  /* Công thức bài text dài */
  F.textdaicongthuc = svg(
    '<rect x="14" y="10" width="332" height="44" rx="10" fill="' + SOFT + '"/>' + num(32, 32, 1) + tx(50, 28, '2 dòng đầu: nỗi đau hoặc 1 cảnh', 13, BR, 800) + tx(50, 45, '“Mình từng khóc một mình trong căn bếp”', 12, MUTE, 600)
    + '<rect x="14" y="62" width="332" height="44" rx="10" fill="#fff" stroke="' + LINE + '"/>' + num(32, 84, 2) + tx(50, 80, 'Chuyện xảy ra: 3 đến 5 đoạn ngắn', 13, BR, 800) + tx(50, 97, 'Mỗi đoạn 2 đến 3 dòng, xuống dòng đều', 12, MUTE, 600)
    + '<rect x="14" y="114" width="332" height="44" rx="10" fill="#fff" stroke="' + LINE + '"/>' + num(32, 136, 3) + tx(50, 132, 'Điều mình nhận ra và điều mình đổi', 13, BR, 800) + tx(50, 149, 'Một câu, không giảng đạo lý', 12, MUTE, 600)
    + '<rect x="14" y="166" width="332" height="44" rx="10" fill="' + SOFT + '"/>' + num(32, 188, 4) + tx(50, 184, 'Kết: 1 câu hỏi hoặc lời mời nhẹ', 13, BR, 800) + tx(50, 201, '“Chị em có ai từng như vậy không?”', 12, MUTE, 600),
    'Công thức bài text dài');
})();

/* ---------- Nội dung hướng dẫn ----------
   fx: công thức, các mảnh viết trong [] là chỗ điền. vd: ví dụ đã điền cho Hạnh. steps: [chữ, đường đi bấm (không bắt buộc)] */
var GUIDES = [
  { k: 'nganh', t: 'Chốt câu ngách: “Mình giúp ai, chuyện gì”', time: '20 phút', frame: null,
    why: 'Câu này hiện lên ảnh bìa, phần giới thiệu và bài đầu tiên. Người lạ nhìn 2 giây phải hiểu Hạnh là ai.',
    fx: ['Mình giúp', '[AI]', '[LÀM ĐƯỢC GÌ]'],
    vd: ['Mình giúp', '[chị em 30–45 tuổi]', '[sống nhẹ và đẹp hơn, từ chuyện da đến chuyện nhà]'],
    steps: [
      ['Mở Ghi chú trên điện thoại, đặt tên “Kênh của Hạnh”.'],
      ['Viết dòng “AI?”. Gợi ý: chị em 30–45 tuổi, mẹ bỉm, vợ đang mệt chuyện nhà, chị em hay nổi mụn vì stress. Chọn 1 nhóm nghe thương nhất.'],
      ['Viết dòng “CHUYỆN GÌ?”. Chọn tối đa 2: hôn nhân và làm mẹ, phụ nữ sống cho mình, da nói thật.'],
      ['Ghép vào công thức ở trên, viết thành 1 câu.'],
      ['Đọc to thành tiếng. Không đọc nổi trong 1 hơi thì cắt bớt.'],
      ['Đưa cho 1 người quen đọc 2 giây rồi hỏi: “Chị này giúp ai?”. Họ nói đúng thì xong.'],
      ['Chụp màn hình ghi chú, ghim lại. Từ giờ mọi bài và ảnh đều theo câu này.']
    ],
    xong: ['Có 1 câu, đọc được trong 1 hơi', 'Người quen đọc 2 giây nói đúng Hạnh giúp ai'] },

  { k: 'truc', t: 'Chọn 2 trục nội dung và kho 10 câu chuyện', time: '25 phút', frame: null,
    why: 'Nói chuyện chị em để kênh lớn, lồng nghề spa để có khách. Có kho chuyện thật thì không bao giờ hết ý.',
    fx: ['Trục A', '[đời sống, hôn nhân, triết lý]', '+', 'Trục B', '[da và nghề spa nói thật]'],
    vd: ['Trục A', '[hôn nhân, làm mẹ, phụ nữ sống cho mình: khoảng 65% bài]', '+', 'Trục B', '[da nói thật, chuyện nghề: khoảng 35% bài]'],
    steps: [
      ['Chép 2 trục ở trên vào Ghi chú.'],
      ['Bấm hẹn giờ 15 phút. Không sửa, không chê, chỉ viết.'],
      ['Mỗi chuyện 1 dòng. Gợi ý cho đủ 10: lần cãi chồng nhớ nhất; lần khách khóc trong tiệm; lần mệt nhất khi làm mẹ; một lần mình tư vấn sai; câu mẹ từng dặn; lần mình muốn bỏ nghề; một thói quen nhỏ giữ nhà êm; điều mình ước biết sớm hơn; lần được chồng hoặc con làm cảm động; điều khách hay hiểu sai về da.'],
      ['Khi hết giờ, khoanh 3 chuyện thấy nghẹn nhất. Đây là 3 bài đầu tiên.'],
      ['Gạch dưới chuyện nào thuộc Trục A, chuyện nào thuộc Trục B để biết cân bằng.']
    ],
    xong: ['Có đủ 10 dòng', 'Đã khoanh 3 chuyện mạnh nhất'] },

  { k: 'loai', t: 'Giữ trang cá nhân hay lập Page mới', time: '5 phút', frame: null,
    why: 'Bộ 7 bước: 1 tài khoản là 1 ngách. Hạnh đang có 5,6K theo dõi và khách quen ở trang cá nhân.',
    steps: [
      ['Gợi ý của mình: GIỮ trang cá nhân và bật chế độ chuyên nghiệp. Không lập Page mới trong 90 ngày đầu để khỏi chia sức.'],
      ['Chỉ nghĩ tới Page riêng khi: kênh đã có 10K theo dõi, hoặc Hạnh muốn tách hẳn nội dung bán dịch vụ.'],
      ['Nếu muốn có nút Nhắn tin to như Page: ghi “Nhắn mình qua Messenger” trong phần giới thiệu, và ghim 1 bài mời nhắn.'],
      ['Chốt và ghi vào Ghi chú: “Mình giữ trang cá nhân”. Đây là gợi ý, Hạnh và Quỳnh quyết.']
    ],
    xong: ['Đã chốt giữ trang cá nhân hoặc lập Page'] },

  { k: 'quansat', t: 'Nhờ Claude trong Chrome phân tích kênh viral, rồi ghi chú lại để học', time: '30 phút', frame: null,
    why: 'Không cần ngồi xem và tự ghi 30 Reel. Claude (bản Pro Hạnh đã có) chạy ngay trong trình duyệt Chrome, tự mở kênh Facebook, đọc các Reel và chỉ ra điều lặp lại. Việc của Hạnh là đọc kết quả, kiểm lại vài chỗ rồi chép vào Ghi chú để học.',
    prompt: { label: 'Câu lệnh gửi Claude (dán vào khung chat của Claude trong Chrome)',
      text: 'Mình đang học cách làm Reel Facebook từ kênh viral. Hãy mở trang Reels của kênh Giang Ơi: https://www.facebook.com/giangoivlog/reels/\n\nChọn 8 Reel có nhiều lượt xem nhất trên trang đó. Với mỗi Reel, ghi cho mình, bằng tiếng Việt:\n1. Lượt xem\n2. Cảnh quay (quay ở đâu, ai xuất hiện, góc quay)\n3. Chữ trên hình (nếu có, chép đúng chữ)\n4. Độ dài\n5. 3 giây đầu: họ mở đầu bằng gì\n\nRồi viết đúng 5 điều lặp lại ở nhiều Reel (cùng kiểu cảnh, cùng cỡ chữ, cùng kiểu mở đầu). Cuối cùng gợi ý 1 điều mình làm được ngay tuần này và 1 điều để sau. Mình là chủ spa chăm da, kênh nói về hôn nhân, phụ nữ và chuyện nghề.\n\nChỉ ghi điều bạn thật sự nhìn thấy trên trang. Chỗ nào không xem được (ví dụ không nghe được tiếng) thì nói rõ là không xem được, đừng đoán.',
      note: 'Làm lần 2 với kênh HannahOlala: đổi link thành https://www.facebook.com/hannaholala1/reels/ và đổi yêu cầu thành “chỉ ghi cách mở đầu 3 giây đầu của 6 Reel”. Claude đọc được hình và chữ trên trang, thường không nghe được tiếng nói trong Reel, nên phần “nói gì” có thể thiếu. Hạnh mở thử 2 đến 3 Reel để kiểm lại.' },
    steps: [
      ['Cài Claude vào Chrome (làm 1 lần): mở Chrome Web Store, tìm “Claude”, bấm Thêm vào Chrome, đăng nhập bằng tài khoản Claude Pro.', ['Chrome Web Store', 'Tìm “Claude”', 'Thêm vào Chrome']],
      ['Ghim tiện ích Claude lên thanh Chrome để bấm cho nhanh.', ['Biểu tượng mảnh ghép', 'Ghim Claude']],
      ['Đăng nhập Facebook của Hạnh trong chính Chrome này, để Claude xem được trang Reels.'],
      ['Mở khung chat của Claude (bấm biểu tượng Claude), dán câu lệnh ở khung bên dưới và gửi. Claude tự mở kênh Giang Ơi và đọc.'],
      ['Đọc kết quả. Chỗ nào Hạnh thấy lạ thì mở đúng Reel đó ra xem lại. Claude có thể đọc sai chữ hoặc bỏ sót cảnh.'],
      ['Mở Ghi chú, chép lại đúng 5 điều lặp lại. Không chép hơn.'],
      ['Làm lại với kênh HannahOlala (đổi link trong câu lệnh), chỉ chép riêng 3 cách mở đầu 3 giây đầu.'],
      ['Chọn 1 điều Hạnh làm được ngay tuần này và 1 điều để sau, ghi vào Ghi chú.']
    ],
    xong: ['Claude chạy được trong Chrome của Hạnh', 'Ghi chú có 5 điều lặp lại của Giang Ơi', 'Ghi chú có 3 cách mở đầu của HannahOlala', 'Có 1 điều làm ngay và 1 điều để sau'],
    luu: 'Nếu Claude báo không mở được Facebook hoặc xin quyền truy cập, bấm Cho phép với trang facebook.com. Không gửi mật khẩu Facebook cho Claude. Không có Claude trong Chrome thì dùng cách dự phòng: chụp màn hình các Reel gửi cho ChatGPT hoặc Gemini kèm cùng câu lệnh.' },

  { k: 'chuyennghiep', t: 'Bật chế độ chuyên nghiệp và thông báo Kiếm tiền', time: '10 phút', frame: null,
    why: 'Chế độ chuyên nghiệp cho Hạnh thấy số liệu và màn hình Kiếm tiền. Không bật thì tuần 4 không soi số được.',
    steps: [
      ['Mở trang cá nhân của Hạnh trên điện thoại.', ['Facebook', 'Trang cá nhân']],
      ['Chạm vào dấu ba chấm cạnh nút chỉnh sửa, tìm mục “Bật chế độ chuyên nghiệp”.', ['Trang cá nhân', '⋯', 'Chế độ chuyên nghiệp']],
      ['Bấm bật và đọc lướt các thông báo của Facebook rồi đồng ý.'],
      ['Mở lại, vào Bảng điều khiển chuyên nghiệp.', ['Bảng điều khiển chuyên nghiệp']],
      ['Tìm mục Kiếm tiền, bật thông báo để Facebook báo khi đủ điều kiện.', ['Bảng điều khiển', 'Kiếm tiền', 'Thông báo']],
      ['Chụp màn hình mục Kiếm tiền để tuần 4 so sánh.']
    ],
    xong: ['Đã thấy Bảng điều khiển chuyên nghiệp', 'Đã bật thông báo Kiếm tiền'],
    luu: 'Tên mục trên Facebook thay đổi thường xuyên. Nếu không thấy đúng chữ, tìm mục có chữ “chuyên nghiệp” hoặc “Kiếm tiền”.' },

  { k: 'thanhtoan', t: 'Cài thanh toán và thuế (15 bước có ảnh)', time: '10 phút', frame: null,
    why: 'Làm theo đúng từng ảnh là xong phần thuế và thanh toán để nhận tiền từ Facebook. Hướng dẫn và ảnh lấy từ bài của Quỳnh. Chữ viết tay đỏ, vòng khoanh vàng và đỏ trong ảnh là chỗ cần điền và cần bấm. Tên trong ảnh là tên của Quỳnh làm ví dụ, Hạnh điền tên của Hạnh.',
    steps: [
      ['Vào Bảng điều khiển chuyên nghiệp, mục Kiếm tiền, bấm thiết lập thanh toán. Chưa thấy mục này (chưa đủ điều kiện) thì bỏ qua, quay lại khi nó hiện.', ['Bảng điều khiển', 'Kiếm tiền', 'Thiết lập thanh toán']],
      ['Bước 1. Điền TÊN và HỌ đúng như trên căn cước, KHÔNG DẤU, viết HOA. Ví dụ: Tên LAN, Họ NGUYEN. Quốc gia chọn Việt Nam, bấm Tiếp.', null, ['thue/01.jpg']],
      ['Bước 2. Loại hình doanh nghiệp: chọn CÁ NHÂN. Nhớ kỹ, chọn sai là rắc rối về sau. Bấm Tiếp.', null, ['thue/02.jpg']],
      ['Bước 3. Điền lại Tên, Tên đệm (nếu có), Họ và ngày tháng năm sinh. Vẫn KHÔNG DẤU. Bấm Tiếp.', null, ['thue/03.jpg']],
      ['Bước 4. Điền ĐỊA CHỈ và TỈNH đúng như trên căn cước. Thêm số điện thoại, email. Ô Mã số thuế (TIN): nhập SỐ CĂN CƯỚC 12 SỐ. Bấm Tiếp.', null, ['thue/04.jpg']],
      ['Bước 5. Chọn “Liên kết tài khoản ngân hàng theo cách thủ công”, điền thông tin ngân hàng của chính Hạnh, bấm Kết nối phương thức thanh toán.', null, ['thue/05.jpg']],
      ['Bước 6. Bấm THÊM THÔNG TIN THUẾ.', null, ['thue/06.jpg']],
      ['Bước 7. Bấm TIẾP TỤC DƯỚI TÊN của bạn.', null, ['thue/07.jpg']],
      ['Bước 8. Câu “Bạn có phải công dân Hoa Kỳ…”: chọn KHÔNG.', null, ['thue/08.jpg']],
      ['Bước 9. Câu “Bạn có đang nhận thanh toán thay người khác…”: chọn KHÔNG. Bấm Tiếp theo.', null, ['thue/09.jpg']],
      ['Bước 10. Kéo xuống chọn quốc gia VIETNAM. Tick ô “Tôi có Mã số thuế không phải của Hoa Kỳ”, kiểm tra lại mã số đã điền sẵn.', null, ['thue/10.jpg']],
      ['Bước 11. Chọn “Dịch vụ sẽ KHÔNG được thực hiện trực tiếp trong lãnh thổ Hoa Kỳ”. Bấm Tiếp theo.', null, ['thue/11.jpg']],
      ['Bước 12. Màn hình BÁO ĐỎ? Đừng hoảng. Việt Nam không có hiệp định thuế này với Mỹ nên Facebook sẽ khấu trừ 30% trên phần thu nhập đến từ Hoa Kỳ. Bình thường, ai ở Việt Nam cũng vậy. Cứ bấm Tiếp theo.'],
      ['Bước 13. Tick ô xác nhận. Ô Chữ ký: nhập HỌ TÊN GIỐNG HỆT như đã khai ở trên. Nếu ngày bị báo lỗi, chỉnh lùi hoặc tiến 1 ngày theo múi giờ. Bấm Next.', null, ['thue/13.jpg']],
      ['Bước 14. Tick “Giống địa chỉ thường trú”. Bấm Tiếp theo.', null, ['thue/14.jpg']],
      ['Bước 15. Hiện chữ xanh “Thông tin thuế của bạn đã đầy đủ”, loại tờ khai W-8BEN là THÀNH CÔNG. Bấm Xong.', null, ['thue/15.jpg']]
    ],
    xong: ['Thấy chữ xanh “Thông tin thuế của bạn đã đầy đủ”, loại tờ khai W-8BEN', 'Đã cài tài khoản ngân hàng nhận tiền'],
    luu: '3 điều phải nhớ. (1) Tên, địa chỉ, ngày sinh phải KHỚP 100% với căn cước, sai một chữ là bị kẹt tiền. (2) Chỉ điền trong ứng dụng Facebook chính chủ. TUYỆT ĐỐI không gửi số căn cước, số tài khoản cho ai nhắn tin “hỗ trợ bật kiếm tiền”. (3) Làm xong phần này là đã sẵn sàng nhận tiền, còn bật được hay chưa tuỳ kênh đã đủ điều kiện chưa. Chưa thấy mục thanh toán thì làm sau, đừng làm qua trang lạ.' },

  { k: 'avatar', t: 'Đổi ảnh đại diện', time: '15 phút', frame: 'avatar',
    exs: [{ src:'img/vd/avatar-quynh.jpg', cap:'Ví dụ thật: ảnh đại diện của Quỳnh. Mặt chiếm khoảng nửa khung, cười, nhìn thẳng, nền sáng và mờ phía sau.' }],
    why: 'Ảnh đại diện nhỏ xíu, người ta chỉ nhận ra mặt và nụ cười.',
    steps: [
      ['Chọn buổi sáng, đứng gần cửa sổ, ánh sáng chiếu vào mặt, không đứng ngược sáng.'],
      ['Nhờ ai chụp hoặc tự chụp bằng chế độ làm đẹp của iPhone. Chụp 10 tấm: mặt chiếm khoảng một nửa khung, nhìn thẳng, cười nhẹ.'],
      ['Chọn 1 tấm mặt rõ nhất, không kính đen, không ảnh nhóm.'],
      ['Cắt vuông, mặt nằm giữa.'],
      ['Đổi ảnh: chạm vào ảnh đại diện, chọn ảnh mới.', ['Trang cá nhân', 'Ảnh đại diện', 'Chọn ảnh']],
      ['Nhìn lại ở kích cỡ nhỏ trên bài viết: vẫn thấy mặt rõ thì xong.']
    ],
    xong: ['Ảnh đại diện sáng, thấy rõ mặt khi nhỏ'] },

  { k: 'bia', t: 'Làm ảnh bìa bằng ChatGPT (theo gợi ý của app)', time: '25 phút', frame: 'bia',
    exs: [{ src:'img/vd/bia-quynh.jpg', cap:'Ví dụ thật: ảnh bìa của Quỳnh. Chữ lớn nằm giữa, người thật nằm bên phải, góc dưới trái chừa cho ảnh đại diện. Hạnh làm đơn giản hơn: chỉ 1 câu dưới 8 chữ.' }],
    why: 'Ảnh bìa là biển hiệu của kênh. Làm giống app Xây Nhân Hiệu: dùng chính ảnh thật của Hạnh làm gốc, nhờ ChatGPT biến thành ảnh bìa có sẵn chữ tiêu đề. Không dùng ảnh người lạ do AI tự vẽ.',
    fx: ['Giúp', '[AI]', '[điều gì]'],
    vd: ['Giúp', '[chị em]', '[sống nhẹ, da đẹp]'],
    prompt: { label: 'Câu lệnh dự phòng (dùng khi chưa có prompt từ Sửa Kênh)',
      text: 'Using the uploaded photo of this person as reference, transform it into a wide Facebook cover image (aspect ratio about 16:9). Keep the face natural and recognizable. Soft warm beige and dusty-rose background, clean and minimal, the person on the right side, keep the bottom-left corner uncluttered. Draw this Vietnamese title text directly on the image, exactly as written, with correct diacritics: "GIÚP CHỊ EM SỐNG NHẸ VÀ ĐẸP HƠN". Large bold dark-brown font that is easy to read on a phone. No prices, no logos, no extra text.',
      note: 'Thay câu trong dấu ngoặc kép bằng câu ngách của Hạnh (dưới 8 chữ). Tốt nhất dùng prompt riêng do Sửa Kênh tạo, vì nó khớp với định vị đã chốt.' },
    steps: [
      ['Làm Sửa Kênh trong app trước (ngày 2). Kết quả có mục “Gợi ý ảnh bìa phù hợp” kèm prompt có sẵn.', ['App Xây Nhân Hiệu', 'Sửa Kênh', 'Gợi ý ảnh bìa phù hợp']],
      ['Chọn 1 ảnh chân dung rõ mặt, sáng, của chính Hạnh (không ảnh nhóm, không kính đen).'],
      ['Mở ChatGPT. TẢI ẢNH CHÂN DUNG LÊN TRƯỚC, rồi mới dán prompt.', ['ChatGPT', 'Dấu +', 'Tải ảnh lên']],
      ['Bấm Copy prompt trong app (hoặc hiện ở khung bên dưới), dán nguyên văn vào ChatGPT. Prompt đã bảo ChatGPT vẽ luôn chữ tiêu đề tiếng Việt, không cần ghép chữ thêm.'],
      ['Đọc kỹ từng chữ trên ảnh. Sai dấu thì nhắn: “Sửa chữ … thành …, giữ nguyên bố cục”.'],
      ['Tải ảnh về điện thoại.'],
      ['Đổi ảnh bìa: vào trang cá nhân, chạm biểu tượng máy ảnh trên ảnh bìa, tải ảnh lên.', ['Trang cá nhân', 'Biểu tượng máy ảnh', 'Tải ảnh lên']],
      ['Xem thử trên điện thoại và máy tính. Chữ bị cắt hoặc bị ảnh đại diện che thì nhắn ChatGPT dời chữ.']
    ],
    xong: ['Ảnh bìa có đúng 1 câu dưới 8 chữ, chữ đúng dấu', 'Chữ không bị ảnh đại diện che'] },

  { k: 'gioithieu', t: 'Viết phần giới thiệu và chỗ để khách nhắn tin', time: '20 phút', frame: 'hoso',
    exs: [{ src:'img/vd/gioithieu-quynh.jpg', cap:'Ví dụ thật: phần giới thiệu của Quỳnh. Một câu “Giúp bạn…” nói rõ giúp ai và được gì, kèm nghề và nơi ở.' }],
    why: 'Phần giới thiệu trả lời 3 câu: Hạnh giúp ai, mỗi ngày kênh có gì, muốn hỏi thì làm gì.',
    fx: ['Mình giúp', '[AI]', '[làm được gì]', '. Mỗi ngày mình chia sẻ', '[loại nội dung]', '. Đang gặp', '[vấn đề]', '? Nhắn mình nhé.'],
    vd: ['Mình giúp', '[chị em 30–45 tuổi]', '[sống nhẹ và đẹp hơn]', '. Mỗi ngày mình chia sẻ', '[chuyện nhà, chuyện da, chuyện nghề spa]', '. Đang gặp', '[chuyện da hay chuyện nhà]', '? Nhắn mình nhé.'],
    steps: [
      ['Chép công thức vào Ghi chú và điền các chỗ trong ngoặc vuông.'],
      ['Đọc lại: có câu hứa “trị dứt điểm”, “100%”, ghi giá không? Có thì xoá (Facebook từ chối bài, bộ 7 bước cũng cấm ghi số tiền).'],
      ['Phần giới thiệu ngắn trên trang cá nhân có giới hạn số chữ. Nếu dài quá, giữ câu đầu và câu cuối. Phần còn lại để ở mục chi tiết.'],
      ['Chỉnh: vào trang cá nhân, chọn Chỉnh sửa, tìm mục Tiểu sử hoặc Giới thiệu.', ['Trang cá nhân', 'Chỉnh sửa trang cá nhân', 'Tiểu sử']],
      ['Nhớ bật cho phép mọi người nhắn tin cho mình.', ['Cài đặt', 'Quyền riêng tư', 'Tin nhắn']],
      ['Đổi tên hiển thị thêm chữ ngách: ví dụ “Kim Hạnh · Chăm da”.'],
      ['Nhờ 1 người lạ mở trang, đếm 2 giây, nói họ hiểu gì. Họ nói đúng là xong.']
    ],
    xong: ['Giới thiệu nói rõ giúp ai và cách nhắn', 'Không có lời cam kết tuyệt đối, không có giá'] },

  { k: 'baigt', t: 'Viết 3 bài tự giới thiệu (text dài)', time: '45 phút', frame: 'textdaicongthuc',
    why: 'Text dài là dạng xây niềm tin mạnh nhất. 3 bài đầu cho người mới vào trang biết Hạnh là ai.',
    steps: [
      ['Mở Ghi chú, lấy 3 chuyện đã khoanh ở ngày 1.'],
      ['Bài 1 “Mình là ai”: nghề gì, bao lâu, vì sao ở lại với nghề này.'],
      ['Bài 2 “Vì sao mình lập kênh này”: điều chị em hay âm thầm chịu mà mình nhìn thấy.'],
      ['Bài 3 “Kênh này dành cho ai”: mời đúng nhóm khách của câu ngách.'],
      ['Mỗi bài theo 4 bước ở hình. Tự viết bằng chuyện thật của Hạnh, mỗi đoạn 2 đến 3 dòng.'],
      ['Hai dòng đầu phải khiến người ta muốn bấm “Xem thêm”.'],
      ['Đọc to lại, bỏ chữ “rất, vô cùng”, bỏ câu giảng đạo lý.']
    ],
    xong: ['Có 3 bài nháp, mỗi bài 150 đến 300 chữ'] },

  { k: 'gocquay', t: 'Chọn góc sáng và quay thử', time: '30 phút', frame: 'gocquay',
    why: 'Hình rõ và sáng tạo cảm giác chuyên nghiệp hơn bất kỳ món đồ nào.',
    steps: [
      ['Chọn chỗ gần cửa sổ vào buổi sáng, mặt hướng về phía ánh sáng.'],
      ['Gắn điện thoại lên giá, đặt ngang tầm mắt, quay dọc.'],
      ['Bật lưới trong máy ảnh và khoá lấy nét.'],
      ['Đặt đèn nhỏ chếch bên phải, tấm bìa trắng bên trái để hắt sáng.'],
      ['Quay 15 giây nói “Xin chào” ở 3 góc khác nhau.'],
      ['Xem lại ở cỡ nhỏ trên điện thoại, chọn góc mặt sáng đều và không bóng gắt.'],
      ['Chụp lại góc đó (đánh dấu sàn) để lần sau đặt đúng chỗ.']
    ],
    xong: ['Có 1 góc quay cố định, mặt sáng đều'] },

  { k: 'sanmau', t: 'Săn bài mẫu đã thắng và copy mô hình, không copy bài', time: '45 phút', frame: null,
    why: 'Không cần nghĩ từ đầu. Bài đã có 100+ chia sẻ cho biết kiểu mở và kiểu viết người ta thích.',
    fx: ['Giữ:', 'cấu trúc', '| Đổi:', 'hook, ý chính, ví dụ, bố cục, định dạng'],
    steps: [
      ['Mở Facebook, vào ô tìm kiếm, gõ 1 từ khoá của ngách, ví dụ “làm vợ”, “mẹ chồng”, “chăm da”.', ['Tìm kiếm', 'Bài viết']],
      ['Thêm “K shares” hoặc chọn mục bài viết có nhiều chia sẻ.'],
      ['Mở bài, xem số chia sẻ. Chỉ lưu bài từ 100 chia sẻ trở lên (tốt nhất 1.000+).'],
      ['Chụp màn hình lưu vào thư mục “Bài mẫu”.'],
      ['Ghi vào bảng: hook (câu đầu), dạng bài, vì sao hay.'],
      ['Làm đủ 10 bài.'],
      ['Chọn 3 bài. Viết phiên bản của Hạnh: giữ cấu trúc, đổi hết hook, ý chính, ví dụ, bố cục. Không dùng lại câu chữ.']
    ],
    xong: ['Có 10 bài mẫu trong thư mục', 'Đã làm thử 3 bản của Hạnh'] },

  { k: 'lenlich', t: 'Lên lịch bài cả tuần', time: '40 phút', frame: null,
    why: 'Lên lịch xong thì kênh vẫn đăng đều dù Hạnh bận tiệm.',
    steps: [
      ['Mở Meta Business Suite (link ở ngày 7) trên máy tính hoặc điện thoại.', ['business.facebook.com/latest']],
      ['Chọn Tạo bài viết, dán nội dung bài.', ['Tạo bài viết']],
      ['Kéo xuống chọn Lên lịch, đặt ngày giờ theo bảng giờ gợi ý: 7h30, 10h30, 13h, 17h, 20h.', ['Lên lịch', 'Chọn ngày giờ']],
      ['Nhớ lên lịch kèm bình luận (câu hỏi mở hoặc lời mời nhẹ).'],
      ['Làm cho 3 bài mỗi ngày trong 7 ngày tới.'],
      ['Nếu không thấy trang cá nhân trong Business Suite thì làm theo cách thủ công: đặt báo thức theo các giờ trên và đăng tay.'],
      ['Mở danh sách bài đã lên lịch, kiểm tra đủ 21 bài, đủ giờ.']
    ],
    xong: ['Đã lên lịch hoặc đặt nhắc đủ 7 ngày tới'],
    luu: 'Business Suite lên lịch rõ ràng cho Page. Với trang cá nhân có thể không có chức năng này, lúc đó cứ đăng tay theo giờ gợi ý.' }
];


/* ---------- Tuần 1 đi bằng app Xây Nhân Hiệu (Quỳnh 11/30): những gì làm ở tuần 1 đều có sẵn trong app,
   trang này chỉ dẫn đường (link mở thẳng từng mục) và tự tick theo những gì khách đã làm trong app ---------- */
Object.assign(LINKS, {
  APP_HOME: 'https://hesinhthaihieu.com/webxaynhanhieu/',
  APP_DV:   'https://hesinhthaihieu.com/webxaynhanhieu/#dinh-vi',
  APP_SK:   'https://hesinhthaihieu.com/webxaynhanhieu/#sua-kenh',
  APP_DD:   'https://hesinhthaihieu.com/webxaynhanhieu/#dinh-dang-content',
  APP_KHO:  'https://hesinhthaihieu.com/webxaynhanhieu/#kho-content',
  APP_HOOK: 'https://hesinhthaihieu.com/webxaynhanhieu/#kho-hook',
  APP_VIET: 'https://hesinhthaihieu.com/webxaynhanhieu/#viet-content',
  APP_TC:   'https://hesinhthaihieu.com/webxaynhanhieu/#tai-che-viral',
  APP_LICH: 'https://hesinhthaihieu.com/webxaynhanhieu/#lich-dang',
  APP_DAY:  'https://hesinhthaihieu.com/webxaynhanhieu/#day-bai',
  APP_ANH:  'https://hesinhthaihieu.com/webxaynhanhieu/#tao-anh'
});
/* Ô nào tự tick khi app ghi nhận khách đã làm: khoá ô -> điều kiện (xem appOk trong index.html) */
const AUTO = { d1_l2:'dv', d2_l2:'audit', d4_l2:'posts3', d7_l0:'cal' };
(function () {
  function set(d, title, hoc, lam, quay) { var x = DAYS[d - 1]; if (title) x[0] = title; x[1] = hoc; x[2] = lam; if (quay) x[3] = quay; }
  set(1, 'Làm Định Vị trong app Xây Nhân Hiệu', ['Đọc {{BC7_1|Bước 1}} của {{BC7|bộ 7 bước}}, chỉ đọc phần “Làm theo thứ tự” (10 phút)'], [
    'Mở app Xây Nhân Hiệu, đăng nhập bằng đúng email đang dùng ở trang này. {{APP_HOME|Mở app Xây Nhân Hiệu}} (2 phút). Gói 1:1 được dùng app miễn phí 1 tháng, chưa vào được thì nhắn Quỳnh.',
    'Bấm hẹn giờ 10 phút, nhớ lại 10 chuyện thật của Hạnh, mỗi chuyện 1 dòng, để trả lời Định Vị dễ hơn. {{GD:truc|Xem 10 gợi ý nhớ chuyện}}',
    'Làm Định Vị: trả lời hết các câu hỏi rồi bấm tạo kết quả. {{APP_DV|Mở Định Vị trong app}} (20 đến 30 phút). Làm xong ô này tự tick.',
    'Đọc kết quả: kết luận định vị, công thức, trục chính và trụ phụ. Chỗ nào chưa đúng thì sửa ngay trong app (5 phút). Kết quả cũng hiện ở tab {{TAB:pos|Định vị}} của trang này.',
    'Đọc to công thức định vị 1 lần, không đọc nổi trong 1 hơi thì rút ngắn. {{GD:nganh|Xem cách rút câu ngách}}',
    'Chốt giữ trang cá nhân hay lập Page. {{GD:loai|Xem gợi ý}} (3 phút)'
  ]);
  set(2, 'Sửa Kênh trong app, bật chế độ chuyên nghiệp', ['Cài Claude vào Chrome nếu chưa có (làm 1 lần). {{GD:quansat|Xem cách cài và dùng Claude trong Chrome}}', 'Kênh cần phân tích: {{GIANG|Giang Ơi}} và {{HANNAH|HannahOlala}}, Claude tự mở và đọc'], [
    'Mở Claude trong Chrome, dán câu lệnh có sẵn để Claude tự xem kênh Giang Ơi và HannahOlala, đọc kết quả rồi chép 5 điều lặp lại và 3 cách mở đầu vào Ghi chú để học. {{GD:quansat|Xem câu lệnh}} (20 phút)',
    'Chụp màn hình ảnh đại diện, ảnh bìa, phần giới thiệu, bio và bài ghim hiện tại của Hạnh trên Facebook (5 phút)',
    'Mở Sửa Kênh, tải các ảnh đã chụp lên, dán bio rồi bấm chấm kênh. {{APP_SK|Mở Sửa Kênh trong app}} (10 phút). Làm xong ô này tự tick.',
    'Đọc điểm app chỉ ra và ghi 3 việc sửa trước vào Ghi chú (5 phút)',
    'Bật chế độ chuyên nghiệp. {{GD:chuyennghiep|Xem đường bấm từng bước}} (10 phút)',
    'Cài thanh toán và thuế. {{GD:thanhtoan|Xem từng bước}} (10 phút)'
  ]);
  set(3, 'Sửa ảnh đại diện, ảnh bìa, giới thiệu', ['Mở lại kết quả Sửa Kênh của hôm qua để làm theo. {{APP_SK|Mở Sửa Kênh}}'], [
    'Đổi ảnh đại diện: mặt rõ, sáng, mỉm cười. {{GD:avatar|Xem hình nên và đừng}} (15 phút)',
    'Làm ảnh bìa bằng ChatGPT: tải ảnh chân dung của Hạnh lên, dán prompt ảnh bìa lấy từ Sửa Kênh. {{GD:bia|Xem từng bước và câu lệnh}} (25 phút)',
    'Viết phần giới thiệu theo công thức. {{GD:gioithieu|Xem công thức và ví dụ}} (20 phút)',
    'Chụp lại và chấm kênh lần nữa trong Sửa Kênh để xem điểm có lên không. {{APP_SK|Mở Sửa Kênh}} (5 phút)',
    'Nhờ 1 người lạ mở trang trong 2 giây rồi nói Hạnh làm gì. Nói đúng là xong.'
  ]);
  set(4, 'Viết 3 bài tự giới thiệu trong app', ['Đọc {{BC7_2|Bước 2}} ({{TAB:fmt|7 dạng bài}}) trong {{BC7|bộ 7 bước}}'], [
    'Mở Viết Content, nhập chủ đề “Mình là ai”, để app viết bản nháp theo giọng của Hạnh (lấy từ Định Vị). {{APP_VIET|Mở Viết Content}}',
    'Sửa nháp bằng chuyện thật của Hạnh, mỗi đoạn 2 đến 3 dòng. {{GD:baigt|Xem công thức và các bước}}',
    'Lưu đủ 3 bài vào Kho Content: mình là ai, vì sao lập kênh, kênh dành cho ai. Có đủ 3 bài thì ô này tự tick.',
    'Hook chưa mạnh thì đổi bằng {{APP_HOOK|Kho Hook}}. Hai dòng đầu đánh vào nỗi đau hoặc 1 cảnh, không ghi giá, không hứa kết quả.'
  ]);
  set(5, null, ['Đọc nhanh {{CREATORS|hướng dẫn tạo nội dung của Facebook}} phần Reels'], [
    'Mở tab {{TAB:gear|Đồ nghề}}, bấm “Mua ở Shopee” 3 món “nên có” (10 phút)',
    'Trong lúc chờ hàng: thử góc sáng bằng điện thoại và giá đỡ sẵn có. {{GD:gocquay|Xem hình góc quay}}',
    'Quay thử 15 giây nói “Xin chào” ở 3 góc, chọn góc đẹp nhất'
  ]);
  set(6, 'Săn bài mẫu trong Kho Content', ['Học cách lọc “K shares” trên Facebook ({{BC7_4|Bước 4}})', 'Xem {{SAPO|bài về viết content trên Facebook}}'], [
    'Mở Kho Content, lấy 10 bài viral hợp ngách chị em, hôn nhân, gia đình. {{APP_KHO|Mở Kho Content}}. Tự tìm thêm trên Facebook: {{GD:sanmau|Xem từng bước}}',
    'Tái chế: dán bài mẫu vào Tái Chế Content Viral, app giữ cấu trúc và đổi hook, ý, ví dụ. {{APP_TC|Mở Tái Chế Content Viral}}',
    'Xem lại các {{APP_DD|Dạng Content}} trong app và {{TAB:fmt|dạng bài}} ở trang này, ghi dạng nào hợp bài mẫu'
  ]);
  set(7, 'Lên lịch tuần đầu trong app', ['Xem tab Lịch trong app và cách đặt giờ đăng. {{APP_LICH|Mở Lịch Đăng Bài}}'], [
    'Mở Lịch Đăng Bài, nói mục tiêu tuần để AI gợi ý chủ đề, xếp 7 ngày tới mỗi ngày 3 bài. {{APP_LICH|Mở Lịch Đăng Bài}}. Có bài trong lịch thì ô này tự tick.',
    'Đăng theo lịch. Nếu dùng Meta Business Suite thì chép lịch sang. {{GD:lenlich|Xem từng bước}} (không có chức năng cho trang cá nhân thì đặt nhắc giờ đăng tay)',
    'Bài nào đã đăng thì lấy gợi ý bình luận ở Đẩy Bài và CTA Comment. {{APP_DAY|Mở Đẩy Bài}}',
    'Đọc lại phần giới thiệu, soát lỗi chính tả'
  ]);
})();

/* Ví dụ thật lấy từ bài của Quỳnh (bình luận bài "7 dạng bài ra tiền") */
FORMATS.textnen.ex = { src:'img/vd/textnen-quynh.jpg', cap:'Ví dụ thật của Quỳnh: bài nền màu 5 câu ngắn, 450 lượt thích, 16,9K lượt xem.' };
FORMATS.textngan.ex = { src:'img/vd/textngan-quynh.jpg', cap:'Ví dụ thật của Quỳnh: text ngắn câu đầu đấm thẳng vào ý chính, 3K lượt thích, 217K lượt xem.' };
FORMATS.textdai.ex = { src:'img/vd/textdai-quynh.jpg', cap:'Ví dụ thật của Quỳnh: bài kể chuyện xuống dòng nhiều, mỗi đoạn 1 đến 2 câu, câu đầu mạnh để người ta bấm “Xem thêm”.' };
FORMATS.anhchu.ex = { src:'img/vd/anhchu-quynh.jpg', cap:'Ví dụ thật của Quỳnh (dạng “Ảnh đơn”): một ảnh rõ nét có người thật, kèm vài dòng chữ ngắn, 19,2K lượt xem.' };
FORMATS.reelcam.ex = { src:'img/vd/reelcam-quynh.jpg', cap:'Ví dụ thật của Quỳnh: Reel nói thẳng camera, tiêu đề chữ to “Tiền đi là nghiệp đi”, 223K lượt xem.' };
/* Lời dặn của Quỳnh cho từng dạng (bình luận tác giả dưới bài “7 dạng bài ra tiền”) */
FORMATS.textnen.qn = ['Một câu ngắn trên nền màu. Dễ làm nhất, lan nhanh nhất.','Hợp với: câu nói chạm tim, câu hỏi gây tranh luận, sự thật ai cũng gật gù.','Viết DƯỚI 20 CHỮ. Dài quá Facebook tự bỏ nền màu.'];
FORMATS.textngan.qn = ['3 đến 5 dòng, đọc trong 10 giây.','Hợp với: một bài học, một nhận ra, một chuyện vui trong ngày.','Câu đầu phải ĐẤM THẲNG vào ý chính, không vòng vo. Đăng được NHIỀU NHẤT trong ngày vì viết nhanh.'];
FORMATS.textdai.qn = ['Bài kể chuyện hoặc hướng dẫn chi tiết. Đây là dạng GIỮ CHÂN người đọc lâu nhất.','Hợp với: câu chuyện thật, danh sách mẹo, hướng dẫn từng bước.','Câu đầu thật mạnh để người ta BẤM “XEM THÊM”. Xuống dòng nhiều, mỗi đoạn 1 đến 2 câu.'];
FORMATS.anhchu.qn = ['Một tấm ảnh kèm vài dòng chữ.','Hợp với: ảnh đời thường, ảnh hậu trường, ảnh trước và sau.','Ảnh RÕ NÉT, có người thật thì càng tốt. Chữ trên ảnh ngắn, đọc 2 giây là hiểu.'];
FORMATS.infographic.qn = ['Một ảnh tóm tắt kiến thức: danh sách, bảng so sánh, các bước.','Hợp với: “5 điều…”, “Nên và Không nên”, quy trình từng bước.','Đây là dạng người ta BẤM LƯU và CHIA SẺ nhiều nhất. Chèn TỪ KHÓA NGÁCH lên ảnh để Facebook hiểu bạn nói về gì.'];
FORMATS.album.qn = ['Nhiều ảnh trong một bài, người xem phải vuốt qua từng ảnh.','Hợp với: chia một bài dài thành 5 đến 10 ảnh, mỗi ảnh một ý. Ảnh 1 phải khiến người ta TÒ MÒ muốn vuốt tiếp.','TOÀN ẢNH hoặc TOÀN REELS. KHÔNG BAO GIỜ trộn lẫn.'];
FORMATS.reelcam.qn = ['Vẫn cần, nhưng KHÔNG PHẢI MỌI THỨ.','Chỉ cần ÍT NHẤT 3 Reels trong 90 ngày để đủ điều kiện. Không cần quay đẹp, cầm điện thoại nói một mẹo trong 30 giây là đủ.','Chỉ dùng NHẠC MIỄN PHÍ BẢN QUYỀN. Nhạc trend có thể làm mất quyền kiếm tiền.'];
const PHOI7 = ['Mỗi ngày có ÍT NHẤT 3 dạng khác nhau.','Một ý tưởng làm thành nhiều dạng: text dài → tách thành album → rút câu hay nhất làm text nền màu.','Cuối tuần xem dạng nào được tương tác cao nhất, tuần sau ĐĂNG NHIỀU HƠN dạng đó.','(Điều kiện kiếm tiền có thể khác nhau theo tài khoản, hãy xem màn hình Kiếm tiền của bạn.)'];

/* ---------- Infographic làm bằng ChatGPT (câu lệnh chép dán) và ảnh chữ làm bằng mẫu Canva (Quỳnh 11/30) ---------- */
FORMATS.infographic.prompt = {
  label: 'Câu lệnh cho ChatGPT làm infographic',
  text: 'Hãy vẽ cho mình 1 ảnh infographic dọc, tỉ lệ 4:5, để đăng Facebook.\n\nChủ đề: 3 bước chăm da cho người bận\n\nChữ trong ảnh (tiếng Việt có dấu, giữ đúng từng chữ, không tự thêm hay sửa):\n- Tiêu đề: 3 BƯỚC CHĂM DA CHO NGƯỜI BẬN\n- 1. Rửa mặt nhẹ, 1 phút\n- 2. Chống nắng mỗi sáng\n- 3. Ngủ trước 11 giờ\n- Dòng nhỏ ở góc dưới: Kim Hạnh\n\nPhong cách: nền màu be hoặc hồng đất nhạt, chữ nâu đậm to rõ để đọc được trên điện thoại, mỗi ý có số thứ tự lớn và 1 icon đơn giản, nhiều khoảng trống, gọn gàng. Không có ảnh người, không ghi giá, không có logo hay thương hiệu nào khác.',
  note: 'Chủ đề và các ý là ví dụ. Hạnh thay bằng chủ đề của mình (3 đến 5 ý, mỗi ý dưới 8 chữ). ChatGPT hay viết sai dấu tiếng Việt, nên đọc kỹ từng chữ. Sai chỗ nào thì nhắn tiếp: “Sửa chữ … thành …, giữ nguyên bố cục”. Không sửa được thì tải ảnh về, đổi chữ trong Canva.'
};
FORMATS.infographic.cau_truc = ['Chọn chủ đề và 3 đến 5 ý ngắn (mỗi ý dưới 8 chữ)', 'Chép câu lệnh bên dưới vào ChatGPT, thay chủ đề và các ý của Hạnh', 'Đọc lại từng chữ trong ảnh, sai thì nhắn ChatGPT sửa', 'Tải ảnh về, đăng kèm vài dòng chữ, chèn từ khoá ngách'];
FORMATS.anhchu.tools = [{ t:'🎨 Mở mẫu Canva làm ảnh chữ', u: LINKS.CANVA }];
FORMATS.anhchu.cau_truc = ['Mở mẫu Canva có sẵn, thay ảnh nền bằng ảnh sáng, rõ của Hạnh', 'Đổi chữ to (dưới 8 chữ), đặt ở nửa dưới, nền tối mờ', 'Thêm 1 dòng chú thích nhỏ, tải ảnh về rồi đăng'];

/* ---------- Kho bài đang viral cùng đề tài (tìm trên Facebook ngày 30/11/2026, link lấy bằng Share > Copy link hoặc link ảnh). 
   Số liệu là lúc xem. Chỉ để học cách làm, không chép nguyên. kind = dạng bài; tag: da = chăm da, hn = hôn nhân, phụ nữ ---------- */
const FB = 'https://www.facebook.com/photo/?fbid=';
const FBS = 'https://www.facebook.com/share/p/';
const RL = 'https://www.facebook.com/reel/';
const VIRAL = [
  { kind:'textnen', tag:'hn', u: FBS+'19rkE18p3G/', who:'Tú Quỳnh', hook:'Tiết kiệm là đổi vận. Ngủ sớm là sống thọ. Giữ miệng là tránh họa. Hiếu thuận là phước báu. Hòa khí có thể sanh tài.', st:'2,4K thích · 40 bình luận · 267 chia sẻ', note:'Bài nền màu 5 câu ngắn của chính Quỳnh, mỗi câu dưới 20 chữ.' },
  { kind:'anhchu', tag:'hn', u: FB+'122184495392803297', who:'Kim Tâm Đỗ', hook:'PHỤ NỮ CÀNG BIẾT “T.U”, CÀNG ĐẸP THEO NĂM THÁNG.', st:'3,6K thích', note:'Ảnh chữ lớn một câu duy nhất, đề tài phụ nữ và làm đẹp, rất sát Hạnh.' },
  { kind:'anhchu', tag:'hn', u: FB+'1115965401242609', who:'Nguyễn Trà Giang', hook:'SỐNG VỚI CHỒNG VÔ TÂM, ĐAU LÒNG HƠN CẢ CHỊU KHỔ…', st:'3,1K thích · 437 bình luận · 291 chia sẻ', note:'Ảnh người thật, chữ lớn 3 dòng, một dòng nhấn màu.' },
  { kind:'anhchu', tag:'hn', u: FB+'802088639410203', who:'Bs Nguyên', hook:'99% ông chồng sẽ yêu vợ hết lòng, nếu vợ làm được điều này…', st:'2,5K thích', note:'Câu mở có con số và lời hứa nhẹ, gợi tò mò.' },
  { kind:'anhchu', tag:'hn', u: FB+'704525822696875', who:'Bác Sĩ Hạnh', hook:'Phụ nữ bây giờ lạ thật…', st:'2,5K thích · 239 bình luận · 74 chia sẻ', note:'Ảnh chân dung đẹp, câu mở ngắn gợi tò mò.' },
  { kind:'anhchu', tag:'hn', u: FB+'1669504888515364', who:'Hôn nhân hạnh phúc', hook:'CÀNG BUÔNG, PHỤ NỮ CÀNG ĐẸP…', st:'2,1K thích', note:'Một câu in hoa, đối lập hai ý (buông và đẹp).' },
  { kind:'anhchu', tag:'hn', u: FB+'1227047629425101', who:'Youth Memories', hook:'PHỤ NỮ THÔNG MINH CHỌN ĐÀN ÔNG KẾT HÔN…', st:'1,6K thích · 53 bình luận · 1,2K chia sẻ', note:'Một ảnh đời thường đẹp, câu mở in hoa.' },
  { kind:'infographic', tag:'hn', u: FB+'122164129640972097', who:'Nguyễn Thanh Hải', hook:'23 ĐIỀU PHỤ NỮ THÔNG MINH CẦN NHỚ CẢ ĐỜI ĐỂ KHÔNG HỐI HẬN', st:'3,7K thích · 463 bình luận · 472 chia sẻ', note:'Ảnh bìa tiêu đề “N điều” rõ ràng, danh sách đánh số nằm ở phần chữ bên dưới. Đúng mẫu “5 điều…”.' },
  { kind:'infographic', tag:'hn', u: FB+'1179887397476265', who:'Nguyễn Mạnh Cường', hook:'15 ĐIỀU TẠO NÊN MỘT NGƯỜI PHỤ NỮ TUYỆT VỜI', st:'1,1K thích · 122 bình luận · 211 chia sẻ', note:'Ảnh tiêu đề lớn, danh sách 15 ý đánh số ngay dưới. Hạnh làm gọn hơn: 3 đến 5 ý.' },
  { kind:'anhchu', tag:'da', u: FB+'1304747021814495', who:'Cỏ mềm HomeLab', hook:'“VŨ KHÍ BÍ MẬT” CHO LÀN DA TRẺ HƠN TUỔI THẬT', st:'4,6K thích · 150 bình luận · 114 chia sẻ', note:'Đề tài da, mở bằng “bí mật” và thói quen nhỏ. Bài có nhắc sản phẩm, Hạnh chỉ học cách mở đầu, không gắn thương hiệu.' },
  { kind:'album', tag:'da', u: FB+'28422714494024227', who:'Thủy Anh Lê (album)', hook:'Ở tuổi ngoài 40, Thủy Anh yêu những nếp nhăn trên gương mặt mình…', st:'1,1K thích', note:'Album ảnh thật của chính chủ kênh nói về làn da và tuổi tác, giọng chân thật, rất sát Hạnh.' },
  { kind:'infographic', tag:'da', u: FB+'1383173353824926', who:'Cơ Thể 30+', hook:'Phụ nữ 35 tuổi muốn da sáng… đừng chỉ dựa vào mỹ phẩm', st:'617 thích · 29 bình luận · 316 chia sẻ', note:'Tranh vẽ nét chì, tiêu đề lớn ở trên, đề tài da rất sát với Hạnh.' },
  { kind:'infographic', tag:'hn', u: FB+'122121070215341180', who:'Nghệ Thuật Hôn Nhân', hook:'Cả đời mong muốn tìm một người vợ tốt, rồi lại tự tay mình đánh mất vì rung động bên ngoài…', st:'857 thích · 81 bình luận · 297 chia sẻ', note:'Tranh vẽ đơn giản kể một tình huống, ít chữ.' },
  { kind:'textdai', tag:'hn', u: FB+'987056114066792', who:'Master Anh Đức', hook:'Ngày chưa cưới, nhà mẹ đẻ là nơi để về. Dù ngoài kia có mệt mỏi bao nhiêu…', st:'875 thích · 87 bình luận · 112 chia sẻ', note:'Kể một cảm xúc quen thuộc của phụ nữ, câu ngắn xuống dòng nhiều.' },
  { kind:'album', tag:'hn', u: FBS+'1DhMPEed6W/', who:'KimMy Bùi (album “Love story”)', hook:'Khi phụ nữ bước vào một mối quan hệ nghiêm túc, thứ quý giá nhất không phải là tình cảm, mà là thời gian và tuổi trẻ…', st:'528 thích · 49 bình luận · 33 chia sẻ', note:'Ảnh thật của chính chủ kênh kèm đoạn chữ dài đặt ở đầu bài.' },
  { kind:'anhchu', tag:'hn', u: FB+'1564234622172879', who:'Trần Việt Quân', hook:'Người phụ nữ thích ở một mình là người đang nắm giữ thứ nội lực mạnh mẽ nhất', st:'1,9K thích', note:'Ảnh chữ, một nhận định và một dòng giải thích trong ngoặc ở dưới.' },
  { kind:'textngan', tag:'hn', u: FB+'613659847674431', who:'Kent Trần Master', hook:'Khi một người phụ nữ chọn sự bình yên thay vì một người đàn ông khác, đó là lúc bạn nên hiểu rằng mọi thứ đã thật sự chấm dứt.', st:'3,3K thích', note:'Một nhận định 1 đến 2 câu, đúng dạng “text ngắn câu đầu đấm thẳng”.' },
  { kind:'textngan', tag:'hn', u: FB+'122195097698909284', who:'Quân Dc - Hôn Nhân', hook:'Có những người phụ nữ sống trong hôn nhân bằng một câu rất quen:…', st:'2,0K thích', note:'Mở bằng “Có những người phụ nữ…”, người đọc thấy mình trong đó.' },
  { kind:'textngan', tag:'hn', u: FB+'685568190483596', who:'Kent Trần Master', hook:'Phụ nữ không sai khi hy sinh… Nhưng sai khi nghĩ rằng ai đó sẽ trân trọng điều đó mãi mãi.', st:'1,4K thích', note:'Hai vế đối nhau, ngắn gọn, dễ chia sẻ.' },
  { kind:'textngan', tag:'hn', u: FB+'122123205410882292', who:'Diễn Vi', hook:'Nghe thì vô lý. Chồng mới là người gần nhất, vậy mà có chuyện cần giúp, người cô ấy nghĩ đến đôi khi lại là một người khác.', st:'1,3K thích', note:'Mở bằng “Nghe thì vô lý” để gây tò mò.' },
  { kind:'textdai', tag:'hn', u: FB+'866576512848167', who:'Nguyễn Trà Giang', hook:'Người phụ nữ nào đi làm, đi chợ, đi nuôi dạy con… rồi cũng đến lúc biết rõ:', st:'1,4K thích', note:'Bài dài, mở bằng một cảnh đời quen thuộc rồi chốt bằng nhận ra.' },
  { kind:'textdai', tag:'hn', u: FB+'3854205214877276', who:'Khoảnh Khắc Khi Yêu', hook:'Em à, tôi biết, đã có những đêm em nằm yên trong bóng tối, nước mắt thấm ướt gối mà chẳng dám khóc thành tiếng.', st:'1,7K thích', note:'Bài kể xưng “tôi, em”, đánh vào nỗi đau thầm lặng.' },
  { kind:'textdai', tag:'hn', u: FB+'667460622837881', who:'Vì Con', hook:'Phụ nữ, ai cũng từng có một thanh xuân đầy mộng mơ nhiều ước muốn…', st:'1,7K thích · 61 bình luận · 804 chia sẻ', note:'Bài kể dài, mở bằng một nhận định ai đọc cũng thấy mình.' },
  { kind:'textdai', tag:'hn', u: FB+'28314911164814054', who:'Phạm Đinh Phương Đông', hook:'Vợ chồng sẽ có số gánh vận cho nhau, đây là một may mắn và cứu cánh của số phận…', st:'1,2K thích', note:'Bài giải thích một quan niệm, xuống dòng nhiều.' },
  { kind:'album', tag:'hn', u: FB+'1677876414346785', who:'Gieo Ý Lành Mỗi Ngày (album)', hook:'Đẹp là một lợi thế. Khỏe là nền tảng…', st:'1,9K thích', note:'Album ảnh chữ, mỗi ảnh một ý, người xem vuốt từng ảnh.' },
  { kind:'reelcam', tag:'da', u: RL+'1407125084755814', who:'HannahOlala (Reel nói thẳng camera)', hook:'', st:'3,1 triệu lượt xem', note:'Một người nói thẳng vào camera, cảnh đơn giản, một khung quay. Xem 3 giây đầu để học cách mở.' },
  { kind:'reelcam', tag:'da', u: RL+'1106837748813595', who:'HannahOlala (Reel về sản phẩm chăm da)', hook:'', st:'744K lượt xem', note:'Cầm sản phẩm trên tay, nói tự nhiên như trò chuyện. Rất gần Reel chia sẻ về da của Hạnh.' },
  { kind:'reelcam', tag:'hn', u: RL+'1214556166577371', who:'Giang Ơi (Reel nói thẳng camera)', hook:'', st:'2,8 triệu lượt xem', note:'Ngồi yên một khung, nói thẳng vào camera một ý duy nhất, nền phòng đơn giản.' },
  { kind:'reelcam', tag:'hn', u: RL+'435219212714285', who:'Giang Ơi (Reel nói thẳng camera)', hook:'', st:'268K lượt xem', note:'Nói chuyện thân thiện, có cử chỉ tay, mặt lấp đầy khung.' },
  { kind:'reelcanh', tag:'da', u: RL+'1630586967939802', who:'Ngô Thùy Linh (chủ chuỗi thẩm mỹ)', hook:'', st:'1 triệu lượt xem · 9,8K thích · 751 chia sẻ', note:'Chủ cơ sở làm đẹp, Reel nấu phở bò tại nhà, cận cảnh món ăn. Cho thấy đời sống thật kéo nhiều hơn quảng cáo nghề.' },
  { kind:'reelcanh', tag:'da', u: RL+'2140484786560184', who:'Ngô Thùy Linh (chủ chuỗi thẩm mỹ)', hook:'', st:'948K lượt xem · 8,7K thích · 1,3K chia sẻ', note:'Cảnh làm thịt bò khô cùng con trong bếp, chữ rất ít, ghi một câu ngắn.' },
  { kind:'reelcanh', tag:'da', u: RL+'1662785625385024', who:'Ngô Thùy Linh (chủ chuỗi thẩm mỹ)', hook:'', st:'769K lượt xem · 4,3K thích', note:'Bữa ăn cả nhà quanh bàn, hình đẹp, mô tả mở bằng một câu gợi tò mò.' },
  { kind:'reelcanh', tag:'da', u: RL+'1839238410423116', who:'Ngô Thùy Linh (chủ chuỗi thẩm mỹ)', hook:'', st:'564K lượt xem · 3,4K thích', note:'Cảnh nấu bún chả trong bếp, một khung quay đẹp, ít lời.' },
  { kind:'reelcanh', tag:'hn', u: RL+'540182122174082', who:'Giang Ơi (Reel cảnh đời thường)', hook:'', st:'5,2 triệu lượt xem', note:'Cảnh đi siêu thị quay từ phía sau lưng, giọng đọc dẫn chuyện. Reel cao nhất của kênh.' },
  { kind:'reelcanh', tag:'hn', u: RL+'2111726246101891', who:'Giang Ơi (Reel cảnh đời thường)', hook:'', st:'475K lượt xem', note:'Cảnh cho con ăn, quay cận, nhịp chậm, chữ rất ít.' },
  { kind:'reelcanh', tag:'da', u: RL+'1889910021960871', who:'HannahOlala (Reel phong cách)', hook:'', st:'4,6 triệu lượt xem', note:'Reel phong cách, hình đẹp, ít lời. Xem để học cách lên hình.' },
  { kind:'reelchu', tag:'hn', u: RL+'2046969959091554', who:'Giang Ơi (Reel chữ trên 1 khung quay)', hook:'', st:'246K lượt xem', note:'Một khung quay cảnh đường phố, chữ nền đen hiện ở giữa, người xem đọc là hiểu.' }
];
['textnen','anhchu','infographic','textngan','textdai','album','reelcam','reelcanh','reelchu'].forEach(function(k){ FORMATS[k].viral = VIRAL.filter(function(v){ return v.kind === k; }); });
/* Chuẩn viral: bài từ 1.000 lượt thích trở lên, dạng còn thiếu thì hạ xuống từ 500; Reel chọn từ 100K lượt xem trở lên (Facebook không hiện số thích ở lưới Reel) */
/* Vlog, video AI dùng kho Reel cảnh; Live, Meme dùng kho Reel nói; dạng còn lại thiếu thì lấy bài cùng chủ đề (ghi rõ trong ví dụ) */
const VIRAL_MAP = { textnen:'textnen', anhchu:'anhchu', textngan:'textngan', textdai:'textdai', infographic:'infographic', album:'album', casestudy:'textdai', ghichu:'textdai', anhai:'anhchu', reelcam:'reelcam', reelcanh:'reelcanh', reelchu:'reelchu', reelspa:'reelspa', vlog:'reelcanh', videoai:'reelcanh', livestream:'reelcam', meme:'reelcam' };
const KIND_NAME = { textnen:'Text nền màu', reelcam:'Reel nói thẳng camera', reelcanh:'Reel cảnh đời thường', reelchu:'Reel chữ trên 1 khung quay', reelspa:'Reel nghề spa', anhchu:'Ảnh + chữ to', infographic:'Infographic', textngan:'Text ngắn', textdai:'Text dài', album:'Album ảnh' };
/* Mỗi ngày 1 ví dụ: theo dạng bài chính của ngày; dạng chưa có kho riêng (Reel, live...) thì lấy bài cùng chủ đề và ghi rõ dạng của bài mẫu */
function dayExample(d, fk, topic, idx, skip){
  skip = skip || [];
  idx = idx || 0;
  if(idx === 0 && (d === 1 || d === 3)) return { u:'https://www.facebook.com/tuquynh911/', who:'Trang cá nhân của Quỳnh', hook:'Ảnh đại diện, ảnh bìa và 1 câu giới thiệu “Giúp bạn…”', st:'', note:'Xem cách trang cá nhân nói rõ giúp ai và làm gì ngay từ cái nhìn đầu tiên.', kind:'profile' };
  if(idx === 0 && d === 2) return { u: LINKS.GIANG, who:'Giang Ơi', hook:'Kênh tham khảo ngày hôm nay', st:'', note:'Xem 20 Reel gần nhất, ghi 5 điều lặp lại.', kind:'profile' };
  var k = VIRAL_MAP[fk], exact = !!k; if(!k) k = ['anhchu','textngan','textdai'][(d + idx) % 3];
  var FALL = { reelspa:'reelcanh' }; if(!VIRAL.some(function(v){ return v.kind === k; })){ k = FALL[k] || 'anhchu'; exact = false; }
  var da = /da\b|mụn|spa|chăm|làm đẹp|nám|khách|tiệm|nghề/i.test(topic || '');
  var list = VIRAL.filter(function(v){ return v.kind === k; });
  var pref = list.filter(function(v){ return da ? v.tag === 'da' : v.tag !== 'da'; });
  if(pref.length) list = pref;
  var v = list[(d * 7 + idx * 5) % list.length];
  for(var t = 0; t < list.length && skip.indexOf(v.u) >= 0; t++) v = list[((d * 7 + idx * 5) + t + 1) % list.length];
  if(skip.indexOf(v.u) >= 0){ var all = VIRAL.filter(function(x){ return skip.indexOf(x.u) < 0 && x.kind === v.kind; }); if(all.length) v = all[0]; }
  return Object.assign({}, v, { exact: exact, kindName: KIND_NAME[k] });
}

/* ---------- Dạng mới (Quỳnh 11/30): Storytelling, đoạn đầu kể chuyện, đoạn sau lồng ghép spa ---------- */
FORMATS.storytelling = { name: 'Storytelling: kể chuyện rồi lồng spa', frame: 'textdai', loai: 'bai', do_dai: '200 đến 350 chữ, chia 2 phần',
  khi: 'Muốn người đọc quen và tin Hạnh trước, rồi mới nhẹ nhàng nhắc tới nghề. Hợp bài mời nhẹ và các ngày chuyện nghề.',
  cau_truc: [
    'Phần 1 (khoảng 70% bài): kể 1 chuyện thật, không nhắc spa. Có nhân vật (khách, chị em, chính Hạnh), 1 cảnh cụ thể, 1 cảm xúc.',
    'Phần chuyển: 1 câu nối tự nhiên, ví dụ “Chuyện này làm mình nhớ tới một khách ở tiệm…” hoặc “Làm nghề, mình thấy điều này rất nhiều…”.',
    'Phần 2 (khoảng 30% bài): lồng spa như một phần của câu chuyện, chỉ là điều Hạnh đã nhìn thấy hoặc đã làm, không quảng cáo, không giá, không hứa kết quả.',
    'Kết: 1 câu rút ra cho người đọc, rồi 1 lời mời rất nhẹ (“ai cần thì nhắn mình”) hoặc để trống và ghim bình luận chỉ cách nhắn tin.'
  ],
  loi: ['Nhắc spa ngay câu đầu, nghe như quảng cáo', 'Chuyện kể xong rồi chèn spa gượng ép, không liên quan', 'Ghi giá, ghi liệu trình, hứa “trị dứt điểm”', 'Kể chuyện của người khác mà chưa xin phép, lộ tên hoặc ảnh khách'],
  prompt: { label: 'Câu lệnh nhờ Claude giúp viết bản nháp storytelling',
    text: 'Mình là chủ spa chăm da ở TP.HCM, kênh Facebook nói về hôn nhân, phụ nữ và chuyện nghề. Hãy giúp mình viết 1 bài storytelling để đăng Facebook, giọng thân mật, xưng “mình”.\n\nChuyện thật của mình (dán vào đây, 3 đến 5 dòng): [kể chuyện: ai, chuyện gì xảy ra, mình cảm thấy gì]\n\nYêu cầu:\n- Phần đầu khoảng 70% bài: kể câu chuyện trên, KHÔNG nhắc spa, có 1 cảnh cụ thể và 1 cảm xúc.\n- Một câu chuyển tự nhiên sang nghề của mình.\n- Phần sau khoảng 30%: lồng chuyện spa như điều mình nhìn thấy khi làm nghề, không quảng cáo, không ghi giá, không hứa kết quả, không dùng từ tuyệt đối như “100%”, “trị dứt điểm”.\n- Kết bằng 1 câu rút ra cho người đọc và 1 lời mời nhẹ nhàng.\n- 200 đến 350 chữ, xuống dòng nhiều, mỗi đoạn 1 đến 2 câu, 2 dòng đầu thật cuốn.\n\nĐừng bịa chi tiết mình chưa kể. Chỗ nào thiếu thì hỏi lại mình.',
    note: 'Dán chuyện thật của Hạnh vào chỗ trong ngoặc vuông. Đọc lại và sửa bằng giọng của Hạnh, bỏ chi tiết nào chưa đúng sự thật. Chưa xin phép khách thì đổi tên và không đăng ảnh.' }
};
FORMATS.storytelling.qn = ['Dạng này Hạnh nói là rất nhiều bài chị em làm: đoạn đầu kể chuyện, đoạn sau lồng ghép spa.', 'Câu chuyện phải thật và hấp dẫn đứng một mình được, đọc đoạn đầu chưa biết đây là bài của chủ spa.'];
VIRAL_MAP.storytelling = 'textdai';
KIND_NAME.storytelling = 'Storytelling (kể chuyện rồi lồng spa)';
FORMATS.storytelling.qn.push('Học từ chị Ngô Thùy Linh (chủ chuỗi thẩm mỹ, 421K theo dõi): Reel nhiều lượt xem nhất của chị là nấu ăn, bữa cơm gia đình (đến 1 triệu lượt), còn Reel giới thiệu cơ sở chỉ vài nghìn đến vài chục nghìn. Kéo người xem bằng đời sống thật trước, nghề lồng vào sau.');

/* ---------- Dạng mới (Quỳnh 11/30): Reel đời sống lồng tiếng chủ đề hot, cuối video mời dịch vụ ---------- */
FORMATS.reeldoisong = { name: 'Reel lồng tiếng đời sống + cảnh spa và mời nhắn tin ở cuối', frame: 'reelchu', loai: 'reel', do_dai: '25 đến 40 giây',
  khi: 'Phần lớn video là cảnh đời sống thường ngày của Hạnh, lồng tiếng nói về một chủ đề chị em đang quan tâm. Chỉ đoạn cuối chèn vài cảnh ở spa và một lời mời nhắn tin.',
  cau_truc: [
    'Phần đầu (khoảng 20 đến 30 giây): ghép các cảnh đời sống thật của Hạnh (pha trà, soi gương, dọn nhà, đi chợ…), lồng tiếng nói về chủ đề. Phần này không nhắc spa.',
    'Đoạn cuối, cảnh spa (5 đến 8 giây): chèn 2 đến 3 cảnh ngắn ở tiệm, mỗi cảnh 2 đến 3 giây: tay đang làm da, khăn ấm, giường và đèn trong phòng, góc tiệm gọn gàng. Không quay mặt khách khi chưa xin phép.',
    'Lời lồng tiếng đoạn cuối: nối từ chủ đề sang nghề bằng 1 câu (“Làm nghề này mình thấy…”), rồi mời nhắn tin bằng 1 câu. Không giá, không hứa kết quả.',
    'Chữ cuối video (khoảng 2 giây): 1 dòng ngắn, ví dụ “Nhắn mình để được xem da”. Ghim bình luận chỉ cách nhắn tin.'
  ],
  loi: ['Chèn cảnh spa từ giữa video, người xem thấy là quảng cáo và lướt qua', 'Cảnh spa dài hơn 10 giây, tối, rung hoặc có logo thương hiệu khác', 'Lời mời dài, có giá hoặc cam kết “trị dứt điểm”', 'Dùng nhạc trend, hoặc dùng cảnh khách chưa xin phép'],
  prompt: { label: 'Câu lệnh nhờ Claude viết lời lồng tiếng, phần mời ở cuối và chữ cuối video',
    text: 'Mình là chủ spa chăm da ở TP.HCM, kênh Facebook nói về hôn nhân, phụ nữ và chuyện nghề. Mình đang làm 1 Reel: phần lớn là cảnh đời sống hằng ngày của mình, lồng tiếng nói về một chủ đề chị em quan tâm. Chỉ đoạn cuối chèn vài cảnh ở spa và mời nhắn tin.\n\nChủ đề: [ví dụ: lấy chồng muộn]\nCác cảnh đời sống mình quay: [ví dụ: pha trà buổi sáng, soi gương thoa kem, dọn nhà]\nCác cảnh spa mình sẽ chèn ở cuối: [ví dụ: tay làm da, khăn ấm, phòng làm việc]\n\nHãy viết lời lồng tiếng 25 đến 40 giây, giọng thân mật xưng “mình”:\n- 3 giây đầu: nêu chủ đề bằng 1 câu hỏi hoặc nhận định.\n- Phần giữa: 1 góc nhìn, 1 ví dụ thật, KHÔNG nhắc spa.\n- Đoạn cuối (5 đến 8 giây, khớp với các cảnh spa): 1 câu nối sang nghề + 1 câu mời nhắn tin. KHÔNG nói giá, KHÔNG hứa kết quả, không dùng từ tuyệt đối.\nRồi gợi ý 1 dòng chữ hiện ở cuối video và 1 câu để ghim bình luận.\n\nĐừng bịa chi tiết mình chưa kể, chỗ thiếu thì hỏi lại mình.',
    note: 'Thay phần trong ngoặc vuông bằng chủ đề và cảnh thật của Hạnh. Hạnh chỉ cần quay thêm 2 đến 3 cảnh spa để dùng đi dùng lại cho nhiều Reel.' }
};
FORMATS.reeldoisong.qn = ['Kiểu Reel nhiều chủ spa, thẩm mỹ đang làm: phần lớn là đời sống, chỉ đoạn cuối chèn cảnh spa và mời nhắn tin.', 'Quay sẵn 1 bộ 3 đến 5 cảnh spa (khăn ấm, tay làm da, phòng, góc tiệm) rồi dùng lại ở cuối mọi Reel kiểu này.'];
VIRAL_MAP.reeldoisong = 'reelcanh';
KIND_NAME.reeldoisong = 'Reel lồng tiếng đời sống + cảnh spa cuối video';
(function(){
  var set = { 16:['Hôn nhân: im lặng quá lâu', 'Reel đời sống lồng tiếng về hôn nhân'],
              23:['Phụ nữ sống cho mình', 'Reel đời sống lồng tiếng về sống cho mình'],
              30:['Phụ nữ: đừng chờ được hiểu', 'Reel đời sống lồng tiếng về “đừng chờ được hiểu”'],
              40:['Nghề spa', 'Reel đời sống một buổi sáng của chủ spa lồng tiếng'],
              44:['Làm mẹ mà vẫn là mình', 'Reel đời sống mẹ và con lồng tiếng'],
              51:['Tiền bạc trong nhà', 'Reel đời sống lồng tiếng về chuyện tiền trong nhà'],
              58:['Phụ nữ: độc lập', 'Reel đời sống một mình lồng tiếng về “lấy chồng muộn”'],
              65:['Hôn nhân: chia việc nhà', 'Reel đời sống trong nhà lồng tiếng'],
              72:['Nghề spa', 'Reel đời sống lồng tiếng về chuyện làm nghề'] };
  Object.keys(set).forEach(function(d){ var i = +d - 1;
    MAINS[i] = ['reeldoisong', set[d][0], set[d][1] + '. Đoạn cuối chèn cảnh spa và mời nhắn tin. Chủ đề hot lấy từ nhóm chị em.'];
    DAYS[i][0] = 'Reel lồng tiếng đời sống: ' + set[d][0];
    if (DAYS[i][3] && DAYS[i][3].length) DAYS[i][3] = [FORMATS.reeldoisong.name].concat(FORMATS.reeldoisong.cau_truc.slice(0, 2));
  });
})();
