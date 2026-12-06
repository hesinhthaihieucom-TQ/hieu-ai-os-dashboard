(function(){
// Nội dung tĩnh (không cần Supabase) — LƯU Ý: không dùng "Khoá Van Tiền"/"A'"/"Lệnh Ấn Định" làm
// tên gọi trong UI (thuật ngữ độc quyền của bên dạy, Thầy Bùi Quốc Tuấn) — chỉ giữ lại Ý TƯỞNG,
// đặt tên khác: "Nút Chặn Dòng Tiền", "Tiếng Lòng", "Lời Cam Kết". Toàn bộ nội dung đã được viết
// lại/condense theo giọng văn ứng dụng, không sao chép nguyên văn tài liệu gốc.

const NUT_CHAN = [
  {
    title:'Nút Chặn #1 — Khi thấy NGƯỜI KHÁC nhận được tiền',
    levels:[
      ['😣 Ganh tị, khó chịu', 'So sánh "sao họ có mà mình không" — tự tay khoá chặt tâm thức tiền của chính mình.'],
      ['😐 Thờ ơ', '"Tiền của họ, chẳng liên quan tới mình" — vô tình từ chối luôn cơ hội đón nhận đang ở ngay trước mắt.'],
      ['🙂 Vui giả', 'Miệng chúc mừng rộn ràng nhưng lòng chạnh lòng, tủi thân — tâm thức chỉ ghi nhận phần chạnh lòng bên dưới.'],
      ['😊 Vui thật', 'Hân hoan trọn vẹn như thể khoản tiền đó là của chính mình, không gợn chút so sánh — đây là trạng thái mở thông dòng tiền.'],
    ],
    practice:'Sự thật: món tiền vật chất nằm trong túi họ, nhưng "cơ hội thịnh vượng" mà bạn vừa được chứng kiến là dành cho chính bạn — vũ trụ không ngẫu nhiên cho bạn thấy khoảnh khắc đó. Vui thật lòng cho họ chính là cách bạn đón nhận phần thịnh vượng của riêng mình.',
  },
  {
    title:'Nút Chặn #2 — Khi chính MÌNH nhận được tiền',
    levels:[
      ['😣 Khó chịu, bất an', 'Tiền vừa về đã lo "chưa kịp ấm chỗ đã hết" hoặc chê ít — tâm thức nghèo khó ngay cả khi đang cầm tiền.'],
      ['😐 Thờ ơ', '"Đó là trao đổi sòng phẳng, hiển nhiên" — không một chút biết ơn, khiến dòng tiền mãi chỉ dừng ở mức đủ sống.'],
      ['🙂 Vui giả', 'Sung sướng khoe khoang bề ngoài nhưng bên trong kích hoạt tham lam hoặc mua sắm để che lấp trống rỗng.'],
      ['😊 Vui thật', 'Biết ơn sâu sắc, khiêm nhường đón nhận — xem mình là "trạm trung chuyển" chứ không phải nơi giữ tiền.'],
    ],
    practice:'Mỗi khoản tiền về là một phước lành, không phải điều hiển nhiên. Thái độ lúc tiền VỀ (không phải số tiền) mới là thứ quyết định nó ở lại nuôi dưỡng bạn hay lặng lẽ ra đi qua rắc rối/ốm đau phát sinh.',
  },
  {
    title:'Nút Chặn #3 — Khi chính MÌNH chi tiền ra',
    levels:[
      ['😣 Bủn xỉn, khó chịu', 'Tính toán chi li, trịch thượng với người phục vụ — khoá chặt lòng trắc ẩn và dòng chảy phước lành.'],
      ['😐 Thờ ơ', '"Tiền trao cháo múc" — chi tiền vô cảm, bỏ lỡ cơ hội rèn sự biết ơn.'],
      ['🙂 Hào phóng giả', 'Cho đi để thỏa mãn cái tôi hoặc vì thương hại — vô tình khiến người nhận ỷ lại, mất kết nối với công việc/tổ chức của họ.'],
      ['😊 Hào phóng thật', 'Chi tiền vô tư, trân trọng người nhận như người lao động chân chính — không phải ban phát.'],
    ],
    practice:'Tiền chi ra không biến mất — nó đang bắt đầu hành trình nuôi dưỡng người khác. Xót ruột khi trả tiền/trả nợ chính là tín hiệu tự đóng van thu nhập của chính mình; biết ơn khi chi tiền mới là chìa khoá mở van.',
  },
  {
    title:'Nút Chặn #4 — Khi thấy NGƯỜI KHÁC chi tiền',
    levels:[
      ['😣 Phán xét', '"Bày đặt khoe khoang", "phung phí quá" — phán xét cách người khác tiêu tiền cũng chặn đứng dòng tiền của chính mình.'],
      ['😐 Thờ ơ', '"Tiền của họ, mặc họ" — dửng dưng, tự cắt kết nối với cơ hội thịnh vượng đang bày ra trước mắt.'],
      ['🙂 Khen giả', 'Miệng khen "đẳng cấp quá" nhưng trong lòng tủi thân, so sánh với ví tiền của mình.'],
      ['😊 Vui thật', 'Thấy được dòng tiền đang nuôi sống bao nhiêu người khác (người bán hàng, người lao động...) — hân hoan với sự lưu thông của cả nền kinh tế.'],
    ],
    practice:'Dù chứng kiến ai NHẬN hay CHI tiền, chỉ cần bạn thật lòng vui vì hiểu rõ dòng tiền luôn luân chuyển để nuôi dưỡng nhiều người — bạn đã tự động trở thành "nam châm" hút thêm Dòng Tiền Bình An về phía mình.',
  },
];

// Gom từng mục kiến thức vào SECTIONS (legacyHtml() chỉ chạy để điền mảng này, không hiển thị) — mỗi mục
// hiện thành 1 ô hình ở màn chính, bấm vào mới đọc nội dung đầy đủ (06/12/2026: ít chữ nhiều hình).
const SECTIONS = [];
function detailsSection(title, bodyHtml){ SECTIONS.push({ title, bodyHtml }); return ''; }
const TILE_META = [['💚','Bình An · Sợ Hãi'],['🧘','5 Trụ Cột'],['🎯','Neo mục tiêu'],['☢️','Nhân quả nợ'],['👀','Nút Chặn 1'],['🤲','Nút Chặn 2'],['💸','Nút Chặn 3'],['🛍️','Nút Chặn 4'],['🌪️','Tiếng Lòng']];

function legacyHtml(){
  return `
    <div class="page-head">
      <h1>Kiến Thức Nền Tảng</h1>
      <p>Hiểu gốc rễ trước khi thực hành — mỗi phần dưới đây bấm vào để mở, đọc chậm rãi 1 lần trước khi bắt đầu ghi chép.</p>
    </div>

    <div class="section">
      ${detailsSection('💚😰 Dòng Tiền Bình An & Sợ Hãi là gì?', `
        <p><b>Dòng Tiền Bình An</b>: tiền kiếm được hoặc chi ra trong sự biết ơn, hoan hỷ, tạo giá trị thật — mang năng lượng sinh sôi.</p>
        <p><b>Dòng Tiền Sợ Hãi</b>: tiền kiếm được hoặc chi ra trong sự sợ hãi, lo âu, xót xa, oán trách — mang năng lượng huỷ hoại, tự tay tạo thêm Nút Chặn Dòng Tiền cho chính mình.</p>
        <p>Tiền tự nó trung tính — nó chỉ phản chiếu đúng tần số cảm xúc của bạn lúc dòng tiền đi qua. Đây là lý do Ghi Chép Hàng Ngày luôn hỏi bạn "đang cảm nhận gì" mỗi khi nhập giao dịch.</p>
      `)}
      ${detailsSection('🧘 5 Trụ Cột Năng Lượng Bản Thể là gì?', `
        <p>Mọi dòng tiền đi qua bạn đều ảnh hưởng tới 5 trụ cột đời sống (khoá "21 Ngày Giải Nghiệp"). Xem ngay 5 trụ này của bạn đang ở mức nào tại <a href="#thiet-lap-nhanh" style="color:var(--accent);font-weight:600;">Điểm Nghiệp ở Chấm Điểm Nghiệp Tiền →</a>:</p>
        <p>${HOUSES.map(h=>`${esc(h.label)} — ${esc(h.desc)}`).join('<br>')}</p>
        <p>Gắn mục tiêu tài chính vào 1 trụ cụ thể giúp mục tiêu có ý nghĩa cảm xúc thật, không chỉ là con số khô khan — đây là lý do Mục Tiêu & Cam Kết luôn hỏi bạn chọn 1 Trụ, và vì sao Điểm Nghiệp tính theo đúng 5 trụ này.</p>
      `)}
      ${detailsSection('🎯 Neo mục tiêu thanh khoản nợ vào 5 Trụ Cột', `
        ${HOUSES.map(h=>`<p><b>${esc(h.label)}</b> — ${esc(HOUSE_GOAL_ANCHOR[h.key])}</p>`).join('')}
      `)}
      ${detailsSection('☢️ Nhân Quả Của Khoản Nợ', `
        <p>Không phải khoản nợ nào cũng "xấu" — cùng là đi vay, nhưng bản chất năng lượng phía sau mỗi khoản nợ có thể rất khác nhau. App chia nợ thành 2 loại đối nghịch: <b>${esc(GLOSSARY.no_xanh.term)}</b> và <b>${esc(GLOSSARY.no_do.term)}</b>.</p>
        <p><b>🔴 ${esc(GLOSSARY.no_do.term)}</b> — ${esc(GLOSSARY.no_do.explain)}</p>
        <div class="hint-box" style="margin:8px 0;">
          <p style="margin-bottom:6px;"><b>Nhân — vì sao khoản nợ này hình thành:</b></p>
          <p style="margin-bottom:2px;">• Vay vì nôn nóng làm giàu nhanh: lướt sóng, tiền ảo, đa cấp rủi ro, sàn không rõ nguồn gốc.</p>
          <p style="margin-bottom:2px;">• Vay vì sĩ diện: cố mua sắm cho hào nhoáng, sợ bị người khác coi thường.</p>
          <p style="margin-bottom:2px;">• Vay từ nguồn cũng đang bất ổn: tín dụng đen, vay nóng lãi cao, người thân đang túng thiếu.</p>
          <p style="margin-bottom:8px;">• Dùng thẻ tín dụng/vay trả góp quá khả năng mà không có kế hoạch trả — dễ chịu 30 ngày đầu, sau đó thành áp lực thật.</p>
          <p style="margin-bottom:6px;"><b>Quả — hậu quả thường gặp:</b></p>
          <p style="margin-bottom:2px;">• Mất ngủ, lo âu, cơ thể mệt mỏi vì gánh nặng tâm lý kéo dài.</p>
          <p style="margin-bottom:2px;">• Né tránh: sợ mở app ngân hàng, né tin nhắn nhắc nợ, oán trách chủ nợ hoặc tự trách mình.</p>
          <p>• Vay chỗ này đắp chỗ kia — nợ chồng nợ, phình to dần ngoài kiểm soát.</p>
        </div>
        <p><b>🟢 ${esc(GLOSSARY.no_xanh.term)}</b> — ${esc(GLOSSARY.no_xanh.explain)}</p>
        <div class="hint-box" style="margin:8px 0;">
          <p style="margin-bottom:6px;"><b>Nhân — vì sao khoản nợ này khác hẳn:</b></p>
          <p style="margin-bottom:2px;">• Nhìn nhận khoản nợ như 1 bàn đạp để làm được điều lớn hơn khả năng hiện tại (mua nhà, đầu tư có tính toán, học nâng cao kỹ năng) — không sợ hãi, không oán thán.</p>
          <p style="margin-bottom:2px;">• Vay từ nguồn sạch, hợp pháp: ngân hàng, tổ chức tín dụng chính thống, lãi suất hợp lý — nếu vay chung, có sự đồng thuận rõ ràng của cả 2 bên (vd vợ chồng).</p>
          <p style="margin-bottom:8px;">• Có kế hoạch trả rõ ràng, nằm trong khả năng chi trả thật — không vay trong lúc hoảng loạn hay vì bị thúc ép.</p>
          <p style="margin-bottom:6px;"><b>Quả — điều thường thấy khi xử lý đúng cách:</b></p>
          <p style="margin-bottom:2px;">• Tâm lý bình an hơn hẳn — vì biết chính xác mình đang vay để làm gì và trả bằng cách nào.</p>
          <p style="margin-bottom:2px;">• Mỗi lần trả là 1 lần thực hành biết ơn (người/tổ chức đã tin tưởng cho mình vay đúng lúc cần), không phải gánh nặng phải né tránh.</p>
          <p>• Vì đối diện đúng cách ngay từ đầu, khoản nợ được xử lý đúng tiến độ, không rơi vào vòng xoáy nợ chồng nợ.</p>
        </div>
        <p>Một khoản nợ được tính là ${esc(GLOSSARY.no_xanh.term)} khi đủ CẢ 3 điều sau — thiếu 1 điều là rơi về ${esc(GLOSSARY.no_do.term)}:</p>
        <p>
          1. Vay từ nguồn chính thống (ngân hàng, tổ chức tín dụng hợp pháp) — không phải vay nóng/tín dụng đen.<br>
          2. Dùng để tạo giá trị/tài sản tăng trưởng thật (mua nhà, học tập, kinh doanh) — không phải tiêu xài mất giá ngay.<br>
          3. Có kế hoạch trả rõ ràng, nằm trong khả năng chi trả — không vay trong lúc hoảng loạn.
        </p>
        <div class="hint-box" style="margin-top:10px;">Vì sao cần phân biệt? Vì cách xử lý nên khác nhau: ${esc(GLOSSARY.no_do.term)} nên được dồn lực xử lý TRƯỚC TIÊN, bất kể lãi suất cao hay thấp — vì nó đang rút cạn bạn theo cách khác (rủi ro pháp lý, vòng xoáy nợ chồng nợ), không chỉ chuyện lãi suất. Sang <a href="#quan-ly-no" style="color:var(--accent);font-weight:600;">Quản Lý Nợ →</a> để tự đánh giá từng khoản nợ của bạn theo đúng 3 tiêu chí này.</div>
      `)}
      ${NUT_CHAN.map(n => detailsSection(n.title, `
        ${n.levels.map(([label,d])=>`<p><b>${esc(label)}</b> — ${esc(d)}</p>`).join('')}
        <div class="hint-box" style="margin-top:10px;">${esc(n.practice)}</div>
      `)).join('')}
      <div class="hint-box" style="margin:4px 0 12px;">Có 1 Nút Chặn nào ở trên cứ lặp đi lặp lại mãi dù bạn đã biết? Rất có thể đang có 1 niềm tin gốc từ nhỏ nuôi nó ở tầng sâu hơn — xem <a href="#tang-thuc" style="color:var(--accent);font-weight:600;">Hạt Giống Phước - Nghiệp →</a></div>
      ${detailsSection('🌪️ Vì sao mục tiêu hay bị chính mình phá hỏng?', `
        <p>Ngay sau khi viết ra 1 mục tiêu lớn (vd "tháng này tất toán 100 triệu"), phần lớn chúng ta đều có 1 phản ứng cảm xúc gần như ngay lập tức — đây gọi là <b>Tiếng Lòng</b>. Vấn đề là: nếu Tiếng Lòng toàn sự hoài nghi/sợ hãi, nó thường mạnh hơn chính mục tiêu, khiến ta dễ bỏ cuộc trước khi thử. 4 dạng Tiếng Lòng thường gặp nhất:</p>
        ${RESISTANCE_PATTERNS.map(p=>`<p><b>${esc(p.t)}</b> — ${esc(p.d)}</p>`).join('')}
        <div class="hint-box" style="margin-top:10px;">Nhận diện được Tiếng Lòng của mình KHÔNG có nghĩa mục tiêu sẽ thất bại — ngược lại, đó là bước đầu tiên để không bị nó điều khiển trong im lặng. Đây là lý do Mục Tiêu & Cam Kết luôn hỏi Tiếng Lòng ngay sau khi bạn đặt mục tiêu.</div>
        <p style="margin-top:10px;">Khi có rắc rối xảy đến ngay sau lúc đặt mục tiêu (xe hỏng, khách bùng kèo...) — đừng vội nghĩ "chắc mình không làm được". Đó thường chỉ là một bài kiểm tra xem quyết tâm của bạn có đủ vững không, không phải lời tiên tri về thất bại. Ghi lại nó ở Nhật Ký Rắc Rối thay vì để nó âm thầm làm bạn bỏ cuộc.</p>
      `)}
    </div>
  `;
}

// Bản ĐỌC NHANH của từng mục (cùng thứ tự với SECTIONS): hình + thẻ ngắn + câu chốt; chữ đầy đủ gốc vẫn còn,
// gập trong "Đọc thêm" (06/12/2026, Quỳnh: "trình bày kiến thức dễ hiểu, đẹp mắt hơn" — bản cũ là 1 khối chữ dài).
// tone: bad = đỏ, mid = xám, fake = vàng, good = xanh (dùng cho thang cảm xúc Nút Chặn và các thẻ đối lập).
function buildView(){
  const split = (label)=>{ const m = String(label).match(/^(\S+)\s+(.*)$/); return m ? [m[1], m[2]] : ['•', label]; };
  // Mỗi dòng thang: [icon, tên, ý ngắn, tone, VÍ DỤ đời thường] — ví dụ thêm 06/12/2026 (Quỳnh: "kiến thức nền cần có ví dụ cụ thể").
  const scale = (gist, rows, tip)=>({ ico:'🚦', gist, tip, cards: rows.map(([ico,head,text,tone,ex])=>({ ico, head, text, tone, ex })) });
  const nutChan = [
    scale('Khi thấy NGƯỜI KHÁC nhận được tiền, bạn thấy gì?', [
      ['😣','Ganh tị','"Sao họ có, mình không?" — tự khoá tâm thức tiền của mình.','bad','Bạn thân khoe được thưởng 20 triệu, bạn nghĩ: "Sao nó may thế".'],
      ['😐','Thờ ơ','"Tiền của họ, kệ họ" — bỏ lỡ cơ hội ngay trước mắt.','mid','Nghe đồng nghiệp được tăng lương, bạn "ừ" một tiếng rồi lướt điện thoại.'],
      ['🙂','Vui giả','Miệng chúc mừng, lòng chạnh lòng — tâm thức chỉ ghi phần chạnh lòng.','fake','Nhắn "Chúc mừng nha!!" nhưng cả tối bực bội khó chịu.'],
      ['😊','Vui thật','Hân hoan như tiền của chính mình — dòng tiền được mở thông.','good','Nhắn "Mừng quá! Kể mình nghe với" và thấy phấn khởi thật sự.'],
    ], 'Tiền nằm trong túi họ, nhưng cơ hội thịnh vượng bạn vừa thấy là dành cho bạn. Vui thật = đón nhận nó.'),
    scale('Khi chính MÌNH nhận được tiền, bạn thấy gì?', [
      ['😣','Bất an','Tiền vừa về đã lo "hết nhanh", hoặc chê ít.','bad','Lương về, mở app liền nghĩ: "Trả tiền nhà xong còn bao nhiêu đâu".'],
      ['😐','Thờ ơ','"Trao đổi sòng phẳng thôi" — không chút biết ơn.','mid','Khách chuyển khoản, bạn chỉ "ờ nhận rồi", không cảm ơn.'],
      ['🙂','Vui giả','Khoe bên ngoài, bên trong tham hoặc mua sắm để lấp trống.','fake','Có tiền là khoe story, rồi mua ngay một món cho "đã".'],
      ['😊','Vui thật','Biết ơn, khiêm nhường — mình là "trạm trung chuyển" của tiền.','good','Nhận tiền, thầm nói "Cảm ơn", rồi chia ra: chi tiêu, để dành, biếu mẹ.'],
    ], 'Thái độ lúc tiền VỀ (không phải số tiền) quyết định nó ở lại nuôi bạn hay lặng lẽ ra đi.'),
    scale('Khi chính MÌNH chi tiền ra, bạn thấy gì?', [
      ['😣','Bủn xỉn','Tính chi li, khó chịu với cả người phục vụ mình.','bad','Trả tiền ship, càu nhàu "mắc thế", mặc cả từng nghìn.'],
      ['😐','Thờ ơ','"Tiền trao cháo múc" — chi vô cảm, bỏ lỡ lòng biết ơn.','mid','Quẹt thẻ không nhìn người bán, không nói một lời.'],
      ['🙂','Hào phóng giả','Cho đi để thoả cái tôi hoặc vì thương hại.','fake','Boa thật to để người ta thấy mình "sang", hoặc cho tiền vì thấy tội.'],
      ['😊','Hào phóng thật','Chi vô tư, trân trọng người nhận như người lao động chân chính.','good','Trả tiền bác xe ôm, nói "Cảm ơn bác" và mỉm cười, không tiếc.'],
    ], 'Tiền chi ra không biến mất — nó đang đi nuôi người khác. Xót ruột lúc trả tiền = tự đóng van thu nhập của mình.'),
    scale('Khi thấy NGƯỜI KHÁC chi tiền, bạn thấy gì?', [
      ['😣','Phán xét','"Bày đặt khoe", "phung phí quá".','bad','Thấy bạn mua túi 20 triệu: "Điên à, phí tiền".'],
      ['😐','Thờ ơ','"Tiền của họ, mặc họ" — tự cắt kết nối với sự thịnh vượng.','mid','Thấy bạn đi du lịch sang chảnh: "Kệ họ" rồi lướt qua.'],
      ['🙂','Khen giả','Miệng khen "đẳng cấp", lòng tủi thân so sánh.','fake','Comment "Đẳng cấp quá!" rồi thở dài, nhìn lại ví mình.'],
      ['😊','Vui thật','Thấy dòng tiền đang nuôi sống bao nhiêu người.','good','Thấy bạn mua túi, nghĩ: "Tiền này nuôi cả người bán, người may, người giao hàng".'],
    ], 'Chỉ cần thật lòng vui khi thấy tiền luân chuyển — bạn thành "nam châm" hút thêm Dòng Tiền Bình An.'),
  ];
  const anchors = {
    than_tam_ban_the:['Chuộc lại sự tự do: ngủ ngon, hết ám ảnh con số.','"Trả hết thẻ 30 triệu để hết giật mình lúc nửa đêm."'],
    coi_nguon_sinh_thanh:['Để bố mẹ an tâm, ngủ ngon — đừng đợi "đủ giàu" mới báo hiếu.','"Dành 50 triệu để bố mẹ không còn phải lo cho mình."'],
    ban_doi_moi_quan_he:['Cả nhà cùng nhìn một hướng — không đổ lỗi, không phán xét.','"Hai vợ chồng cùng trả nốt 100 triệu nợ trong 1 năm."'],
    tai_chinh_tam_thuc:['Biết ơn người cho vay, giữ đúng cam kết dù chưa đủ tiền.','"Trả ngân hàng đúng hạn 12 tháng liền."'],
    thuan_phap_nhan_qua:['Nợ chỉ là điểm trũng tạm thời, không phải bản án.','"Vẫn để dành 500k/tháng dù đang khó — vì biết rồi sẽ qua."'],
  };
  const pillarEx = {
    than_tam_ban_the:'Mất ngủ vì lo tiền → sáng mệt, làm việc kém, càng khó kiếm tiền.',
    coi_nguon_sinh_thanh:'Gửi bố mẹ 1 triệu mỗi tháng hoặc gọi hỏi thăm — dù chưa giàu.',
    ban_doi_moi_quan_he:'Vợ chồng ngồi lại bàn chi tiêu thay vì cãi nhau mỗi khi nhắc tới tiền.',
    tai_chinh_tam_thuc:'Đều đặn để dành, trả nợ đúng hẹn, không né tin nhắn nhắc nợ.',
    thuan_phap_nhan_qua:'Tháng này hụt tiền: nghĩ "rồi sẽ qua" thay vì "mình thất bại".',
  };
  const resShort = {
    hoai_nghi:['Đầu tính "lấy đâu ra?" — dễ bỏ cuộc trước khi thử.','Viết "Để dành 10 triệu/tháng", đầu nghĩ ngay: lương 12 triệu, lấy đâu ra?'],
    co_the:['Buồn ngủ, mệt, ốm vặt — cơ thể đang hoảng, không phải bạn yếu.','Viết mục tiêu xong tự nhiên buồn ngủ, đau đầu.'],
    tui_than:['"Sao đời mình khổ vậy" — cảm xúc thật, chỉ cần nhận ra nó.','"Người ta 30 tuổi đã có nhà, còn mình thì…"'],
    so_hai:['Hiện hình chủ nợ, cảm giác nhục — đang chạy trốn, chưa hướng tới.','Nghĩ tới trả nợ là hiện mặt chủ nợ, chỉ muốn tắt app.'],
  };
  return [
    { ico:'💚', gist:'Tiền mang theo cảm xúc của bạn.', cards:[
      { ico:'💚', head:'Dòng Tiền Bình An', text:'Kiếm hoặc chi trong biết ơn, hoan hỷ → sinh sôi.', tone:'good', ex:'Bán được hàng, bạn vui và gửi thêm quà cảm ơn khách.' },
      { ico:'😰', head:'Dòng Tiền Sợ Hãi', text:'Kiếm hoặc chi trong lo âu, xót xa → tạo thêm Nút Chặn.', tone:'bad', ex:'Vay nóng trả gấp: tay run lúc nhận tiền, tiêu cũng xót.' },
      { ico:'🪞', head:'Tiền tự nó trung tính', text:'Nó chỉ phản chiếu cảm xúc của bạn lúc nó đi qua.', tone:'mid', ex:'Cùng 10 triệu lương: người biết ơn thấy "đủ dùng", người lo âu thấy "thiếu".' },
    ], tip:'Vì vậy mỗi lần ghi chép, app hỏi: "Bạn đang cảm nhận gì?"' },
    { ico:'🧘', gist:'5 phần đời mà tiền chạm tới.', cards: HOUSES.map(h=>{ const [ico,head] = split(h.label); return { ico, head, text:h.desc.split(' — ')[0]+'.', tone:'mid', ex:pillarEx[h.key] }; }),
      tip:'Gắn mục tiêu vào 1 trụ → mục tiêu có ý nghĩa thật, không chỉ là con số khô khan.' },
    { ico:'🎯', gist:'Trả nợ để chuộc lại điều quan trọng với bạn.', cards: HOUSES.map(h=>{ const [ico,head] = split(h.label); const a = anchors[h.key]||['','']; return { ico, head, text:a[0], tone:'mid', ex:'Mục tiêu mẫu: '+a[1] }; }), tip:'' },
    { ico:'☢️', gist:'Cùng là nợ, nhưng bên trong khác hẳn.', cards:[
      { ico:'🔴', head:'Nợ Hoảng Loạn', text:'Vay vì sợ, vì sĩ diện, tín dụng đen → mất ngủ, nợ chồng nợ.', tone:'bad', ex:'Vay app nóng 10 triệu lãi 20%/tháng để trả thẻ tín dụng.' },
      { ico:'🟢', head:'Nợ Kiến Tạo', text:'Vay chính thống, để tạo giá trị, có kế hoạch trả → bình an.', tone:'good', ex:'Vay ngân hàng mua nhà, đã tính trước thu nhập để trả dần mỗi tháng.' },
      { ico:'✅', head:'Nợ Kiến Tạo cần đủ CẢ 3', text:'① Nguồn chính thống\n② Tạo giá trị thật\n③ Có kế hoạch trả\nThiếu 1 là rơi về Hoảng Loạn.', tone:'mid', ex:'Vay ngân hàng (①) học nghề nâng thu nhập (②), trả 2 triệu/tháng (③).' },
    ], tip:'Nợ Hoảng Loạn xử lý TRƯỚC, bất kể lãi cao hay thấp.' },
    ...nutChan,
    { ico:'🌪️', gist:'Vừa đặt mục tiêu xong, trong lòng có tiếng gì?', cards: [
      ...RESISTANCE_PATTERNS.map(r=>{ const [ico,head] = split(r.t); const x = resShort[r.key]||['','']; return { ico, head, text:x[0], tone:'mid', ex:x[1] }; }),
      { ico:'🤩', head:'Hào hứng', text:'Năng lượng tốt — chốt luôn việc đầu tiên để giữ lửa.', tone:'good', ex:'"Tuyệt! Tuần này mình bắt đầu ghi chép đầy đủ."' },
      { ico:'😌', head:'Nhẹ nhõm', text:'Viết ra rồi thấy có hướng đi, bớt mông lung.', tone:'good', ex:'"Có con số rõ ràng rồi, đỡ lo hơn hẳn."' },
      { ico:'💪', head:'Tự tin', text:'Tin mình làm được — vẫn nên chia nhỏ để chắc ăn.', tone:'good', ex:'"Mình làm được, chia ra từng tuần là xong."' },
      { ico:'🙏', head:'Biết ơn', text:'Biết ơn vì có cơ hội và người đồng hành.', tone:'good', ex:'"Cảm ơn vì mình còn đủ sức để cố gắng."' },
    ], tip:'Tiếng Lòng nặng hay nhẹ đều được ghi nhận. Rắc rối xảy ra sau khi đặt mục tiêu chỉ là bài thử quyết tâm — ghi vào Nhật Ký Rắc Rối.' },
  ];
}
const TONE = {
  bad:  'background:var(--danger-soft);border-left:6px solid var(--danger);',
  mid:  'background:var(--panel);border:1px solid var(--line);border-left:6px solid var(--line);',
  fake: 'background:var(--gold-soft);border-left:6px solid var(--gold);',
  good: 'background:var(--accent-soft);border-left:6px solid var(--accent);',
};
function readingHtml(sec, v, name){
  return `
    <div style="background:linear-gradient(135deg,var(--accent),#1f4f45);color:#fff;border-radius:24px;padding:22px 18px;text-align:center;margin-bottom:14px;">
      <div style="font-size:60px;line-height:1;">${v.ico}</div>
      <div style="font-size:21px;font-weight:900;line-height:1.35;margin-top:12px;">${esc(v.gist)}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;">
      ${v.cards.map(c=>`<div style="${TONE[c.tone]||TONE.mid}border-radius:18px;padding:14px 14px;display:flex;gap:12px;align-items:flex-start;">
        <div style="font-size:34px;line-height:1;flex-shrink:0;">${c.ico}</div>
        <div style="min-width:0;"><div style="font-size:17px;font-weight:800;line-height:1.3;">${esc(c.head)}${c.tone==='good'&&v.ico==='🚦'?' <span style="color:var(--accent);">✓ mở thông</span>':''}</div>
        <div style="font-size:16px;line-height:1.5;margin-top:3px;color:var(--ink);white-space:pre-line;">${esc(c.text)}</div>
        ${c.ex?`<div style="font-size:15.5px;line-height:1.45;margin-top:8px;padding:8px 10px;background:rgba(255,255,255,.7);border-radius:12px;color:var(--ink-soft);">📌 <b>Ví dụ:</b> ${esc(c.ex)}</div>`:''}</div>
      </div>`).join('')}
    </div>
    ${v.tip?`<div style="background:#16201c;color:#fff;border-radius:20px;padding:16px;margin-top:14px;font-size:17px;line-height:1.5;font-weight:600;">💡 ${esc(v.tip)}</div>`:''}
    <details style="margin-top:14px;"><summary style="cursor:pointer;font-size:16px;font-weight:800;color:var(--accent);padding:10px 0;">📖 Đọc thêm</summary>
      <div class="section" style="font-size:16px;line-height:1.7;margin-top:6px;">${sec.bodyHtml}</div>
    </details>`;
}

function render(container, ctx){
  if(SECTIONS.length === 0) legacyHtml();
  const VIEW = buildView();
  let open = null;
  function draw(){
    if(open == null){
      container.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
          ${SECTIONS.map((sec,i)=>`<div data-kt="${i}" style="cursor:pointer;background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:16px 4px 12px;text-align:center;box-shadow:var(--shadow-card);min-width:0;">
            <div style="font-size:40px;line-height:1;">${(TILE_META[i]||['📖'])[0]}</div>
            <div style="font-size:15px;font-weight:800;margin-top:8px;line-height:1.3;">${esc((TILE_META[i]||['','Kiến thức'])[1])}</div>
          </div>`).join('')}
        </div>`;
      container.querySelectorAll('[data-kt]').forEach(el=>{ el.onclick = ()=>{ open = Number(el.getAttribute('data-kt')); draw(); window.scrollTo(0,0); }; });
    } else {
      const sec = SECTIONS[open];
      container.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
          <span class="step-prev" id="kt-back">◀</span>
          <div style="font-size:19px;font-weight:900;line-height:1.3;">${esc((TILE_META[open]||[])[1]||sec.title)}</div>
        </div>
        ${readingHtml(sec, VIEW[open] || { ico:'📖', gist:sec.title, cards:[], tip:'' }, (TILE_META[open]||[])[1])}
        <div style="display:flex;gap:10px;margin-top:14px;">
          ${open>0?`<span class="btn btn-ghost" id="kt-prev" style="flex:1;text-align:center;margin:0;">◀</span>`:''}
          ${open<SECTIONS.length-1?`<span class="btn" id="kt-next" style="flex:1;text-align:center;margin:0;">▶</span>`:''}
        </div>`;
      container.querySelector('#kt-back').onclick = ()=>{ open = null; draw(); };
      const pv = container.querySelector('#kt-prev'); if(pv) pv.onclick = ()=>{ open--; draw(); window.scrollTo(0,0); };
      const nx = container.querySelector('#kt-next'); if(nx) nx.onclick = ()=>{ open++; draw(); window.scrollTo(0,0); };
    }
  }
  draw();
}

window.Modules = window.Modules || {};
window.Modules['kien-thuc'] = { title:'Kiến Thức Nền Tảng', render };
})();
