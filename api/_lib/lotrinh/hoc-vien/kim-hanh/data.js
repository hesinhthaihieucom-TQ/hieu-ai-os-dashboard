/* Dữ liệu lộ trình 90 ngày. Chỉ sửa nội dung ở đây, không đụng index.html.
   Cú pháp link trong chữ: {{KHOA|chữ hiển thị}} -> lấy URL ở LINKS.
   Mỗi ngày: [tên ngày, [học], [làm/chuẩn bị], [quay], bài chính [dạng, hook] hoặc null]
   Bài phụ trong ngày được tự xoay từ kho HOOK_A / HOOK_B / INVITE bên dưới (gợi ý, sửa theo chuyện thật của Hạnh). */

const LINKS = {
  BC7:  'https://hesinhthaihieu.com/tailieu/bo-cong-cu-7-buoc/',
  CK3:  'https://hesinhthaihieu.com/tailieu/checklist-3-thang/',
  GIANG:'https://www.facebook.com/giangoivlog/',
  HANNAH:'https://www.facebook.com/hannaholala1/',
  MBS:  'https://business.facebook.com/latest/home',
  BLUEPRINT:'https://www.facebook.com/business/learn',
  CREATORS:'https://creators.facebook.com/create/best-practices/',
  CAPCUT:'https://www.capcut.com/',
  CANVA:'https://canva.link/dencsrv1ywtq6hh',
  SAPO: 'https://www.sapo.vn/blog/cach-viet-content-quang-cao-facebook',
  POLICY:'https://www.sapo.vn/blog/cac-tu-vi-pham-chinh-sach-facebook',
  TCT:'https://www.facebook.com/tcthinh.vt9x/',
  TKHANH:'https://www.facebook.com/kim.hanh.799431',
  FSEARCH_PAGE:'https://www.facebook.com/search/pages/?q=',
  FSEARCH_REEL:'https://www.facebook.com/search/videos/?q='
};

const START_NOTE = 'Gợi ý ngày bắt đầu: 30/11/2026 (sửa được ở ô “Ngày bắt đầu”).';

/* Giờ đăng gợi ý theo thứ tự bài trong ngày (giãn 1 đến 2 giờ, đúng Bước 4 của bộ 7 bước) */
const SLOTS = ['7h30', '10h30', '13h00', '17h00', '20h00'];

/* 10 dạng bài. key dùng cho khung minh họa (frames.js). */
const FORMATS = {
  textnen:  { name: 'Text nền màu', frame: 'textnen', loai: 'bai', do_dai: '1 câu, tối đa 15 chữ', khi: 'Một suy nghĩ ngắn, dễ chia sẻ. Đăng nhanh, 1 phút.',
    cau_truc: ['Chọn nền màu có sẵn của Facebook', 'Viết 1 câu nói thẳng một ý (không hỏi vòng)', 'Không thêm ảnh, không thêm link'],
    loi: ['Viết 2–3 ý trong một ô', 'Dùng nền quá sặc sỡ khó đọc'] },
  textngan: { name: 'Text ngắn', frame: 'textngan', loai: 'bai', do_dai: '3 đến 5 dòng', khi: 'Một ý, kết bằng câu hỏi để người ta bình luận.',
    cau_truc: ['Dòng 1: nỗi đau hoặc câu hỏi', 'Dòng 2–4: mỗi dòng một ý', 'Dòng cuối: câu hỏi mở'],
    loi: ['Mở bằng lời chào', 'Kết bằng “Like nếu đồng ý”, Facebook xem là câu tương tác rẻ'] },
  textdai:  { name: 'Text dài', frame: 'textdai', loai: 'bai', do_dai: '150 đến 300 chữ', khi: 'Kể một chuyện thật. Đây là dạng xây niềm tin mạnh nhất.',
    cau_truc: ['2 dòng đầu đánh vào nỗi đau hoặc kể một cảnh', 'Chuyện xảy ra (3–5 đoạn ngắn)', 'Điều mình nhận ra và điều mình đổi', 'Kết: 1 câu hỏi hoặc lời mời nhẹ'],
    loi: ['Dồn thành một khối chữ không xuống dòng', 'Kể chuyện không có cảnh cụ thể'] },
  anhchu:   { name: 'Ảnh + chữ to', frame: 'anhchu', loai: 'bai', do_dai: 'Dưới 8 chữ trên ảnh', khi: 'Một câu đáng nhớ gắn với ảnh thật của Hạnh hoặc tiệm.',
    cau_truc: ['Chọn ảnh sáng, rõ', 'Đặt chữ to ở nửa dưới, nền tối mờ', 'Thêm 1 dòng chú thích'],
    loi: ['Ảnh tối, chữ nhỏ', 'Dùng ảnh mạng không phải của mình'] },
  infographic: { name: 'Infographic', frame: 'infographic', loai: 'bai', do_dai: '3 đến 5 ý', khi: 'Mẹo, các bước, danh sách. Người ta hay lưu lại.',
    cau_truc: ['Tiêu đề rõ chủ đề', '3–5 ý, đánh số, mỗi ý 1 dòng', 'Tên kênh nhỏ ở góc dưới'],
    loi: ['Quá nhiều chữ', 'Không có số thứ tự'] },
  album:    { name: 'Album ảnh', frame: 'album', loai: 'bai', do_dai: '4 đến 6 ảnh', khi: 'Kể quá trình hoặc một buổi sáng ở tiệm.',
    cau_truc: ['Chọn 4–6 ảnh cùng chủ đề', 'Mỗi ảnh 1 dòng chú thích', 'Chỉ ảnh, không trộn Reels'],
    loi: ['Trộn ảnh và Reels trong 1 album'] },
  reelcam:  { name: 'Reel nói thẳng camera', frame: 'reelcam', loai: 'reel', do_dai: '20 đến 30 giây', khi: 'Trả lời một câu hỏi, nói một quan điểm.',
    cau_truc: ['0–3 giây: câu đầu đánh vào nỗi đau', '3–20 giây: 3 ý ngắn, có phụ đề', '20–25 giây: câu chốt + mời nhắn tin'],
    loi: ['Chào hỏi dài ở đầu', 'Nhạc trend (chỉ dùng nhạc miễn phí bản quyền)'] },
  reelcanh: { name: 'Reel cảnh đời thường', frame: 'reelcanh', loai: 'reel', do_dai: '15 đến 20 giây', khi: 'Kéo người xem bằng cảnh đẹp, không cần nói. Giang Ơi làm rất mạnh dạng này.',
    cau_truc: ['Quay 3 cảnh, mỗi cảnh 4–6 giây', 'Thêm 1 dòng chữ trên hình', 'Nhạc miễn phí bản quyền, nhỏ'],
    loi: ['Quay ngang', 'Ánh sáng tối, rung'] },
  reelchu:  { name: 'Reel chữ dài trên 1 khung quay', frame: 'reelchu', loai: 'reel', do_dai: '20 đến 30 giây', khi: 'Dạng đang cho nhiều lượt xem ở đề tài hôn nhân, phụ nữ (như kênh Trần Công Thịnh).',
    cau_truc: ['Một khung quay cố định, dùng lại cho cả series', 'Chữ 6–8 dòng chạy trên hình, không cần nói', 'Dòng cuối là câu chốt, màu khác'],
    loi: ['Đổi khung quay mỗi lần, mất nhận diện', 'Chữ chỉ trích một giới, dễ bị phản ứng'] },
  reelspa:  { name: 'Reel nghề spa', frame: 'reelspa', loai: 'reel', do_dai: '15 đến 20 giây', khi: 'Cho thấy nghề thật, xây niềm tin để khách nhắn.',
    cau_truc: ['Quay tay làm da hoặc đồ nghề, không lộ mặt khách nếu chưa xin phép', '1 dòng chữ nói điều khách hay hiểu sai', 'Không ghi giá, không cam kết kết quả'],
    loi: ['Ghi giá hoặc “trị dứt điểm”', 'Dùng ảnh khách khi chưa xin phép'] }
};

/* Kho chủ đề đăng: {t: chủ đề, g: góc triển khai gợi ý}. Không phải câu hoàn chỉnh, Hạnh tự viết theo chuyện thật. */
const TOPICS = {
  A: [ /* Hôn nhân, gia đình: trục kéo reach */
    { t: 'Im lặng trong hôn nhân', g: 'Kể một lần hai vợ chồng im lặng cả tuần và điều đã mở được' },
    { t: 'Mẹ chồng, nàng dâu', g: 'Chuyện nhỏ như cái chén, nhìn từ cả hai phía' },
    { t: 'Tiền bạc trong nhà', g: 'Minh bạch với nhau, một cách nói chuyện tiền không to tiếng' },
    { t: 'Chia việc nhà', g: 'Không chia đôi, mà chia sao để không ai thấy bị bỏ rơi' },
    { t: 'Lời nói khi giận', g: 'Một câu từng nói ra và cách sửa lại' },
    { t: 'Cảm ơn chuyện nhỏ', g: 'Câu cảm ơn mỗi tuần dành cho chồng' },
    { t: 'Nhà là nơi về, không phải nơi thắng', g: 'Nhớ điều này trước khi cãi' },
    { t: 'So sánh nhà mình với nhà người ta', g: 'Nhà nào cũng có cái chén vỡ, chỉ là không đăng lên' },
    { t: 'Một buổi tối của riêng mình', g: 'Hôm mệt và điều đã giúp' },
    { t: 'Dạy con và dạy chồng', g: 'Điều con học được từ cách bố mẹ nói chuyện' },
    { t: 'Khi nào nên buông, khi nào nên giữ', g: 'Một suy nghĩ nhẹ, không phán xét' },
    { t: 'Bình yên của hôn nhân lâu năm', g: 'Ngồi cạnh nhau uống trà, không cần nói gì' },
    { t: 'Phụ nữ nói điều mình cần', g: 'Chồng không đọc được suy nghĩ, vậy nên hãy nói' },
    { t: 'Lễ Tết và chuyện hai bên gia đình', g: 'Cách chia cho êm, từ kinh nghiệm thật' }
  ],
  B: [ /* Phụ nữ sống cho mình */
    { t: 'Phụ nữ tuổi 30–40', g: 'Thôi hỏi người ta nghĩ gì, bắt đầu hỏi mình muốn gì' },
    { t: 'Góc riêng của phụ nữ', g: '30 phút không ai gọi tên mình' },
    { t: 'Học nói “không”', g: 'Một lần nói không và điều xảy ra' },
    { t: 'Độc lập không có nghĩa là không cần ai', g: 'Biết mình cần ai và cần gì' },
    { t: 'Sức khoẻ trước, nhan sắc sau', g: 'Một thói quen nhỏ giữ sức' },
    { t: 'Khóc xong rồi đứng dậy', g: 'Mạnh mẽ là gì theo cách của Hạnh' },
    { t: 'Phụ nữ tuổi 40', g: 'Đẹp rạng rỡ không nhờ son phấn, nhờ thôi sống để chứng minh' },
    { t: 'Chăm mình mà không thấy tội lỗi', g: 'Một ngày nghỉ của mẹ và vợ' },
    { t: 'Quan hệ nên buông vì hết sức, không phải hết yêu', g: 'Một suy nghĩ nhẹ' },
    { t: 'Đừng chờ được hiểu', g: 'Học cách nói để người ta hiểu' }
  ],
  C: [ /* Da nói thật */
    { t: 'Mụn không chỉ do rửa mặt ít', g: '3 thứ hay bị bỏ quên' },
    { t: 'Hàng rào da hư tổn', g: 'Vì sao dùng thêm sản phẩm mạnh làm da khó chịu hơn' },
    { t: 'Skincare 3 bước cho người bận', g: 'Làm sạch, giữ ẩm, chống nắng' },
    { t: 'Chống nắng trong nhà', g: '3 chỗ trong nhà vẫn cần bôi' },
    { t: 'Nặn mụn đúng và sai', g: 'Khác nhau thế nào khi nặn ở tiệm và tự bóp ở nhà' },
    { t: 'Da sau sinh và khi stress', g: '3 điều nên biết' },
    { t: 'Da dầu, khô, nhạy cảm', g: 'Ai hay bị nhầm loại da nhất' },
    { t: 'Thức khuya, stress, ăn đêm', g: 'Da trả giá thế nào' },
    { t: 'Sau điều trị, việc đầu tiên là bảo vệ da', g: 'Không phải bôi thêm' },
    { t: 'Chọn mỹ phẩm theo loại da', g: 'Đắt chưa chắc hợp, cách chọn đơn giản' },
    { t: 'Hỏi spa 3 câu trước khi làm liệu trình', g: 'Giúp chị em chọn an toàn' },
    { t: 'Không có sản phẩm nào hợp mọi loại da', g: 'Chủ spa nói thật' },
    { t: 'Da đẹp là thói quen nhỏ lặp lại', g: 'Không phải một buổi' },
    { t: 'Câu khách hay hỏi: da có hết mụn không', g: 'Cách mình trả lời, không hứa chắc' }
  ],
  D: [ /* Chuyện nghề */
    { t: 'Một buổi sáng ở tiệm', g: 'Chuẩn bị gì trước khi khách tới' },
    { t: 'Chuyện sau cánh cửa spa', g: 'Điều khách ít thấy ở nghề này' },
    { t: 'Một lần mình tư vấn sai', g: 'Bài học rút ra' },
    { t: 'Khách làm mình xúc động', g: 'Một câu khách nói (ẩn tên)' },
    { t: 'Vì sao mình làm nghề này', g: 'Cảnh đầu tiên, lý do ở lại' },
    { t: 'Một ngày dài của chủ spa', g: 'Từ mở cửa đến đóng cửa' },
    { t: 'Khách quay lại sau vài tuần', g: 'Quá trình quan trọng hơn kết quả một đêm' },
    { t: 'Điều mình học từ khách', g: 'Một bài học đời, không phải bài học da' }
  ],
  INV: [ /* Mời nhẹ, chỉ từ tuần 9 */
    { t: 'Tư vấn da qua tin nhắn', g: 'Gửi 1 ảnh và 2 dòng mô tả, Hạnh xem trong ngày' },
    { t: 'Bảng 3 bước chăm da đơn giản', g: 'Nhắn “DA” để nhận' },
    { t: 'Lịch trống tại tiệm tuần này', g: 'Nhắn Hạnh để hẹn giờ, tư vấn trước rồi quyết định sau' },
    { t: 'Xem lại thói quen chăm da', g: 'Mời nhắn tin kể chuyện da của mình' },
    { t: 'Giải đáp một câu hỏi và mời nhắn', g: 'Kết bài: “Ai cần thì nhắn mình”' },
    { t: 'Nhóm Zalo chị em nhẹ và đẹp', g: 'Mời vào nhóm để trao đổi' }
  ]
};
/* Vòng xoay trục cho bài phụ trong ngày: tương ứng tỷ lệ 40/25/25/10 */
const AXIS_CYCLE = ['A', 'B', 'C', 'A', 'D', 'A', 'B', 'C', 'A', 'C'];

/* Bài chính mỗi ngày: [dạng, chủ đề, góc triển khai]. Ngày 1–3 chưa đăng. Reel nằm ở các ngày này. */
const MAINS = [
  null, null, null,
  ['textdai', 'Tự giới thiệu', 'Hạnh là ai, vì sao làm nghề chăm da, vì sao lập kênh này'],
  ['anhchu', 'Giới thiệu góc làm việc', 'Ảnh góc tiệm, mời chị em ghé thăm'],
  ['textnen', 'Phụ nữ tuổi 30–40', 'Một suy nghĩ ngắn về tuổi của mình'],
  ['textngan', 'Kênh này nói chuyện gì', 'Chuyện da, chuyện nhà, chuyện lòng, mỗi ngày'],
  ['textnen', 'Hôn nhân', 'Một ý ngắn về giữ nhà êm'],
  ['textdai', 'Chuyện nghề', 'Một lần khách làm Hạnh xúc động trong tiệm'],
  ['anhchu', 'Góc riêng của phụ nữ', 'Ảnh tách trà, góc cửa sổ'],
  ['infographic', 'Da nói thật', '3 bước chăm da tối giản cho người bận'],
  ['album', 'Chuyện nghề', 'Góc tiệm hằng ngày, mỗi ảnh một dòng'],
  ['reelcanh', 'Buổi sáng của chủ spa', '15 giây pha trà, sắp bàn, nhìn ra cửa sổ'],
  ['textngan', 'Soi lại tuần đầu', '3 điều Hạnh học được sau tuần đầu viết đều'],
  ['textngan', 'Mở bài giữ chân', 'Đăng mỗi ngày mà ít người xem: chuyện Hạnh từng gặp'],
  ['reelchu', 'Hôn nhân: im lặng quá lâu', 'Chữ dài trên 1 khung quay, giọng nhẹ, không chỉ trích'],
  ['textdai', 'Hôn nhân', 'Một câu Hạnh ước nói với chồng sớm hơn và cách nói'],
  ['textnen', 'Phụ nữ: học nói “không”', 'Một ý ngắn'],
  ['album', 'Chuyện nghề', 'Một buổi sáng ở tiệm, 4 ảnh'],
  ['reelcam', 'Da nói thật: mụn', 'Mụn không chỉ do rửa mặt ít, nói thẳng camera 20 giây'],
  ['infographic', 'Mẹo viết bài', '3 kiểu mở bài làm người ta dừng lại'],
  ['textngan', 'Mẹ chồng, gia đình', 'Chuyện nhỏ trong nhà nhìn từ cả hai phía'],
  ['reelchu', 'Phụ nữ sống cho mình', '30 phút không ai gọi tên mình'],
  ['album', 'Da nói thật', 'Quá trình chăm da của một khách (đã xin phép)'],
  ['textdai', 'Chuyện nghề', 'Bài học từ một khách tuần này, ẩn tên'],
  ['infographic', 'Soi số', '3 bài được xem nhiều nhất và vì sao'],
  ['reelcam', 'Khách hỏi, chị đáp', 'Câu khách hỏi nhiều nhất'],
  ['textdai', 'Tổng kết tháng 1', 'Một tháng viết đều, điều Hạnh nhận ra về chính mình'],
  ['textdai', 'Bài thắng số 1, bản mới', 'Giữ cấu trúc, đổi hook và ví dụ'],
  ['reelchu', 'Phụ nữ: đừng chờ được hiểu', 'Học nói để người ta hiểu'],
  ['infographic', 'Bài thắng số 1, bản infographic', 'Tóm 4 ý'],
  ['textngan', 'Bài thắng số 2, bản rút gọn', 'Kết bằng câu hỏi'],
  ['textdai', 'Bài thắng số 3', 'Trả lời câu người đọc hỏi nhiều'],
  ['reelcam', 'Bài thắng của tuần', 'Nói lại bằng miệng 20 giây'],
  ['anhchu', 'Bài thắng số 4 và 5', 'Câu hay nhất của bài thắng'],
  ['textngan', 'Học dựng video', 'Nhờ chị em chỉ cách dựng'],
  ['anhchu', 'Phụ nữ', 'Một câu ngắn nền be'],
  ['reelchu', 'Hôn nhân: triết lý', 'Theo mẫu kênh Trần Công Thịnh, đề tài do Hạnh chọn'],
  ['textdai', 'Chuyện nhà bạn bè', 'Kể ẩn tên, không phán xét'],
  ['reelspa', 'Nghề spa', 'Hàng rào da cần được bảo vệ'],
  ['album', 'Chuyện nghề', '4 ảnh đẹp nhất tuần'],
  ['infographic', 'Reel đầu tiên', 'Mình học được gì sau 5 Reel đầu'],
  ['textngan', 'Nhóm Zalo', 'Mời chị em vào nhóm'],
  ['reelchu', 'Một buổi tối của riêng mình', 'Hôm mệt và điều đã giúp'],
  ['anhchu', 'Cảm ơn chị em theo dõi', 'Ảnh Hạnh cười, chữ cảm ơn'],
  ['infographic', 'Câu hỏi nhóm hay hỏi', '5 điều nhóm hỏi nhiều nhất'],
  ['reelcanh', 'Một ngày của chủ spa', 'Ghép 5 cảnh, có giờ'],
  ['textnen', 'Hỏi nhóm', 'Câu hỏi mở cho chị em'],
  ['textngan', 'Soi tuần 7', 'Nhóm Zalo đã có bao nhiêu chị em'],
  ['textngan', 'Hai tháng viết đều', 'Điều Hạnh thấy khác'],
  ['reelchu', 'Tiền bạc trong nhà', 'Minh bạch với nhau'],
  ['infographic', 'Số liệu 2 tháng', 'Điều Hạnh rút ra'],
  ['textdai', 'Dạng bài sẽ làm nhiều hơn', 'Vì sao'],
  ['reelcam', 'Series: Khách hỏi, chị đáp (tập 1)', 'Câu hỏi khách hay hỏi'],
  ['textngan', 'Kênh sẽ nói nhiều hơn về', 'Chốt trục theo số liệu'],
  ['textdai', 'Hai tháng qua', 'Hạnh học được gì'],
  ['textngan', 'Chị em tuổi 30–45', 'Chuyện hay gặp ở da và gia đình'],
  ['reelchu', 'Phụ nữ: độc lập', 'Không có nghĩa là không cần ai'],
  ['textngan', 'Hỏi chị em', 'Chị em đang vướng chuyện gì nhất'],
  ['textdai', 'Chuyện nghề', 'Một khách tới tiệm, Hạnh tư vấn thế nào (ẩn tên)'],
  ['infographic', 'Giải đáp một câu hỏi hay gặp', '3 ý trả lời'],
  ['reelcam', 'Khách hỏi, chị đáp', 'Câu hỏi số 1'],
  ['textngan', 'Soi tuần 9', 'Chị em hỏi nhiều nhất về điều gì'],
  ['textdai', 'Bài hữu ích kèm mời nhẹ', 'Giải đáp rồi mời nhắn tin'],
  ['reelchu', 'Hôn nhân: chia việc nhà', 'Chia sao để không ai thấy bị bỏ rơi'],
  ['textnen', 'Câu hỏi mở', 'Bài để ghim bình luận'],
  ['infographic', 'Da nói thật', '3 cách chăm da cuối tuần'],
  ['textdai', 'Mời nhẹ số 2', 'Một khách được tư vấn kỹ trước khi quyết định (ẩn tên)'],
  ['reelcam', 'Hữu ích kèm mời nhẹ', 'Kết bằng “nhắn mình nhé”'],
  ['textngan', 'Soi tuần 10', 'Chị em nhắn nhiều về điều gì'],
  ['textngan', 'Tư vấn da qua tin nhắn', 'Cách gửi ảnh và mô tả'],
  ['reelspa', 'Nghề spa', 'Điều khách hay hiểu sai về nặn mụn'],
  ['infographic', 'Tư vấn da', '3 điều Hạnh hỏi trước khi tư vấn'],
  ['textnen', 'Cảm ơn khách', 'Một câu cảm ơn khách đã nhắn'],
  ['textdai', 'Khách quay lại', 'Quá trình quan trọng hơn kết quả một đêm (ẩn tên)'],
  ['reelcam', 'Khách hỏi, chị đáp (tập 3)', 'Câu hỏi số 3'],
  ['textngan', 'Soi tuần 11', 'Tuần này trả lời bao nhiêu tin nhắn'],
  ['textngan', '12 tuần qua', 'Điều Hạnh học được'],
  ['infographic', '90 ngày bằng 5 con số', 'Số liệu thật của kênh'],
  ['textdai', '3 bài chị em thích nhất', 'Vì sao thắng'],
  ['textdai', 'Điều bỏ, điều giữ', 'Điều Hạnh sẽ thôi làm trên kênh'],
  ['album', 'Cảm ơn chị em', 'Những khoảnh khắc đáng nhớ'],
  ['reelcam', 'Tổng kết 90 ngày', 'Không bán hàng, chỉ kể'],
  ['textdai', 'Ba tháng', 'Đã đi được bao xa'],
  ['textngan', 'Series mới', 'Giới thiệu series sắp ra'],
  ['reelchu', 'Hôn nhân', 'Series chữ dài vòng 2'],
  ['textngan', 'Học quay đẹp hơn', 'Một mẹo Hạnh vừa học'],
  ['textdai', 'Một người bạn làm nghề khác', 'Kể chuyện nhà họ, ẩn tên'],
  ['anhchu', 'Giới thiệu kênh', 'Câu tổng quát nhất về kênh'],
  ['reelcanh', 'Vòng 2 bắt đầu', 'Cảnh mở đầu vòng 90 ngày mới']
];

/* Bài định vị theo khuôn của app Xây Nhân Hiệu (Định Vị Lượt 1 + Lượt 2). BẢN NHÁP:
   obs = quan sát công khai, sug = suy luận chưa kiểm chứng, can_hoi = Hạnh phải trả lời. */
const POS = {
  ket_luan: 'Kênh nên được định vị là **Hôn nhân – gia đình của phụ nữ 30–45 tuổi, nhìn từ một chủ spa chăm da**.',
  cong_thuc: 'Mình giúp phụ nữ 30–45 tuổi đang mệt trong chuyện nhà và chuyện da, nhẹ lòng và đẹp lên, qua góc nhìn một chủ spa nói thật.',
  truc_chinh: 'Hôn nhân – gia đình của phụ nữ 30–45 tuổi (kéo reach, đề tài đang có kênh đạt hàng triệu lượt xem).',
  tru_phu: [
    { ten: 'Da nói thật và chuyện nghề', vai_tro: 'Xây niềm tin và chuyển đổi. Đây là chỗ khách nhắn tin hỏi dịch vụ.' },
    { ten: 'Phụ nữ sống cho mình', vai_tro: 'Kéo reach, chạm cảm xúc, cầu nối giữa chuyện nhà và chuyện da.' }
  ],
  tong_quan: { tag: 'obs', t: 'Kim Hạnh, chủ một tiệm chăm da ở TP.HCM, trang cá nhân khoảng 5,6K theo dõi, đăng hầu như mỗi ngày bằng giọng hài, có ảnh khách thật, ảnh hội thảo.' },
  loi_the: { tag: 'sug', t: 'Là chủ spa thật nên nói chuyện da có uy tín, và có giọng hài tự nhiên, ít người trong ngách hôn nhân có cả hai. Cần Hạnh xác nhận số năm làm nghề và kết quả đã tạo ra.' },
  hinh_anh: { tag: 'sug', t: 'Người chị gần gũi đáng tin: nói thẳng nhưng nhẹ, hài nhưng có chiều sâu.' },
  giong_dieu: { tag: 'obs', t: 'Câu ngắn, hài, hay tự trêu mình, xưng “mình/bổn tiệm” (đang lẫn hai giọng, nên chọn một). Kể chuyện đời thường thay vì giảng giải.' },
  khong_theo_duoi: ['Không chỉ trích đàn ông hay một giới, giữ giọng nhẹ.', 'Không ghi giá, không viết “trị dứt điểm”, “hiệu quả 100%”.', 'Không chạy nhạc trend lệch định vị, chỉ dùng nhạc miễn phí bản quyền.'],
  chan_dung: { tag: 'sug', t: 'Phụ nữ 30–45 tuổi, có gia đình hoặc từng qua hôn nhân, đi làm hoặc kinh doanh nhỏ, hay mệt vì chuyện nhà, quan tâm da và nhan sắc, có khả năng chi cho chăm sóc bản thân.' },
  noi_dau: {
    be_mat: 'Da xuống sắc, mụn, mệt mỏi.',
    sau_ben_trong: 'Cảm giác mình không được nghe, phải gồng cho cả nhà.',
    noi_so: 'Sợ mình già đi mà không ai nhìn thấy, sợ hôn nhân nguội dần.',
    rao_can: 'Thấy dành tiền và thời gian cho mình là ích kỷ, sợ bị lừa khi làm đẹp.'
  },
  insight: 'Họ không chỉ muốn da đẹp, thật sự muốn được thấy mình đáng được yêu thương, vì đang sợ bị bỏ quên trong chính nhà mình, và sẽ tin người nói thật như một người chị chứ không phải người bán hàng.',
  lo_trinh: [
    { buoc: 'Nội dung miễn phí', mo_ta: 'Reel và bài về hôn nhân, phụ nữ kéo người xem mới.' },
    { buoc: 'Niềm tin', mo_ta: 'Bài chuyện nghề, da nói thật, ảnh khách thật (đã xin phép).' },
    { buoc: 'Hội thoại', mo_ta: 'Bình luận, nhóm Zalo “chị em nhẹ và đẹp”, tin nhắn.' },
    { buoc: 'Tài nguyên miễn phí', mo_ta: 'Bảng 3 bước chăm da, nhắn “DA” để nhận.' },
    { buoc: 'Tư vấn / đến tiệm', mo_ta: 'Tư vấn da qua tin nhắn rồi mời đến tiệm xem da trực tiếp.' }
  ],
  can_sua_ngay: [
    'Ảnh bìa đang là ảnh sự kiện, đổi thành 1 câu nói Hạnh giúp ai.',
    'Phần giới thiệu mới ghi “Blog cá nhân”, viết lại theo mẫu Mình giúp [ai] [chuyện gì].',
    'Chưa có bài ghim: ghim 1 bài tự giới thiệu và cách nhắn tin.',
    'Chốt giọng xưng hô “mình” thay vì lẫn “bổn tiệm”.',
    'Reel đang chủ yếu quay tại tiệm (104 đến 2,2K lượt xem), thêm Reel đề tài hôn nhân, phụ nữ.'
  ],
  can_hoi: [
    'b1: Hạnh có biến cố hoặc hành trình nào về hôn nhân, gia đình, nghề mà chị em thấy đồng cảm không?',
    'c1: Hạnh thoải mái lộ mặt tới mức nào?',
    'd3: Điều Hạnh tin sâu nhất về hôn nhân và phụ nữ mà không phải ai cũng đồng ý?',
    'a2: Hạnh muốn dẫn về dịch vụ nào, một liệu trình cụ thể hay tư vấn da?'
  ]
};

/* Tuần: tên, mục tiêu, việc chuẩn bị/mua trong tuần */
const WEEKS = [
  { n: 1, name: 'Dọn nền, chốt giọng', goal: 'Chốt ngách, làm sạch bộ mặt kênh, mua đồ nghề tối thiểu. Chưa cần đăng nhiều.', prep: ['Mua đồ nghề tối thiểu (xem tab Đồ nghề)', 'Tạo thư mục “Ảnh Reel” và “Ảnh khách đã xin phép” trong điện thoại'] },
  { n: 2, name: 'Tập đăng đều, 7 dạng bài', goal: 'Đăng mỗi ngày, xoay đủ các dạng bài, không bỏ ngày nào. Lên lịch bằng Meta Business Suite.', prep: ['Mỗi tối chuẩn bị bài cho ngày mai', 'Lưu 10 bài mẫu 100+ chia sẻ'] },
  { n: 3, name: 'Mở bài giữ chân người xem', goal: '2 dòng đầu đánh vào nỗi đau. Trả lời mỗi bình luận một câu khác nhau.', prep: ['Soạn 10 câu mở bài kiểu “Mình từng…”'] },
  { n: 4, name: 'Soi số lần 1, chốt 5 bài thắng', goal: 'Mở bảng Kiếm tiền, ghi top 5 bài thắng và 3 bài chìm. Chưa kết luận khi chưa đủ 28 ngày.', prep: ['Tạo bảng soi số (ghi chú điện thoại hoặc sổ tay)'] },
  { n: 5, name: 'Nhân bản bài thắng', goal: 'Mỗi bài thắng làm thêm 1 phiên bản ở dạng khác. Chỉ đổi 1 thứ mỗi lần.', prep: ['Bảng 5 bài thắng đã in hoặc chụp màn hình'] },
  { n: 6, name: 'Thêm Reels', goal: '2 Reel mỗi tuần, ưu tiên cảnh đời thường. Chỉ dùng nhạc miễn phí bản quyền.', prep: ['Cài CapCut, chọn nhạc miễn phí bản quyền', 'Soạn sẵn 5 cảnh b-roll 10 giây'] },
  { n: 7, name: 'Tập người của riêng', goal: 'Lập nhóm Zalo, chia sẻ bài vào group đúng ngách, mời người đã like.', prep: ['Tạo nhóm Zalo “Chị em nhẹ và đẹp”'] },
  { n: 8, name: 'Soi số lần 2, chốt trục', goal: 'Chọn 2 dạng bài là “mỏ vàng” của riêng Hạnh. Bỏ dạng chìm.', prep: ['Chụp màn hình tiêu chí Kiếm tiền, so với tuần 4'] },
  { n: 9, name: 'Hiểu khách', goal: 'Viết chân dung khách, gom 10 câu hỏi hay gặp, chọn 1 dịch vụ để giới thiệu.', prep: ['Tạo file “10 câu khách hay hỏi”'] },
  { n: 10, name: 'Bài mời nhẹ', goal: '4 bài hữu ích thì 1 bài mời nhẹ. Ghim bình luận chỉ cách nhắn tin.', prep: ['Viết 3 mẫu lời mời nhẹ (không giá, không cam kết)'] },
  { n: 11, name: 'Trả lời tin nhắn', goal: 'Soạn kịch bản 3 câu, trả lời trong ngày, ghi bảng ai hỏi gì.', prep: ['Tạo 3 tin nhắn trả lời nhanh trong Messenger'] },
  { n: 12, name: 'Tổng kết 90 ngày', goal: 'So số liệu tuần 4 với tuần 12, chọn hướng cho 90 ngày sau.', prep: ['Chụp màn hình số liệu để lưu'] },
  { n: 13, name: 'Nâng cấp và kế hoạch tiếp (ngày 85–90)', goal: 'Chọn series cố định, lập lịch 90 ngày sau.', prep: [] }
];

/* 90 ngày. [tên, [học], [làm], [quay], bài chính] */
const DAYS = [
/* ===== TUẦN 1 ===== */
['Chốt ngách và giọng nói',
  ['Đọc Bước 1 của {{BC7|Bộ công cụ 7 bước}} (15 phút)'],
  ['Viết 1 câu ngách: “Mình giúp chị em 30–45 tuổi sống nhẹ và đẹp hơn, từ chuyện da đến chuyện nhà”. Sửa theo lời của Hạnh.', 'Chọn 2 trục: A là đời sống, triết lý phụ nữ, hôn nhân, gia đình; B là da và nghề spa nói thật.', 'Liệt kê 10 câu chuyện thật của Hạnh (khách, nghề, gia đình) làm kho ý.'], [], null],
['Học từ kênh viral',
  ['Xem 20 Reel gần nhất của {{GIANG|Giang Ơi}}, ghi 5 điều lặp lại (cảnh, chữ, độ dài)', 'Xem 10 Reel của {{HANNAH|HannahOlala}}, ghi cách mở 3 giây đầu'],
  ['Ghi sổ: Reel nào xem hết, vì sao', 'Chọn 1 màu chủ đạo cho kênh (be, nâu, hồng đất)'], [], null],
['Dọn bộ mặt kênh',
  ['Dành 20 phút mở {{CANVA|mẫu Canva làm ảnh chữ}}, thử đổi chữ và ảnh nền'],
  ['Đổi ảnh đại diện: mặt rõ, sáng, mỉm cười', 'Làm ảnh bìa có đúng 1 câu (dưới 8 chữ) nói Hạnh giúp ai', 'Viết phần giới thiệu: Mình giúp… Mỗi ngày mình chia sẻ… Cần tư vấn da? Nhắn mình', 'Gắn nút Nhắn tin, bật chế độ chuyên nghiệp, cài thanh toán và thuế'], [], null],
['Tự giới thiệu, đăng bài đầu tiên',
  ['Đọc Bước 2 (7 dạng bài) trong {{BC7|Bộ công cụ 7 bước}}'],
  ['Viết 3 bài tự giới thiệu: Hạnh là ai, vì sao làm nghề này, kênh này dành cho ai'], [],
  ['Text dài', 'Mình là Hạnh, chủ một tiệm chăm da. Mình lập kênh này để nói thật về da, và những chuyện chị em ít dám nói.']],
['Mua đồ nghề, thử ánh sáng',
  ['Đọc nhanh {{CREATORS|hướng dẫn tạo nội dung của Facebook}} phần Reels'],
  ['Đặt mua đồ nghề (tab Đồ nghề), nếu chưa có', 'Dùng điện thoại hiện có: chọn góc sáng gần cửa sổ'], ['Quay thử 15 giây nói “Xin chào” ở 3 góc sáng khác nhau, chọn góc đẹp nhất'],
  ['Ảnh + chữ to', 'Ảnh góc làm việc của Hạnh, chữ: “Chị em ghé thăm nhé”']],
['Săn bài mẫu thắng',
  ['Học cách lọc “K shares” trên Facebook (Bước 4, {{BC7|bộ 7 bước}})', 'Xem {{SAPO|bài về viết content trên Facebook}}'],
  ['Tìm 10 bài trong ngách chị em, hôn nhân, gia đình có 100+ chia sẻ', 'Ghi vào bảng: hook, dạng bài, vì sao hay', 'Nhớ copy MÔ HÌNH, không copy BÀI'], [],
  ['Text nền màu', 'Một câu triết lý ngắn về phụ nữ, tự viết']],
['Lên lịch cả tuần sau',
  ['Học cách lên lịch bằng {{MBS|Meta Business Suite}} (nhớ lên lịch kèm bình luận)'],
  ['Lên lịch 7 ngày tới, mỗi ngày 3 bài', 'Đọc lại giới thiệu kênh, soát lỗi chính tả'], [],
  ['Text ngắn', 'Tuần này mình bắt đầu viết đều. Ai muốn cùng đi chung, nhắn mình “có”.']],
/* ===== TUẦN 2 ===== */
['Bắt đầu đăng đều 3 bài',
  ['Ôn 7 dạng bài, xem bảng “làm nhanh từng dạng” trong {{CK3|Checklist 3 tháng}}'],
  ['Kiểm tra bài đã lên lịch', 'Trả lời mọi bình luận mới (mỗi người một câu khác nhau)'], [],
  ['Text nền màu', 'Một câu triết lý phụ nữ ngắn']],
['Text dài kể chuyện',
  ['Học cấu trúc kể chuyện: Mình từng… Sau đó… Mình chỉ đổi đúng 1 điều…'],
  ['Viết 1 bài text dài từ câu chuyện thật của Hạnh (khách, mẹ chồng, nghề)'], [],
  ['Text dài', 'Một lần mình khóc trong tiệm vì khách hỏi: “Chị có mệt không?” Mình học được điều gì?']],
['Ảnh + chữ to',
  ['Làm 3 mẫu ảnh chữ to trong {{CANVA|Canva}}, lưu mẫu để dùng lại'],
  ['Chụp 5 ảnh đẹp ở tiệm / góc nhà (sáng, gọn)'], ['Chụp ảnh tay đang cầm tách trà, lọ sản phẩm, góc cửa sổ'],
  ['Ảnh + chữ to', 'Chữ: “Phụ nữ cần một góc riêng.”']],
['Infographic đầu tiên',
  ['Học làm infographic: 1 ảnh, 3 đến 5 ý, mỗi ý 1 dòng'],
  ['Làm infographic “3 bước chăm da cho người bận” bằng ChatGPT. {{FMT:infographic|Xem câu lệnh có sẵn}}'], [],
  ['Infographic', '3 bước chăm da tối giản: làm sạch, giữ ẩm, chống nắng']],
['Album ảnh',
  ['Nhớ quy tắc: album chỉ toàn ảnh HOẶC toàn Reels'],
  ['Tạo album “Góc tiệm của mình” gồm 4 ảnh'], [],
  ['Album ảnh', 'Góc tiệm hằng ngày, kể 1 dòng mỗi ảnh']],
['Thử Reel đầu tiên (cảnh đời thường)',
  ['Xem lại 3 Reel đời thường của {{GIANG|Giang Ơi}}, ghi độ dài và chữ'],
  ['Cài {{CAPCUT|CapCut}}, thử ghép 3 cảnh 5 giây', 'Chọn nhạc miễn phí bản quyền, không dùng nhạc trend'], ['Quay 3 cảnh dọc: pha trà, sắp xếp bàn, nhìn ra cửa sổ'],
  ['Reels', 'Cảnh đời thường 15 giây, chữ 1 dòng: “Buổi sáng của chủ spa.” (không cần thoại)']],
['Soi nhanh tuần 2',
  ['Đọc tuần 2 của {{CK3|Checklist 3 tháng}}'],
  ['Ghi 3 bài nhiều tương tác nhất tuần này vào sổ', 'Kiểm tra mỗi ngày có đủ 3 bài chưa'], [],
  ['Text ngắn', 'Tuần đầu viết đều. 3 điều mình học được.']],
/* ===== TUẦN 3 ===== */
['Mở bài bằng nỗi đau',
  ['Học 3 công thức mở bài ở Bước 3 {{BC7|bộ 7 bước}}'],
  ['Viết lại 5 bài cũ với mở bài mạnh hơn', 'Nhớ: không mở bằng “Xin chào cả nhà”'], [],
  ['Text ngắn', 'Đăng mỗi ngày mà không ai xem? Mình từng thế. Chỉ đổi 1 điều:']],
['Nói chuyện chồng, vợ không gây tổn thương',
  ['Đọc {{POLICY|các từ dễ bị Facebook từ chối}} để tránh'],
  ['Viết 3 bài về hôn nhân bằng giọng nhẹ, không chỉ trích ai'], [],
  ['Text dài', 'Một câu mình ước nói với chồng sớm hơn, và cách mình nói.']],
['Từ khoá ngách',
  ['Học cách cài từ khoá ngách vào chữ trong bài và ảnh'],
  ['Chọn 5 từ khoá: phụ nữ, hôn nhân, gia đình, da, chăm da', 'Dùng mỗi từ vào ít nhất 1 bài'], [],
  ['Ảnh + chữ to', 'Chữ trên ảnh có từ “phụ nữ” hoặc “da”']],
['Trả lời mỗi người một câu khác',
  ['Đọc lại phần trả lời bình luận, Bước 3 {{BC7|bộ 7 bước}}'],
  ['Dành 30 phút trả lời hết bình luận, mỗi câu khác nhau', 'Mời người bình luận theo dõi Page'], [],
  ['Text nền màu', 'Một câu hỏi để người đọc trả lời bằng kinh nghiệm của họ']],
['Bài kể về nghề',
  ['Xem 5 bài kể nghề của chủ spa khác để học cách kể (tìm trên Facebook)'],
  ['Viết 1 bài “Một buổi sáng ở tiệm” bằng giọng của mình'], ['Chụp 4 ảnh buổi sáng ở tiệm'],
  ['Album ảnh', 'Một buổi sáng ở tiệm: 4 ảnh, 4 dòng chú thích']],
['Reel nói thẳng camera',
  ['Xem 3 Reel nói thẳng camera của {{HANNAH|HannahOlala}}, ghi câu mở đầu'],
  ['Viết kịch bản 20 giây: nỗi đau, 3 ý, 1 câu mời nhắn tin'], ['Quay 3 lần, chọn lần tự nhiên nhất'],
  ['Reels', 'Nói thẳng camera 20 giây: “Mụn không phải do bạn rửa mặt ít.”']],
['Soi nhanh tuần 3',
  ['Đọc tuần 3 của {{CK3|Checklist 3 tháng}}'],
  ['Đánh dấu bài nhiều chia sẻ nhất tuần', 'Ghi 3 mở bài tốt nhất vào sổ'], [],
  ['Infographic', '3 câu mở bài làm người ta dừng lại']],
/* ===== TUẦN 4 ===== */
['Đăng đều, hoàn thiện lịch',
  ['Xem lại cách giãn bài trong ngày (Bước 4)'],
  ['Kiểm tra lịch tuần này, giãn ít nhất 1 đến 2 giờ giữa các bài'], [],
  ['Text ngắn', 'Câu triết lý phụ nữ về tuổi tác']],
['Săn thêm bài mẫu thắng',
  ['Học cách phân biệt bài mô hình tốt và bài chỉ nhiều like'],
  ['Lưu thêm 10 bài mẫu mới', 'Đổi hook, ví dụ, bố cục, không copy'], [],
  ['Text dài', 'Kể 1 bài học từ khách tuần này (ẩn tên)']],
['Ảnh khách, xin phép',
  ['Học cách xin phép khách dùng ảnh: nhắn tin, ghi lại sự đồng ý'],
  ['Xin phép ít nhất 3 khách cho dùng ảnh, ẩn mặt nếu cần'], ['Chụp ảnh quá trình chăm da của khách đồng ý'],
  ['Album ảnh', 'Quá trình chăm da của một khách (đã xin phép), không cam kết']],
['Chuẩn bị soi số',
  ['Mở {{MBS|Meta Business Suite}} xem mục “Insights” hoặc “Kiếm tiền”'],
  ['Tạo bảng soi số: bài, dạng bài, mở bài, lượt xem, chia sẻ, vì sao thắng/chìm'], [],
  ['Text ngắn', 'Mình đã đăng 25 ngày. Mình học được…']],
['Soi số lần 1',
  ['Đọc Bước 6 {{BC7|bộ 7 bước}}'],
  ['Mở màn hình tiêu chí Kiếm tiền, chụp lại', 'Ghi top 5 bài thắng, 3 bài chìm', 'Chỉ đánh giá khi đủ 28 ngày'], [],
  ['Infographic', '3 bài của kênh mình được xem nhiều nhất và vì sao (đã soi số)']],
['Reel mở bằng nỗi đau',
  ['Xem 3 Reel của kênh spa có nhiều tương tác (ví dụ Lux Spa, Sense Spa) để thấy cách mở đầu'],
  ['Viết kịch bản 20 giây theo câu hỏi khách hay hỏi'], ['Quay 1 Reel, đặt chữ phụ đề'],
  ['Reels', 'Một câu hỏi khách hỏi nhiều nhất và câu trả lời của mình']],
['Mốc qua cửa tháng 1',
  ['Đọc mục “mốc qua cửa” tháng 1 trong {{CK3|Checklist 3 tháng}}'],
  ['Kiểm tra: nền sạch, 10 bài mẫu, 5 bài thắng, đăng đủ 28 ngày', 'Viết 3 điều làm tốt và 3 điều sẽ đổi trong tháng 2'], [],
  ['Text dài', 'Một tháng viết đều. Mình học được điều gì về chính mình?']],
/* ===== TUẦN 5 ===== */
['Chọn bài thắng để nhân bản',
  ['Đọc Tuần 5 trong {{CK3|Checklist 3 tháng}}'],
  ['Mở bảng 5 bài thắng, hiểu vì sao thắng: mở bài, dạng, chủ đề'], [],
  ['Text dài', 'Phiên bản mới của bài thắng số 1, đổi hook và ví dụ']],
['Bản 2: đổi dạng',
  ['Học cách đổi dạng: text dài thành infographic'],
  ['Làm bản infographic từ bài thắng số 1'], [],
  ['Infographic', 'Tóm tắt bài thắng số 1 thành 4 ý']],
['Bản 3: ngắn gọn',
  ['Nhớ: mỗi lần chỉ đổi 1 thứ'],
  ['Làm bản text ngắn của bài thắng số 2, kết bằng câu hỏi'], [],
  ['Text ngắn', 'Bản rút gọn bài thắng số 2']],
['Bài thắng số 3',
  ['Xem lại bình luận của bài thắng số 3, người ta hỏi gì'],
  ['Viết bài trả lời đúng câu hỏi được hỏi nhiều'], [],
  ['Text dài', 'Trả lời câu hỏi người đọc hay hỏi ở bài thắng số 3']],
['Bài thắng số 4 và 5',
  ['Ghi lại: bản nào lên tốt hơn bản cũ'],
  ['Làm bản mới cho bài thắng số 4 và 5'], [],
  ['Ảnh + chữ to', 'Câu hay nhất của bài thắng số 4']],
['Reel từ bài thắng',
  ['Chọn 1 bài thắng nói lại bằng miệng, 20 giây'],
  ['Viết kịch bản từ bài thắng'], ['Quay dọc, nói thẳng camera, câu đầu đánh vào nỗi đau'],
  ['Reels', 'Bài thắng của tuần nói lại trong 20 giây']],
['Soi tuần 5',
  ['Xem bản nào mới tốt hơn bản cũ'],
  ['Ghi kết quả bản mới vào bảng soi số'], [],
  ['Text ngắn', 'Mình đã làm lại bài cũ. Bài nào chạy hơn?']],
/* ===== TUẦN 6 ===== */
['Học dựng Reel đơn giản',
  ['Xem hướng dẫn dựng cơ bản trong {{CAPCUT|CapCut}} (cắt, ghép, chữ, nhạc)'],
  ['Dựng thử 1 Reel 15 giây từ b-roll đã quay'], ['Quay thêm 5 cảnh 10 giây làm kho b-roll'],
  ['Text ngắn', 'Mình đang học dựng video. Chị em nào dựng giỏi chỉ mình với.']],
['Chọn nhạc miễn phí bản quyền',
  ['Mở thư viện nhạc miễn phí trong Facebook / CapCut, lưu 5 bài'],
  ['Kiểm tra: không dùng nhạc trend, không dùng nhạc bản quyền'], [],
  ['Ảnh + chữ to', 'Câu triết lý ngắn, nền be']],
['Reel triết lý phụ nữ',
  ['Xem 5 Reel của {{TCT|Trần Công Thịnh}}: cùng khung quay, chữ dài trên hình, câu chốt cuối. Ghi 3 Reel nhiều xem nhất và 3 Reel ít xem nhất, so sánh đề tài'],
  ['Chọn 1 câu từ kho HOOK_A, viết kịch bản 20 giây'], ['Quay nền yên tĩnh, nói chậm'],
  ['Reels', 'Triết lý phụ nữ 20 giây, kết bằng 1 câu hỏi']],
['Nghỉ quay, củng cố nội dung',
  ['Đọc lại 3 mở bài mạnh nhất của mình'],
  ['Viết 10 bài lên lịch cho 3 ngày tới'], [],
  ['Text dài', 'Chuyện nhà bạn bè kể cho mình nghe (ẩn tên)']],
['Reel nghề spa',
  ['Xem lại cách quay tay làm da, không lộ mặt khách'],
  ['Xin phép khách trước khi quay'], ['Quay tay làm da hoặc cảnh sát khuẩn, 15 giây'],
  ['Reels', 'Khoảnh khắc nghề spa, kèm 1 dòng chữ, không ghi giá']],
['Album Reels',
  ['Nhớ: album Reels chỉ chứa Reels'],
  ['Tạo album “Reels của Hạnh” gồm các Reel đã đăng'], [],
  ['Album ảnh', 'Chọn 4 ảnh đẹp nhất tuần']],
['Soi Reels',
  ['Xem Reel nào được xem nhiều nhất, ghi vì sao'],
  ['Cập nhật bảng soi số: Reel cảnh đời thường vs nói thẳng camera'], [],
  ['Infographic', 'Mình học được gì sau 5 Reel đầu']],
/* ===== TUẦN 7 ===== */
['Lập nhóm Zalo',
  ['Học cách lập nhóm Zalo và đặt luật nhóm'],
  ['Tạo nhóm “Chị em nhẹ và đẹp”, viết luật nhóm 5 dòng', 'Mời 10 khách quen và bạn bè'], [],
  ['Text ngắn', 'Mình lập nhóm Zalo chị em. Ai cần nhắn mình “nhóm”.']],
['Chia sẻ vào group đúng ngách',
  ['Đọc luật group trước khi đăng'],
  ['Tìm 3 group công khai về phụ nữ, hôn nhân, chăm da', 'Chia sẻ bài hữu ích (không bán hàng)'], [],
  ['Text dài', 'Bài hữu ích để chia sẻ vào group, không mời mua']],
['Mời người like theo dõi',
  ['Học cách bấm “Mời” những người đã like bài'],
  ['Mời hết người đã tương tác', 'Cảm ơn từng người bằng 1 câu khác nhau'], [],
  ['Ảnh + chữ to', 'Cảm ơn chị em đã theo dõi']],
['Bài hữu ích cho nhóm',
  ['Xem nhóm Zalo đang hỏi gì'],
  ['Viết bài trả lời câu hỏi chung của nhóm'], [],
  ['Infographic', '5 điều nhóm hỏi nhiều nhất']],
['Reel “Một ngày của chủ spa”',
  ['Xem lại cách ghép 5 cảnh nhanh trong CapCut'],
  ['Lên kịch bản 5 cảnh 4 giây'], ['Quay 5 cảnh: mở cửa, trà, khách tới, dọn đồ, đóng cửa'],
  ['Reels', 'Một ngày của chủ spa, ghép 5 cảnh có giờ']],
['Chăm nhóm',
  ['Xem cách các nhóm chị em duy trì trò chuyện'],
  ['Đăng 1 câu hỏi vào nhóm Zalo mỗi ngày', 'Trả lời mọi tin nhắn trong nhóm'], [],
  ['Text nền màu', 'Câu hỏi mở cho chị em chia sẻ kinh nghiệm']],
['Soi tuần 7',
  ['Xem bao nhiêu người vào nhóm Zalo'],
  ['Ghi số thành viên, số tin nhắn hỏi về da'], [],
  ['Text ngắn', 'Nhóm Zalo đang có bao nhiêu chị em và mình học được gì']],
/* ===== TUẦN 8 ===== */
['Chuẩn bị soi lần 2',
  ['Mở lại bảng soi số tuần 4'],
  ['Chụp màn hình tiêu chí Kiếm tiền hôm nay'], [],
  ['Text ngắn', 'Hai tháng viết đều, mình thấy…']],
['Soi số lần 2',
  ['Đọc Tuần 8 của {{CK3|Checklist 3 tháng}}'],
  ['So với tuần 4: lượt xem, chia sẻ, người theo dõi', 'Lọc 60 ngày qua, ghi top 5 mới'], [],
  ['Infographic', 'Số liệu 2 tháng và điều mình rút ra']],
['Chốt 2 dạng mỏ vàng',
  ['Học cách đọc số: dạng nào lặp lại nhiều lần thắng'],
  ['Chọn 2 dạng bài thắng nhất và 1 dạng bỏ'], [],
  ['Text dài', 'Kể 1 dạng bài mình sẽ làm nhiều hơn và vì sao']],
['Chốt trục A hay B',
  ['Xem lại chủ đề nào được bình luận nhiều'],
  ['Quyết định tỷ lệ trục A và B cho tháng 3'], [],
  ['Text ngắn', 'Kênh này sẽ nói nhiều hơn về…']],
['Series cố định',
  ['Xem kênh nào có series quen thuộc (ví dụ “Khách hỏi, chị đáp”)'],
  ['Đặt tên 1 series, viết 5 ý đầu'], ['Quay 2 tập đầu của series'],
  ['Reels', 'Tập 1 của series do Hạnh đặt tên']],
['Nghỉ nhẹ, dọn kho ý',
  ['Rà lại kho ý'],
  ['Xoá ý không dùng, giữ 20 ý tốt nhất'], [],
  ['Album ảnh', 'Ảnh đẹp nhất tháng']],
['Mốc qua cửa tháng 2',
  ['Đọc mục mốc tháng 2'],
  ['Kiểm tra: biết 2 dạng thắng, có nhóm Zalo, có 8+ Reel'], [],
  ['Text dài', 'Hai tháng qua mình học được điều gì?']],
/* ===== TUẦN 9 ===== */
['Chân dung khách',
  ['Đọc Tuần 9 của {{CK3|Checklist 3 tháng}}'],
  ['Viết chân dung khách 5 dòng: ai, đau gì, đã thử gì, muốn gì, hay hỏi gì'], [],
  ['Text ngắn', 'Chị em tuổi 30–45 hay gặp chuyện này với da và gia đình']],
['Gom 10 câu hỏi',
  ['Đọc lại bình luận và tin nhắn 2 tháng qua'],
  ['Gom 10 câu hỏi hay gặp nhất, mỗi câu là 1 bài sắp tới'], [],
  ['Infographic', '5 câu chị em hỏi mình nhiều nhất']],
['Hỏi thẳng 3 người',
  ['Học cách hỏi: “Bạn đang vướng chuyện gì nhất?”'],
  ['Nhắn 3 người đã tương tác, ghi đúng lời họ'], [],
  ['Text ngắn', 'Chị em đang vướng chuyện gì nhất? Kể mình nghe.']],
['Chọn 1 dịch vụ để giới thiệu',
  ['Xem {{SAPO|cách viết content}} phần giới thiệu sản phẩm'],
  ['Chọn 1 dịch vụ (ví dụ tư vấn da 15 phút), viết 3 dòng mô tả không giá, không cam kết'], [],
  ['Text dài', 'Một khách tới tiệm vì chuyện này, mình tư vấn thế nào (ẩn tên)']],
['Trả lời câu hỏi số 1 và 2',
  ['Xem lại câu trả lời trong tin nhắn'],
  ['Viết 2 bài giải đáp 2 câu hỏi hay gặp nhất'], [],
  ['Infographic', 'Giải đáp 1 câu hỏi hay gặp']],
['Reel “Khách hỏi, chị đáp”',
  ['Xem lại Reel series'],
  ['Chọn 1 câu hỏi khách hay hỏi'], ['Quay 20 giây có phụ đề'],
  ['Reels', 'Khách hỏi, chị đáp: câu hỏi số 1']],
['Soi tuần 9',
  ['Xem tin nhắn hỏi về da tuần này'],
  ['Ghi số tin nhắn mới và nội dung hay hỏi'], [],
  ['Text ngắn', 'Tuần này chị em hỏi mình nhiều nhất về…']],
/* ===== TUẦN 10 ===== */
['Học công thức bài mời nhẹ',
  ['Đọc Tuần 10 {{CK3|Checklist 3 tháng}}: nêu vấn đề, cách tự làm, lời mời nhẹ'],
  ['Viết 3 mẫu bài mời nhẹ không có giá, không cam kết'], [],
  ['Text dài', 'Bài hữu ích kèm lời mời nhẹ ở cuối']],
['Bài mời nhẹ số 1',
  ['Xem lại danh sách từ cấm: không giá, không “trị dứt điểm”'],
  ['Viết bài giải đáp + “ai cần thì nhắn mình”'], [],
  ['Text dài', 'Giải đáp câu hỏi hay gặp, kết bằng lời mời nhắn tin']],
['Ghim bình luận',
  ['Học cách ghim bình luận'],
  ['Ghim bình luận chỉ cách nhắn tin hoặc xem thêm'], [],
  ['Text ngắn', 'Câu hỏi mở']],
['Bài hữu ích liên tục',
  ['Nhớ: 4 bài hữu ích thì 1 bài mời'],
  ['Kiểm tra tỷ lệ trong lịch tuần'], [],
  ['Infographic', 'Ba cách chăm da cuối tuần']],
['Bài mời nhẹ số 2',
  ['Xem lại tin nhắn từ bài mời số 1'],
  ['Viết bài mời nhẹ số 2, đổi dịch vụ giới thiệu'], [],
  ['Text dài', 'Kể 1 khách đã được tư vấn kỹ trước khi quyết định (ẩn tên)']],
['Reel mời nhẹ',
  ['Xem Reel kết thúc bằng lời mời nhắn tin'],
  ['Viết kịch bản kết bằng “nhắn mình nhé”'], ['Quay 20 giây'],
  ['Reels', 'Reel hữu ích kết bằng lời mời nhắn tin']],
['Soi tuần 10',
  ['Ghi số tin nhắn từ các bài mời'],
  ['Xem bài mời nào được nhắn nhiều'], [],
  ['Text ngắn', 'Chị em nhắn mình nhiều nhất về…']],
/* ===== TUẦN 11 ===== */
['Kịch bản 3 câu nhắn tin',
  ['Đọc Tuần 11 {{CK3|Checklist 3 tháng}}'],
  ['Soạn 3 câu: chào + hỏi vấn đề, hỏi thêm 1 câu, gợi ý bước tiếp theo'], [],
  ['Text ngắn', 'Mình nhận tư vấn qua tin nhắn']],
['Tin nhắn trả lời nhanh',
  ['Học cách cài tin nhắn trả lời nhanh trong Messenger'],
  ['Cài 3 tin nhắn trả lời nhanh'], [],
  ['Text dài', 'Mình làm thế nào để trả lời đủ trong ngày']],
['Bảng ai hỏi gì',
  ['Học cách ghi chú khách đơn giản'],
  ['Tạo bảng: ai hỏi, hỏi gì, ngày trả lời, bước tiếp theo'], [],
  ['Infographic', 'Ba điều mình hỏi khi nhận tư vấn da']],
['Trả lời trong ngày',
  ['Đặt giờ trả lời tin nhắn: 9h, 14h, 21h'],
  ['Trả lời mọi tin nhắn, ghi bảng'], [],
  ['Text nền màu', 'Câu cảm ơn khách đã nhắn']],
['Theo dõi người đã hỏi',
  ['Học cách nhắn lại nhẹ sau 3 ngày'],
  ['Nhắn lại 3 người đã hỏi, hỏi da có đỡ hơn không'], [],
  ['Text dài', 'Một khách hỏi rồi quay lại sau vài tuần (ẩn tên)']],
['Reel “Khách hỏi, chị đáp” tập 3',
  ['Xem lại câu hỏi hay gặp'],
  ['Chọn câu hỏi'], ['Quay 20 giây có phụ đề'],
  ['Reels', 'Khách hỏi, chị đáp: câu hỏi số 3']],
['Soi tuần 11',
  ['Đếm số tin nhắn tư vấn tuần này'],
  ['Ghi số khách hẹn và khách đến tiệm nếu có'], [],
  ['Text ngắn', 'Tuần này mình trả lời bao nhiêu tin nhắn']],
/* ===== TUẦN 12 ===== */
['Chuẩn bị tổng kết',
  ['Mở lại bảng soi số tuần 4 và 8'],
  ['Chụp màn hình tiêu chí Kiếm tiền hôm nay'], [],
  ['Text ngắn', '12 tuần qua mình học được…']],
['Tổng kết số liệu',
  ['Đọc tổng kết trong {{CK3|Checklist 3 tháng}}'],
  ['So tuần 4, 8, 12: lượt xem, người theo dõi, tin nhắn, lịch hẹn'], [],
  ['Infographic', '90 ngày qua bằng 5 con số']],
['Bài thắng của 90 ngày',
  ['Chọn 3 bài thắng nhất'],
  ['Lưu kèm lý do vì sao thắng'], [],
  ['Text dài', '3 bài chị em thích nhất và vì sao']],
['Điều bỏ, điều giữ',
  ['Xem lại các dạng bài chìm'],
  ['Viết: 3 điều giữ, 3 điều bỏ, 3 điều thử mới'], [],
  ['Text dài', 'Điều mình sẽ thôi làm trên kênh']],
['Cảm ơn chị em',
  ['Xem lại số người theo dõi'],
  ['Viết bài cảm ơn thật lòng, nêu 3 khoảnh khắc'], [],
  ['Album ảnh', 'Những khoảnh khắc đáng nhớ của kênh']],
['Reel tổng kết',
  ['Xem Reel tổng kết của kênh khác'],
  ['Viết kịch bản 30 giây'], ['Quay Reel tổng kết, có cảm xúc, không bán hàng'],
  ['Reels', '90 ngày xây kênh của mình']],
['Mốc qua cửa tháng 3',
  ['Đọc mục mốc tháng 3'],
  ['Kiểm tra: có quy trình từ người xem đến tin nhắn đầu tiên'], [],
  ['Text dài', 'Ba tháng, mình đã đi được bao xa']],
/* ===== NGÀY 85–90 ===== */
['Chọn series cố định',
  ['Xem kênh có series quen thuộc'],
  ['Chọn 1 series, đặt tên và lịch ra tập'], [],
  ['Text ngắn', 'Kênh sắp có series mới']],
['Lập kế hoạch 90 ngày sau',
  ['Đọc lại lộ trình này, xác định điều nâng cấp'],
  ['Viết mục tiêu: số người theo dõi, số khách tư vấn, số Reel'], [],
  ['Text dài', 'Điều mình muốn làm trong 3 tháng tới']],
['Nâng cấp đồ nghề nếu cần',
  ['Xem lại điều làm khó khi quay'],
  ['Chỉ mua thêm thứ thật sự cần'], [],
  ['Text ngắn', 'Mình học cách quay đẹp hơn']],
['Nội dung hợp tác',
  ['Xem cách kênh khác làm hợp tác'],
  ['Liệt kê 3 người có thể hợp tác'], [],
  ['Text dài', 'Một người bạn làm nghề khác kể về chuyện nhà họ']],
['Dọn kênh',
  ['Soát lại ảnh bìa, giới thiệu, bài ghim'],
  ['Cập nhật ảnh bìa và bài ghim'], [],
  ['Ảnh + chữ to', 'Câu tổng quát nhất về kênh']],
['Bắt đầu vòng mới',
  ['Đọc lại 7 bước {{BC7|ở đây}}'],
  ['Bắt đầu tuần 1 của vòng 90 ngày kế, với điều chỉnh đã chọn'], ['Quay Reel mở đầu vòng mới'],
  ['Reels', 'Chị em nhẹ và đẹp: vòng 2 bắt đầu']]
];

/* Đồ nghề, ngân sách dưới 1 triệu. Giá là mức tham khảo thị trường, kiểm tra lại khi mua. */
const GEAR = [
  { n: 'Điện thoại đang dùng', p: 'Có sẵn', note: 'Quay dọc 1080p, bật lưới và khoá lấy nét.', must: true },
  { n: 'Chân đế điện thoại cao 1m6, có kẹp', p: '≈ 100–200k', note: 'Đỡ rung và để rảnh tay khi quay.', must: true },
  { n: 'Đèn vòng 26cm có chân', p: '≈ 150–250k', note: 'Dùng khi trời tối. Ban ngày dùng cửa sổ.', must: true },
  { n: 'Mic cài áo có dây (cổng điện thoại)', p: '≈ 100–200k', note: 'Tiếng rõ hơn tiếng mic trong máy.', must: true },
  { n: 'Tấm phông vải sáng màu', p: '≈ 50–100k', note: 'Làm sau lưng khi quay nói thẳng camera.', must: false },
  { n: 'Tấm bìa trắng hoặc xốp phản sáng', p: '≈ 30k', note: 'Hắt sáng lên mặt, da trông đều hơn.', must: false },
  { n: 'Khăn lau ống kính', p: '≈ 20k', note: 'Ống kính sạch thì hình mới nét.', must: false },
  { n: 'Ứng dụng miễn phí', p: '0đ', note: 'CapCut dựng video, Canva làm ảnh chữ, ChatGPT làm infographic, Meta Business Suite lên lịch.', must: true }
];

/* Kênh tham khảo */
const CHANNELS = [
  { n: 'Trần Công Thịnh', u: 'https://www.facebook.com/tcthinh.vt9x/', why: 'Kênh cá nhân 39K theo dõi nhưng 28 triệu lượt xem Reels. Reel quay 1 người ngồi yên trong xe, chữ dài trên hình, nói chuyện đàn ông, phụ nữ, hôn nhân. Reel lên 1,2M đến 3,6M, có Reel chỉ 17K đến 26K. Học: cùng một khung quay lặp lại, đề tài hôn nhân, và 1 câu chốt mạnh ở cuối. Lưu ý: giữ giọng nhẹ, không chỉ trích một giới.' },
  { n: 'Ngô Thùy Linh (chủ chuỗi thẩm mỹ, 421K theo dõi)', u: 'https://www.facebook.com/ngothuylinh23/', why: 'Chủ cơ sở làm đẹp nhưng Reel nhiều lượt xem nhất (đến 1 triệu) lại là nấu ăn, bữa cơm gia đình, đời sống. Reel giới thiệu cơ sở chỉ vài nghìn đến vài chục nghìn lượt xem. Bài học: kéo người xem bằng đời sống thật trước, nghề để sau.' },
  { n: 'Giang Ơi', u: LINKS.GIANG, why: 'Reel đời thường kéo hàng trăm nghìn lượt xem. Học cảnh, chữ ngắn, giữ nhân vật quen thuộc.' },
  { n: 'HannahOlala', u: LINKS.HANNAH, why: 'Reel phong cách và nói thẳng camera lên hàng triệu lượt xem. Học cách xây tin cậy bằng kinh nghiệm thật.' },
  { n: 'Phụ Nữ Bỏ Chồng u30_40_50_60', u: LINKS.FSEARCH_PAGE + encodeURIComponent('Phụ Nữ Bỏ Chồng u30_40_50_60'), why: 'Trang chủ đề hôn nhân phụ nữ (khoảng 23K theo dõi). Học chủ đề, không học giọng chỉ trích.' },
  { n: 'Lux Spa Bình Dương', u: LINKS.FSEARCH_PAGE + encodeURIComponent('Lux Spa Bình Dương'), why: 'Bài trị mụn mở bằng câu hỏi đau, có nút nhắn tin. Học cách mở bài, bỏ phần đua giá.' },
  { n: 'Sense Spa', u: LINKS.FSEARCH_PAGE + encodeURIComponent('Sense Spa'), why: 'Bài có nhiều bình luận nhờ lời mời cụ thể. Học cách mời rõ ràng.' },
  { n: 'Kênh của Hạnh (để so sánh)', u: LINKS.TKHANH, why: 'Xem lại mỗi tuần để so với tuần trước.' }
];

/* Học (link) */
const LEARN = [
  { n: 'Bộ công cụ 7 bước lập kênh Facebook', u: LINKS.BC7, d: 'Nền tảng của lộ trình. Đọc từng bước trước khi làm.' },
  { n: 'Checklist 3 tháng xây kênh Facebook', u: LINKS.CK3, d: '12 tuần, có câu mẫu và bảng mẫu.' },
  { n: 'Meta Business Suite', u: LINKS.MBS, d: 'Lên lịch bài, xem số liệu.' },
  { n: 'Meta Blueprint', u: LINKS.BLUEPRINT, d: 'Khoá học miễn phí của Meta về Facebook.' },
  { n: 'Hướng dẫn tạo nội dung của Facebook', u: LINKS.CREATORS, d: 'Mẹo Reels và video do Facebook viết.' },
  { n: 'CapCut', u: LINKS.CAPCUT, d: 'Dựng video, thêm chữ, nhạc miễn phí bản quyền.' },
  { n: 'Canva (mẫu ảnh chữ)', u: LINKS.CANVA, d: 'Mở mẫu có sẵn, đổi chữ và ảnh nền để làm ảnh chữ. Infographic thì làm bằng ChatGPT.' },
  { n: 'Viết content Facebook (Sapo)', u: LINKS.SAPO, d: 'Cách viết bài bán hàng và bài thường.' },
  { n: 'Từ dễ bị Facebook từ chối (Sapo)', u: LINKS.POLICY, d: 'Đọc trước khi viết bài về da, thẩm mỹ.' }
];


/* 12 dạng content của app Xây Nhân Hiệu (nguồn: nhan-hieu/js/dinh-dang-content.js), kèm nhận định hợp với Hạnh.
   hop: nen = nên làm, co_the = làm sau khi quen, tranh = bỏ qua. */
const APP_FORMATS = [
 {
  "id": "text-anh-ai",
  "name": "Text trên ảnh AI",
  "ban_chat": "Dùng hình ảnh AI để truyền tải ý tưởng/cảm xúc trừu tượng. Người xem dừng lại vì ý tưởng được hình ảnh hoá.",
  "nganh_phu_hop": [
   "Tâm thức, triết học, thiền, chữa lành",
   "Tài chính, dòng tiền, tư duy giàu",
   "Sức khoẻ (não bộ, hormone, tế bào)",
   "Khoa học, vũ trụ, công nghệ"
  ],
  "nganh_khong_hop": [
   "Spa",
   "Bất động sản",
   "Mỹ phẩm",
   "Thời trang (cần ảnh thật)"
  ],
  "khi_nao_dung": "Khi cần người xem \"hiểu một ý tưởng\" hơn là \"tin một con người\".",
  "cach_lam": [
   "Viết rõ ý tưởng/ẩn dụ muốn truyền tải trước khi tạo ảnh (vd: \"phước giống bể chứa, tiền là nước\")",
   "Dùng công cụ tạo ảnh AI (Midjourney, DALL-E, Canva AI...) mô tả đúng ẩn dụ đó",
   "Thêm tiêu đề ngắn, chữ nổi bật đè lên ảnh",
   "Giữ phong cách hình ảnh nhất quán qua nhiều bài để nhận diện thương hiệu"
  ],
  "ket_luan": "Mạnh nhất ở giai đoạn thu hút người mới và giáo dục thị trường.",
  "hop": "tranh",
  "vi_hanh": "App ghi spa không hợp (khách cần thấy người thật, tay nghề thật). Chỉ thỉnh thoảng dùng cho bài triết lý hôn nhân, không dùng cho bài về da."
 },
 {
  "id": "text-anh-that",
  "name": "Text trên ảnh thật",
  "ban_chat": "Dùng ảnh thật chính chủ + tiêu đề. Người xem ghi nhớ khuôn mặt và năng lượng, ảnh thật bán con người đứng sau ý tưởng.",
  "nganh_phu_hop": [
   "Coach, đào tạo",
   "Tài chính, sức khoẻ",
   "Phát triển bản thân"
  ],
  "nganh_khong_hop": [
   "F&B",
   "Nội thất",
   "Du lịch"
  ],
  "khi_nao_dung": "Khi người xem cần \"tin người chia sẻ\" hơn là chỉ \"hiểu nội dung\".",
  "cach_lam": [
   "Chọn ảnh thật có tính kể chuyện (đang làm việc, đang tương tác) — không cần ảnh tạo dáng đẹp",
   "Viết tiêu đề ngắn, đúng 1 ý chính, đặt ở vùng trống của ảnh",
   "Tô nổi bật 1-2 từ khoá quan trọng nhất bằng màu khác",
   "Ký tên/handle nhỏ ở góc để nhận diện"
  ],
  "ket_luan": "Format mạnh nhất để xây uy tín lâu dài và bán dịch vụ dựa trên con người.",
  "hop": "nen",
  "vi_hanh": "Trùng với dạng “Ảnh + chữ to” ở trên. Dùng ảnh thật của Hạnh đang làm việc, chữ dưới 8 chữ. Dạng chính để khách nhớ mặt Hạnh."
 },
 {
  "id": "text-video-ai",
  "name": "Text trên Video AI + Caption",
  "ban_chat": "Dùng video AI (Runway, Kling...) để hình ảnh hoá ý tưởng khó diễn tả bằng máy quay thật. Bán trí tưởng tượng, không bán con người.",
  "nganh_phu_hop": [
   "Tâm thức (luật nhân quả, phước)",
   "Tài chính (dòng tiền)",
   "Giáo dục",
   "Sức khoẻ (não, gan)"
  ],
  "nganh_khong_hop": [
   "Spa",
   "Bất động sản",
   "Review sản phẩm (cần ảnh thật)"
  ],
  "khi_nao_dung": "Khi cần \"hình dung ý tưởng\" hơn là \"làm quen người nói\".",
  "cach_lam": [
   "Viết kịch bản 1 ẩn dụ ngắn (vd: \"cây khô xanh lại = phước đang được nuôi dưỡng\")",
   "Tạo video AI minh hoạ đúng ẩn dụ đó",
   "Thêm caption/text ngắn giải thích thông điệp",
   "Không lạm dụng — xen kẽ với video người thật để giữ kết nối"
  ],
  "ket_luan": "Mạnh nhất để viral, thu hút người mới, biến cái vô hình thành cái nhìn thấy được.",
  "hop": "tranh",
  "vi_hanh": "App ghi spa không hợp. Bỏ qua, chuyển sang Reel cảnh đời thường quay thật."
 },
 {
  "id": "text-video-that",
  "name": "Text trên Video thật + Caption",
  "ban_chat": "Video quay thật (không cần nói) + text truyền tải thông điệp. Video tạo cảm xúc/tin tưởng, text tạo nhận thức.",
  "nganh_phu_hop": [
   "Coach, đào tạo",
   "Sức khoẻ, tài chính",
   "Phát triển bản thân",
   "Lifestyle"
  ],
  "nganh_khong_hop": [
   "Content quá nhiều bước/biểu đồ phức tạp"
  ],
  "khi_nao_dung": "Khi người xem cần \"hiểu bạn là ai\" hơn là chỉ kiến thức.",
  "cach_lam": [
   "Quay 1 hành động đời thường liên quan chủ đề (đi bộ, pha đồ uống, đọc sách, đào tạo)",
   "Chọn đúng đoạn có cảm xúc/năng lượng phù hợp thông điệp",
   "Viết text ngắn gọn, khớp đúng hình ảnh đang chiếu (không nói 1 đằng quay 1 nẻo)",
   "Thêm caption dài hơn bên dưới để đào sâu ý"
  ],
  "ket_luan": "Format toàn diện nhất để xây nhân hiệu — lựa chọn ưu tiên số 1 để phát triển kênh bền vững.",
  "hop": "nen",
  "vi_hanh": "Trùng với “Reel cảnh đời thường” và “Reel chữ dài trên 1 khung quay”. Đây là dạng app xếp ưu tiên số 1, hợp Hạnh vì không cần nói."
 },
 {
  "id": "video-ngoi-noi",
  "name": "Video Ngồi Nói",
  "ban_chat": "Xuất hiện trực tiếp, bán chính con người và năng lực. Người xem đánh giá tư duy, thần thái, chuyên môn.",
  "nganh_phu_hop": [
   "Coach, đào tạo",
   "Sức khoẻ, tài chính",
   "Phát triển bản thân",
   "Tuyển dụng"
  ],
  "nganh_khong_hop": [
   "Thời trang",
   "Makeup",
   "Nấu ăn",
   "Review sản phẩm (cần trải nghiệm trực quan)"
  ],
  "khi_nao_dung": "Khi cần \"tin vào con người\" hơn là chỉ \"hiểu nội dung\".",
  "cach_lam": [
   "Chọn 1 vấn đề/câu hỏi cụ thể làm chủ đề (không nói chung chung)",
   "Mở đầu bằng hook trong 3 giây đầu, không lan man giới thiệu",
   "Phân tích sâu, kể chuyện thật hoặc phản biện — tránh biến thành bài giảng",
   "Kết bằng 1 CTA rõ ràng, khớp mục tiêu bài"
  ],
  "ket_luan": "Format chuyển đổi mạnh nhất — không thể thiếu nếu muốn xây doanh nghiệp dựa trên nhân hiệu.",
  "hop": "nen",
  "vi_hanh": "Trùng với “Reel nói thẳng camera”. Làm khi Hạnh đã quen camera (từ tuần 5), mỗi Reel chỉ trả lời 1 câu khách hay hỏi."
 },
 {
  "id": "pov",
  "name": "POV (First Person View)",
  "ban_chat": "Quay theo góc nhìn người thực hiện. Người xem \"nhập vai\" thành bạn thay vì chỉ quan sát.",
  "nganh_phu_hop": [
   "F&B, Beauty",
   "Sức khoẻ",
   "Nghề thủ công",
   "Du lịch, Review (có hành động trực quan)"
  ],
  "nganh_khong_hop": [
   "Ngành thuần nói/tư duy (luật, tài chính, giảng bài chuyên sâu)"
  ],
  "khi_nao_dung": "Khi công việc của bạn có nhiều hành động đáng xem (không phải hỏi \"ngành mình hợp không\").",
  "cach_lam": [
   "Gắn camera/điện thoại theo góc tay cầm hoặc góc nhìn thẳng",
   "Chọn công việc có chuyển động liên tục (pha chế, nấu ăn, đóng gói, setup)",
   "Tận dụng âm thanh/màu sắc thật để kích thích giác quan",
   "Giữ nhịp cắt nhanh, không dừng quá lâu ở 1 cảnh"
  ],
  "ket_luan": "Mạnh nhất để đưa người xem vào trải nghiệm thực tế, tăng thời gian xem và tỷ lệ giữ chân.",
  "hop": "nen",
  "vi_hanh": "Hợp nhất với nghề spa (app xếp Beauty là hợp): quay góc tay làm da, pha sản phẩm, dọn giường. Trùng “Reel nghề spa”. Không lộ mặt khách."
 },
 {
  "id": "vlog",
  "name": "Vlog (kể chuyện bằng cuộc sống)",
  "ban_chat": "Hành trình đồng hành cùng người xem qua lăng kính cá nhân — không chỉ quay cảnh mà kể chuyện qua trải nghiệm thật.",
  "nganh_phu_hop": [
   "Chuyên gia/CEO, kinh doanh",
   "Sức khoẻ, F&B",
   "Giáo dục, Beauty"
  ],
  "nganh_khong_hop": [
   "Chỉ đọc kiến thức, phân tích quá sâu mà thiếu hành động thực tế"
  ],
  "khi_nao_dung": "Khi muốn người xem không chỉ mua sản phẩm mà mua \"con người\" và \"phong cách sống\" của bạn.",
  "cach_lam": [
   "Chọn 1 thông điệp xuyên suốt cho cả video — tránh quay mọi thứ không chủ đích",
   "Ghép nhiều lát cắt trong ngày/sự kiện thành 1 mạch chuyện (setup - khó khăn - kết quả)",
   "Có thể lồng ghép POV, video ngồi nói, timelapse bên trong",
   "Kết bằng 1 giá trị/bài học rút ra, không chỉ dừng ở \"hết 1 ngày\""
  ],
  "ket_luan": "Là \"format mẹ\" — nơi có thể lồng ghép nhiều format khác để kể 1 hành trình đầy cảm hứng.",
  "hop": "co_the",
  "vi_hanh": "Làm từ tháng 2 nếu Hạnh thích: một ngày của chủ spa, từ mở cửa tới đóng cửa, có một bài học cuối video. Nặng công dựng nên mỗi tháng 1 bản."
 },
 {
  "id": "take-note-ai",
  "name": "Take note viết bằng AI",
  "ban_chat": "Biến kiến thức dài thành ghi chú ngắn gọn, dễ tiêu hoá qua AI — dạng ảnh ghi chú, carousel, slide ngắn hoặc video chữ chạy.",
  "nganh_phu_hop": [
   "Giáo dục, tài chính",
   "Sức khoẻ, marketing (checklist, quy trình, framework)"
  ],
  "nganh_khong_hop": [
   "Ngành cần trải nghiệm thị giác (F&B, du lịch, thời trang)"
  ],
  "khi_nao_dung": "Khi muốn hệ thống hoá 1 kiến thức phức tạp thành thứ dùng ngay được.",
  "cach_lam": [
   "Chọn 1 kiến thức/quy trình cụ thể (vd: \"5 bước dùng AI viết content\")",
   "Dùng AI tóm tắt thành các bước/gạch đầu dòng ngắn gọn",
   "Trình bày dạng ảnh ghi chú hoặc carousel nhiều slide, 1 trang = 1 ý lớn",
   "Tránh viết chung chung như sách giáo khoa — phải dùng được ngay"
  ],
  "ket_luan": "Mạnh để hệ thống hoá tri thức, tăng tỷ lệ lưu bài, khiến người xem quay lại học tiếp.",
  "hop": "nen",
  "vi_hanh": "Trùng “Infographic”. Dùng cho bài “da nói thật”: 3 đến 5 ý, 1 trang = 1 ý lớn. Dạng dễ làm nhất, người xem hay lưu bài."
 },
 {
  "id": "ghi-chu-viet-tay-ai",
  "name": "Ghi chú viết tay AI",
  "ban_chat": "Dùng AI tạo hình ảnh giống sổ tay thật: chữ viết, mũi tên, sơ đồ nhỏ — tạo cảm giác thân mật, học thật, ghi chép thật.",
  "nganh_phu_hop": [
   "Giáo dục, tài chính",
   "Sức khoẻ, marketing, AI, phát triển bản thân"
  ],
  "nganh_khong_hop": [
   "F&B",
   "Thời trang",
   "Du lịch (cần hình ảnh thực tế cao)"
  ],
  "khi_nao_dung": "Khi muốn tạo cảm giác gần gũi, học thật hơn là ảnh AI trừu tượng thông thường.",
  "cach_lam": [
   "Chọn 1 nội dung dạng checklist/mindmap/công thức/quy trình",
   "Mô tả cho AI tạo ảnh phong cách sổ tay viết tay, có mũi tên/khung/gạch chân",
   "Giữ 1 trang = 1 ý lớn, chữ to, dễ đọc, có khoảng trắng",
   "Đăng kèm caption giải thích ngắn"
  ],
  "ket_luan": "Biến kiến thức thành tài liệu dễ lưu, dễ học — tăng cảm giác gần gũi với người xem.",
  "hop": "co_the",
  "vi_hanh": "Hợp cho bài “5 điều chồng không nói” hay mẹo da dạng checklist, tạo cảm giác gần gũi. Có thể tự viết tay rồi chụp, không bắt buộc dùng AI."
 },
 {
  "id": "case-study",
  "name": "Case Study (chứng minh)",
  "ban_chat": "Dùng kết quả thực tế để chứng minh phương pháp hiệu quả. Khác feedback ở chỗ có phân tích vì sao có kết quả — feedback là chứng thực, case study là chứng minh.",
  "nganh_phu_hop": [
   "Sức khoẻ, coaching",
   "Tài chính, kinh doanh",
   "Beauty, giáo dục"
  ],
  "nganh_khong_hop": [
   "Triết lý chung chung, tin tức, khoe thành tích đơn thuần"
  ],
  "khi_nao_dung": "Khi cần bằng chứng cụ thể để chuyển đổi người đang phân vân.",
  "cach_lam": [
   "Trả lời 4 câu hỏi: xuất phát điểm là gì, đã thay đổi điều gì, điều gì tạo ra kết quả, người xem học được gì",
   "Kể theo trình tự trước - sau, có số liệu hoặc thay đổi cụ thể",
   "Phân tích rõ NGUYÊN NHÂN tạo ra kết quả, không chỉ khoe kết quả",
   "Kết bằng bài học người xem có thể áp dụng ngay"
  ],
  "ket_luan": "Biến lời hứa thành bằng chứng — chìa khoá chuyển đổi mạnh nhất.",
  "hop": "co_the",
  "vi_hanh": "Làm từ tháng 3, mỗi tháng 1 bài. Phải xin phép khách, trả lời đủ 4 câu của app, và không cam kết kết quả (tránh “trị dứt điểm”)."
 },
 {
  "id": "livestream",
  "name": "Livestream / Mini Q&A",
  "ban_chat": "Tương tác 2 chiều, xử lý câu hỏi thời gian thực. Xây dựng niềm tin mạnh nhất qua tư duy và phản ứng thực tế.",
  "nganh_phu_hop": [
   "Coaching, sức khoẻ",
   "Tài chính, kinh doanh",
   "Giáo dục, beauty"
  ],
  "nganh_khong_hop": [
   "Giải trí ngắn, meme, video hài, nội dung thư giãn thuần tuý"
  ],
  "khi_nao_dung": "Khi cần xử lý niềm tin và chốt nhu cầu nhanh cho tệp đang phân vân.",
  "cach_lam": [
   "Chuẩn bị 3-5 câu hỏi thường gặp để mở đầu, tránh im lặng lúc mới vào live",
   "Giữ tỷ lệ 30% chia sẻ - 70% tương tác/trả lời câu hỏi",
   "Tránh biến livestream thành bài giảng 1 chiều",
   "Cắt lại đoạn hay thành Reel/Video/Carousel để tái sử dụng sau live"
  ],
  "ket_luan": "Mạnh nhất để xây niềm tin và chuyển đổi thông qua tương tác trực tiếp.",
  "hop": "co_the",
  "vi_hanh": "Để tháng 3 hoặc sau. Mỗi buổi 20 phút, 3 đến 5 câu khách hay hỏi, cắt lại thành Reel. Chưa làm ở tháng 1."
 },
 {
  "id": "meme-trend",
  "name": "Meme / Bắt Trend",
  "ban_chat": "Tận dụng xu hướng đang hot để lồng ghép thông điệp riêng. Mục tiêu là dùng trend để nói câu chuyện của mình, không chỉ để có view.",
  "nganh_phu_hop": [
   "Giải trí, creator, KOC",
   "Review, giáo dục",
   "Sức khoẻ, tài chính"
  ],
  "nganh_khong_hop": [
   "Chuyên gia/bác sĩ (không nên lấy làm chủ lực, ảnh hưởng hình ảnh chuyên môn)"
  ],
  "khi_nao_dung": "Khi muốn tăng nhận diện nhanh, nhưng cần kiểm soát để không lệch định vị.",
  "cach_lam": [
   "Chọn trend đang lên phù hợp giọng thương hiệu, bỏ qua trend không liên quan dù đang hot",
   "Lồng ghép góc nhìn/chuyên môn riêng vào trend đó thay vì bắt chước y nguyên",
   "Áp dụng theo 4 cấp độ: bắt trend 100% → trend + góc nhìn → trend + chuyên môn → tự tạo trend",
   "Giữ tần suất thấp, không để trend chiếm phần lớn lịch đăng bài"
  ],
  "ket_luan": "Trend chỉ là chiếc xe, thông điệp mới là đích đến — dùng để kéo người xem vào sâu hơn, không phải mục tiêu cuối.",
  "hop": "tranh",
  "vi_hanh": "Bộ 7 bước cấm nhạc trend, app cũng khuyên chuyên gia không lấy làm chủ lực. Bỏ qua."
 }
];

/* Việc làm cho MỖI bài, lấy từ Bước 3 của bộ 7 bước */
const POST_CHECK = [
  'Câu đầu đấm thẳng vào mắt: mở bằng nỗi đau, con số hoặc câu hỏi, đừng mở bằng lời chào (bạn chỉ có nửa giây).',
  'Dùng định dạng giữ người đọc: text dài có “Xem thêm”, nhiều ảnh vuốt ngang, bình luận chuỗi đánh số 1, 2, 3.',
  'Cài từ khoá ngách vào chữ trong bài và chữ trên ảnh (vd: hôn nhân, làm vợ, làm mẹ, chăm da).',
  'Trả lời mỗi người một câu KHÁC NHAU. Copy một câu cho tất cả là tự bóp reach.',
  'Không ghi số tiền trong bài hay trên ảnh.',
  'Bài nào cũng có ảnh hoặc video, không đăng chữ trơn. Chưa có ảnh hợp thì chụp mới hoặc dùng ảnh thật trong kho của mình (ảnh khách thật, ảnh tiệm).',
  'Đăng xong bình luận ngay 1 câu của chính mình dưới bài rồi ghim: chỉ cách nhắn tin hoặc mời xem thêm. Mỗi bài một bình luận, đừng dồn vào một câu. Bài hẹn giờ thì phải quay lại bình luận sau khi bài lên.'
];
const POST_OPEN = 'Mẫu câu mở dùng được ngay: “Mình từng [nỗi đau]. Sau [thời gian], mình chỉ đổi đúng 1 điều này:” rồi mới vào chi tiết.';

/* Lịch 1 tuần mẫu, lấy từ cuối bộ 7 bước */
const WEEK_RHYTHM = [
  ['Thứ 2', 'Soi số (Bước 6), chọn 10 bài mẫu thắng, lên lịch cả tuần bằng Meta Business Suite (nhớ lên lịch kèm bình luận).'],
  ['Thứ 3 đến thứ 6', 'Đăng 3 đến 5 bài mỗi ngày, xoay các dạng bài, cách nhau ít nhất 1 đến 2 giờ, trả lời mỗi bình luận 1 câu riêng.'],
  ['Thứ 7', '1 Reel đơn giản, chia sẻ bài vào group công khai cùng ngách (đọc luật group), mời người đã like bài theo dõi Page.'],
  ['Chủ nhật', 'Nghỉ. Nhìn lại top 5 bài thắng để làm phiên bản mới tuần sau.']
];

/* Quy tắc album và Reel, Bước 2 của bộ 7 bước */
const ALBUM_RULE = 'Album: toàn ảnh HOẶC toàn Reels, tuyệt đối không trộn trong 1 album. Cần tối thiểu 3 Reels trong 90 ngày để đủ điều kiện kiếm tiền, mỗi tuần 1 Reel là dư.';


/* ================= Bổ sung: chèn đủ 12 dạng content của app, link nhảy tới đúng mục, link mua đồ nghề ================= */

/* Link nhảy vào từng bước của bộ 7 bước */
for (var _b = 1; _b <= 7; _b++) LINKS['BC7_' + _b] = 'https://hesinhthaihieu.com/tailieu/bo-cong-cu-7-buoc/#buoc-' + _b;

/* Dạng bài thuộc 12 dạng của app: gắn id để lấy ảnh ví dụ và cách làm của app */
FORMATS.anhchu.appId = 'text-anh-that';
FORMATS.reelcanh.appId = 'text-video-that';
FORMATS.reelchu.appId = 'text-video-that';
FORMATS.reelcam.appId = 'video-ngoi-noi';
FORMATS.reelspa.appId = 'pov';
FORMATS.reelspa.name = 'Reel nghề spa (POV)';
FORMATS.infographic.appId = 'take-note-ai';

/* 7 dạng còn lại của app, chèn vào lịch 90 ngày */
FORMATS.anhai = { name: 'Text trên ảnh AI', appId: 'text-anh-ai', loai: 'bai', do_dai: '1 ảnh + tiêu đề dưới 10 chữ',
  khi: 'Bài triết lý về hôn nhân, phụ nữ cần một hình ẩn dụ. Không dùng cho bài về da (khách cần thấy người thật).',
  cau_truc: ['Viết ra ẩn dụ trước (vd: “hôn nhân như cái cây, tưới mỗi ngày mới xanh”)', 'Tạo ảnh bằng Canva AI hoặc công cụ ảnh AI, mô tả đúng ẩn dụ đó', 'Đè tiêu đề ngắn, chữ to lên vùng trống của ảnh', 'Giữ cùng một phong cách màu cho cả loạt bài'],
  loi: ['Ảnh đẹp nhưng không liên quan ý bài', 'Dùng cho bài về da hoặc ảnh khách'] };
FORMATS.ghichu = { name: 'Ghi chú viết tay', appId: 'ghi-chu-viet-tay-ai', loai: 'bai', do_dai: '1 trang = 1 ý lớn, 3 đến 5 gạch đầu dòng',
  khi: 'Checklist, các bước, mẹo da. Tạo cảm giác gần gũi như chị em chép cho nhau.',
  cau_truc: ['Chọn 1 nội dung dạng checklist hoặc các bước', 'Tự viết tay ra giấy trắng rồi chụp (hoặc nhờ AI tạo ảnh kiểu sổ tay)', 'Chữ to, có mũi tên, gạch chân, nhiều khoảng trắng', 'Caption ngắn giải thích bên dưới'],
  loi: ['Chữ nhỏ, chen chúc', 'Một trang nhồi nhiều ý'] };
FORMATS.casestudy = { name: 'Case study (chứng minh)', appId: 'case-study', loai: 'bai', do_dai: '200 đến 300 chữ + ảnh (đã xin phép)',
  khi: 'Khi cần bằng chứng cho người đang phân vân. Mỗi tháng làm 1 bài.',
  cau_truc: ['Trả lời 4 câu: xuất phát điểm, đã đổi điều gì, điều gì tạo ra kết quả, người đọc học được gì', 'Kể theo trình tự trước và sau, nói NGUYÊN NHÂN chứ không chỉ khoe kết quả', 'Xin phép khách, che tên và mặt nếu cần', 'Kết bằng bài học áp dụng ngay, không cam kết kết quả'],
  loi: ['Ghi “trị dứt điểm”, “cam kết hết”', 'Dùng ảnh khách khi chưa xin phép'] };
FORMATS.vlog = { name: 'Vlog một ngày của chủ spa', appId: 'vlog', loai: 'reel', do_dai: '40 đến 60 giây',
  khi: 'Cho người xem thấy con người và phong cách sống của Hạnh. Nặng công dựng nên mỗi tháng 1 bản.',
  cau_truc: ['Chọn 1 thông điệp xuyên suốt (vd: “làm nghề chăm người mệt thế nào”)', 'Ghép 5 đến 6 lát cắt trong ngày: mở cửa, đón khách, giờ nghỉ, dọn tiệm, về nhà', 'Mỗi lát cắt 5 đến 8 giây, chữ ngắn có giờ', 'Cuối video là 1 bài học rút ra'],
  loi: ['Quay mọi thứ không chủ đích', 'Không có bài học cuối, chỉ “hết một ngày”'] };
FORMATS.livestream = { name: 'Livestream / mini Q&A', appId: 'livestream', loai: 'live', do_dai: '20 phút',
  khi: 'Khi đã có nhóm chị em hỏi nhiều. Từ tháng 3 mỗi tuần 1 buổi nhỏ.',
  cau_truc: ['Chuẩn bị 3 đến 5 câu chị em hay hỏi để mở đầu, tránh im lặng', 'Chia 30% Hạnh chia sẻ, 70% trả lời câu hỏi', 'Đọc tên người hỏi, trả lời từng người', 'Sau live, cắt đoạn hay thành 1 Reel hoặc 1 bài'],
  loi: ['Biến live thành bài giảng một chiều', 'Bán hàng ngay trong live đầu'] };
FORMATS.videoai = { name: 'Text trên video AI', appId: 'text-video-ai', loai: 'reel', do_dai: '15 đến 20 giây',
  khi: 'Chỉ cho Reel triết lý hôn nhân, khi cần “hình dung ý tưởng”. Xen với video người thật.',
  cau_truc: ['Viết 1 ẩn dụ ngắn (vd: “cây khô xanh lại khi được tưới”)', 'Tạo video AI minh họa đúng ẩn dụ đó', 'Thêm 1 dòng chữ và caption giải thích', 'Nhạc miễn phí bản quyền, nhỏ'],
  loi: ['Lạm dụng, kênh mất người thật', 'Dùng cho bài về da'] };
FORMATS.meme = { name: 'Bắt trend có góc nhìn', appId: 'meme-trend', loai: 'reel', do_dai: '10 đến 15 giây',
  khi: 'Chỉ thử 1 lần ở tháng 2 để biết Reel nào hợp. Không dùng làm dạng chính.',
  cau_truc: ['Chọn trend hợp giọng hài của Hạnh, bỏ trend không liên quan', 'Lồng góc nhìn của chủ spa vào trend, không bắt chước y nguyên', 'DÙNG GIỌNG NÓI CỦA MÌNH, không dùng nhạc trend (bộ 7 bước cấm)', 'Chỉ làm 1 lần để thử'],
  loi: ['Dùng nhạc bản quyền hoặc nhạc trend', 'Trend lệch hẳn định vị'] };

/* Chèn vào lịch: [ngày] = [dạng, chủ đề, góc triển khai, tiêu đề ngày] */
var _OV = {
  37: ['anhai', 'Triết lý phụ nữ', 'Ảnh AI minh họa một ẩn dụ về phụ nữ, chữ nổi bật', 'Ảnh AI triết lý phụ nữ'],
  38: ['videoai', 'Hôn nhân: triết lý', 'Video AI minh họa “hôn nhân như cái cây”, một dòng chữ', 'Reel video AI triết lý'],
  47: ['vlog', 'Một ngày của chủ spa', 'Ghép 5 đến 6 lát cắt có giờ, kết bằng 1 bài học', 'Vlog “Một ngày của chủ spa”'],
  51: ['meme', 'Tiền bạc trong nhà', 'Một trend quen, nói lại bằng góc nhìn Hạnh, giọng của mình, không nhạc trend', 'Reel thử bắt trend 1 lần'],
  60: ['casestudy', 'Một khách chăm da đều', 'Trước và sau, nguyên nhân vì sao đổi, bài học (đã xin phép)', 'Case study khách'],
  67: ['ghichu', 'Da nói thật: 5 điều trước khi làm liệu trình', 'Viết tay 1 trang, chụp rõ', 'Ghi chú viết tay về da'],
  70: ['livestream', 'Chị em hỏi, chị đáp', 'Live 20 phút, 3 đến 5 câu chị em hay hỏi', 'Livestream mini Q&A đầu tiên'],
  75: ['casestudy', 'Khách quay lại sau vài tuần', 'Quá trình quan trọng hơn kết quả một đêm, xin phép khách', 'Case study khách quay lại'],
  80: ['livestream', 'Ba bài chị em thích nhất', 'Live 20 phút, kể lại 3 bài và trả lời câu hỏi', 'Livestream mini Q&A thứ hai'],
  83: ['vlog', 'Tổng kết 90 ngày', 'Vlog 3 tháng, ghép các lát cắt đáng nhớ, không bán hàng', 'Vlog tổng kết 90 ngày'],
  85: ['anhai', 'Series mới', 'Ảnh AI minh họa điều Hạnh muốn nói ở 90 ngày tới', 'Ảnh AI mở series mới'],
  86: ['videoai', 'Hôn nhân', 'Video AI minh họa một ý về hôn nhân, giọng nhẹ', 'Reel video AI hôn nhân'],
  73: ['ghichu', 'Checklist chăm da cuối tuần', 'Viết tay 5 gạch đầu dòng, chụp rõ', 'Ghi chú viết tay chăm da']
};
Object.keys(_OV).forEach(function (d) {
  var o = _OV[d], i = +d - 1;
  MAINS[i] = [o[0], o[1], o[2]];
  DAYS[i][0] = o[3];
  if (DAYS[i][3] && DAYS[i][3].length) DAYS[i][3] = [FORMATS[o[0]].name].concat(FORMATS[o[0]].cau_truc.slice(0, 2));
});
/* Ngày trước ngày đầu tiên dùng dạng mới: thêm mục “Học” có link tới dạng đó */
var _first = { anhai: 37, videoai: 38, vlog: 47, meme: 51, casestudy: 60, ghichu: 67, livestream: 70 };
Object.keys(_first).forEach(function (k) {
  var d = _first[k];
  DAYS[d - 2][1].push('Xem dạng {{FMT:' + k + '|' + FORMATS[k].name + '}} (có ảnh ví dụ của app Xây Nhân Hiệu) để mai làm');
});

/* Tự gắn link nhảy vào các mục “Học / Làm / Quay” của 90 ngày */
(function () {
  var names = Object.keys(FORMATS).map(function (k) { return [k, FORMATS[k].name]; });
  names.push(['textnen', 'Text nền màu']);
  function outside(s, fn) { return s.split(/(\{\{[^}]*\}\})/).map(function (p) { return /^\{\{/.test(p) ? p : fn(p); }).join(''); }
  DAYS.forEach(function (x) {
    [1, 2, 3].forEach(function (c) {
      x[c] = x[c].map(function (s) {
        s = outside(s, function (p) {
          return p
            .replace(/Bước ([1-7])/g, '{{BC7_$1|Bước $1}}')
            .replace(/7 dạng bài/g, '{{TAB:fmt|7 dạng bài}}')
            .replace(/đồ nghề/gi, function (m) { return '{{TAB:gear|' + m + '}}'; })
            .replace(/Định vị/g, '{{TAB:pos|Định vị}}')
            .replace(/kênh tham khảo/gi, function (m) { return '{{TAB:ch|' + m + '}}'; });
        });
        if (c === 3 && !/\{\{/.test(s)) {
          for (var i = 0; i < names.length; i++) {
            if (s.toLowerCase().indexOf(names[i][1].toLowerCase()) === 0) { s = '{{FMT:' + names[i][0] + '|' + s.slice(0, names[i][1].length) + '}}' + s.slice(names[i][1].length); break; }
          }
        }
        return s;
      });
    });
  });
})();

/* Đồ nghề: gắn link mua (affiliate Shopee của Quỳnh) cho 4 món đã dùng và giới thiệu trước đó */
GEAR.length = 0;
[
  { n: 'Điện thoại đang dùng', p: 'Có sẵn', note: 'Quay dọc 1080p, bật lưới và khoá lấy nét. Quay bằng chế độ làm đẹp của iPhone nếu có.', must: true },
  { n: 'Đèn livestream nhỏ (đèn trợ sáng, không thể thiếu)', p: 'Xem giá ở link', note: 'Rẻ, gọn, mang đi khắp nơi. Quay ban ngày thì ngồi gần cửa sổ.', must: true, u: 'https://s.shopee.vn/16vaOpp6U' },
  { n: 'Giá đỡ điện thoại siêu dài và chắc', p: 'Xem giá ở link', note: 'Đỡ rung và rảnh tay khi quay.', must: true, u: 'https://s.shopee.vn/6VKPJmJyS0' },
  { n: 'Mic cho điện thoại', p: 'Xem giá ở link', note: 'Tiếng rõ hơn mic trong máy. Cần khi làm Reel nói thẳng camera và livestream.', must: false, u: 'https://s.shopee.vn/1LcJAxdS2V' },
  { n: 'Kệ để laptop', p: 'Xem giá ở link', note: 'Dựng video và viết bài đỡ mỏi lưng, máy đỡ nóng. Không bắt buộc.', must: false, u: 'https://s.shopee.vn/6fdqzDSbNE' },
  { n: 'Tấm bìa trắng hoặc xốp phản sáng', p: '≈ 30k', note: 'Hắt sáng lên mặt, da trông đều hơn. Mua ở tiệm văn phòng phẩm.', must: false },
  { n: 'Khăn lau ống kính', p: '≈ 20k', note: 'Ống kính sạch thì hình mới nét.', must: false },
  { n: 'Ứng dụng miễn phí', p: '0đ', note: 'CapCut dựng video, Canva làm ảnh chữ, ChatGPT làm infographic, Meta Business Suite lên lịch.', must: true }
].forEach(function (g) { GEAR.push(g); });

/* Bộ link aff của Quỳnh: CHỈ hiện khi đăng nhập bằng email Quỳnh (xem renderAff trong index.html).
   Để ở data.js chứ không ở index.html vì data.js chỉ gửi cho người đã đăng nhập đủ quyền.
   Câu mời có cờ chuan:true = câu chị Quỳnh đã dán nguyên văn, KHÔNG sửa chữ (từng bị nhắc "SAI RỒI" khi tự viết lại).
   Câu còn lại em viết, tránh nói "chữa/khỏi bệnh" và không nói chị đã đọc/đã dùng khi chưa chắc. */
const AFF_TOPICS = [
  ['nghiep',   'Nghiệp, nhân quả, giải nghiệp'],
  ['tien',     'Tiền bạc, dòng tiền, nợ'],
  ['tinhyeu',  'Tình yêu, hôn nhân'],
  ['thanhcong','Thành công, tư duy, kỷ luật'],
  ['manifest', 'Luật hấp dẫn, manifest'],
  ['chualanh', 'Chữa lành, bình an, buông bỏ'],
  ['ngu',      'Overthinking, mất ngủ, căng thẳng'],
  ['tamlinh',  'Tâm linh, phong thủy, may mắn'],
  ['kenh',     'Làm video, xây kênh, làm việc online'],
  ['suckhoe',  'Sức khoẻ, vận động (trang Hiểu Mạnh)'],
  ['kinhdoanh','Kinh doanh, thu nhập thêm, cộng đồng']
];
const AFF = [
  /* ---- Sản phẩm của Q: luôn ưu tiên gắn trước ---- */
  { id:'sdt', nhom:'cua-q', ten:'Sổ Dòng Tiền Tâm Thức', loai:'Sản phẩm số của Q', topics:['tien','nghiep'], uu:1,
    links:['https://hesinhthaihieu.com/sodongtientamthuc/lp/'], chuan:true,
    moi:'Muốn ngắt cái vòng lặp Kiếm được bao nhiêu cũng bay sạch, tiền chưa kịp ấm túi đã phải đem đi trả thì phải mở lại van tài chính bị nghẽn.\n\nMình để link trải nghiệm App Sổ Dòng Tiền ở đây, chúc bạn quản lý tiền hiệu quả: https://hesinhthaihieu.com/sodongtientamthuc/lp/' },
  { id:'21n', nhom:'cua-q', ten:'21 Ngày Giải Nghiệp', loai:'Sản phẩm số của Q', topics:['nghiep','chualanh','tamlinh'], uu:1,
    links:['https://hesinhthaihieu.com/21ngaygiainghiep/lp/'], chuan:true,
    moi:'Bạn nào đang muốn bắt đầu hành trình 21 ngày Giải Nghiệp thì mình để link ở đây nha.\n\nChúc bạn bình an trên hành trình của mình 💛\n\n👉 Link nhận file: https://hesinhthaihieu.com/21ngaygiainghiep/lp/' },
  { id:'tuvi', nhom:'cua-q', ten:'Kết nối thầy tử vi (Zalo Hoài Anh)', loai:'Kết nối, không phải link Shopee', topics:['tamlinh'], uu:3,
    links:[], chuan:true, ghi:'Chỉ gắn vào bài nói về vận số, chu kỳ cuộc đời, đứng trước quyết định lớn.',
    moi:'Mình hiện có kết nối với một người thầy chuyên nghiên cứu tử vi và kinh dịch, thiên về phân tích vận số, chu kỳ cuộc đời và những điểm mấu chốt trong hành trình mỗi người. Phù hợp với những ai đang ở giai đoạn cần nhìn lại mình hoặc đứng trước một quyết định quan trọng. Ai cần có thể kết nối với thầy qua zalo: 0916154971 (Hoài Anh)' },

  { id:'zoom', nhom:'cua-q', ten:'Zoom xây kênh Facebook (trang hiện ghi tối 5/12)', loai:'Sản phẩm của Q, sự kiện', topics:['kenh'], uu:1,
    links:['https://hesinhthaihieu.com/xay-kenh/'], chuan:true, ghi:'Câu không ghi ngày nên dùng lại được, nhưng sau buổi 5/12 phải xem trang còn nhận đăng ký không rồi mới gắn.',
    moi:"Q mở buổi Zoom giải mã THUẬT TOÁN FACEBOOK: vì sao bị bóp view, cách kiếm tiền, và cách làm kênh nhanh gấp mấy lần bằng AI.\n\nTặng ngay lộ trình check list 3 tháng xây kênh và 7 ngày dùng App Xây nhân hiệu MIỄN PHÍ! \n\n👉 Giữ chỗ tại đây: https://hesinhthaihieu.com/xay-kenh/" },
  { id:'app', nhom:'cua-q', ten:'App Xây Nhân Hiệu', loai:'Sản phẩm của Q', topics:['kenh'], uu:1,
    chuan:true, links:['https://hesinhthaihieu.com/webxaynhanhieu/lp/'], ghi:'Câu do em viết theo nội dung trang bán (định vị, sửa kênh, viết bài, lịch đăng). Chị đã duyệt 03/12.',
    moi:"Ai đang đăng đều mà kênh vẫn không lên, thường là vì chưa rõ mình nói cho ai và nói gì mỗi ngày. App Xây Nhân Hiệu làm giúp bạn mấy việc đó: định vị kênh, soi chỗ kênh đang yếu, viết bài và lên lịch đăng, mỗi ngày chỉ khoảng 15 phút.\n\nMình để link ở đây cho bạn xem thử nha 👉 https://hesinhthaihieu.com/webxaynhanhieu/lp/" },
  { id:'hl11', nhom:'cua-q', ten:'Huấn Luyện 1:1 Xây Nhân Hiệu', loai:'Sản phẩm của Q', topics:['kenh'], uu:2,
    chuan:true, links:['https://hesinhthaihieu.com/xay-nhan-hieu-1-1/lp/'], ghi:'Câu em viết theo trang bán, chị đã duyệt 03/12 (lộ trình riêng, Q xem kênh trực tiếp, tặng khoá Edit Video AI + 1 tháng App). Không ghi giá. Gắn vào bài chuyện thật, bằng chứng học viên.',
    moi:"Học chung giáo trình mà vẫn không biết áp vào kênh của mình thế nào thì bạn không sai đâu, vì mỗi kênh một ngách, một câu chuyện. Mình nhận đồng hành 1:1: xem thẳng kênh của bạn, làm lộ trình riêng, theo sát tới khi kênh bật lên. Có tặng kèm khoá Edit Video bằng AI và 1 tháng dùng App Xây Nhân Hiệu.\n\nThông tin chi tiết mình để ở đây 👉 https://hesinhthaihieu.com/xay-nhan-hieu-1-1/lp/" },
  { id:'dongHanh', nhom:'cua-q', ten:'Mời kinh doanh (nhắn chữ “Đồng hành”)', loai:'Lời mời của Q, không có link', topics:['kinhdoanh','tien'], uu:2,
    links:[], chuan:true, ghi:'Chỉ gắn khi bài nói về thu nhập thêm, làm chủ, mô hình kinh doanh. Không hứa thu nhập.',
    moi:"Bạn nhắn tin riêng cho mình chữ “Đồng hành” nha.\n\nMình gửi bạn trọn bộ tài liệu để bạn xem kỹ hơn, vì trong comment sẽ khó nói hết:\n✅ Sổ Dòng Tiền để quản lý Tiêu sản - Tài sản và dòng thu chi\n✅ Trợ lý AI giúp bạn quy hoạch cuộc đời rõ hơn theo “3 Cấp độ Cuộc sống”\n✅ Video mô hình kinh doanh mình đang triển khai 6 năm qua để bạn tự xem có phù hợp không" },
  { id:'congdong', nhom:'cua-q', ten:'Cộng đồng sức khoẻ (nhóm Facebook)', loai:'Lời mời của Q', topics:['suckhoe','kinhdoanh'], uu:1,
    links:['https://www.facebook.com/share/g/1CqsjXJD1s/?mibextid=wwXIfr'], chuan:true,
    moi:"Nếu bạn cũng đang muốn Hiểu cơ thể mình hơn, \nhọc cách Chăm sóc sức khỏe đúng \nvà Giao lưu với những người cùng mindset tích cực, \nthì vào cộng đồng với mình nhé. \nỞ đây mình chia sẻ rất nhiều Kiến thức, Kinh nghiệm thực tế và Động lực để cùng nhau khỏe hơn mỗi ngày:\n\nhttps://www.facebook.com/share/g/1CqsjXJD1s/?mibextid=wwXIfr" },
  { id:'tailieu', nhom:'cua-q', ten:'Tài liệu miễn phí Hiểu Mạnh', loai:'Quà tặng của Q', topics:['suckhoe'], uu:2,
    chuan:true, links:['https://hesinhthaihieu.com/tailieu/'], ghi:'Câu em viết theo bài mục lục cũ của trang Hiểu Mạnh, chị đã duyệt 03/12. Hợp trang Hiểu Mạnh hơn trang cá nhân.',
    moi:"Tất cả tài liệu miễn phí của Hiểu Mạnh mình gom về một chỗ rồi nha: lịch ăn 16:8, cách ăn cho người nghi kháng insulin, sửa 6 sai lầm mỡ bụng, đĩa ăn 7 ngày, thử thách buổi tối.\n\nBạn vào đây lấy nhé 👉 https://hesinhthaihieu.com/tailieu/" },

  /* ---- Sách đang dùng ---- */
  { id:'qln', nhom:'sach', ten:'Quản Lý Nghiệp (Geshe Michael Roach)', loai:'Sách, đang dùng', topics:['nghiep','tien'], uu:1,
    links:['https://s.shopee.vn/6L0qdOKB3T','https://s.shopee.vn/7AaVkP6gg3','https://s.shopee.vn/2qRJDku1wt'], chuan:true,
    ghi:'Để đủ 3 link vì hay hết hàng.',
    moi:'🌱 QUẢN LÝ NGHIỆP\n\nNếu bạn thực sự muốn hiểu vì sao cuộc đời mình cứ lặp lại những mô-típ cũ,\nthì “Quản Lý Nghiệp” của Geshe Michael Roach là một trong những cuốn nên đọc.\n\nAi đang muốn hiểu sâu hơn về “gốc rễ vận mệnh”,\nmình để link ở dưới, nhiều ng đặt nên nhiều khi hết hàng, mình để 3 link cho mng tiện mua luôn nha:\n\nLink 1: https://s.shopee.vn/6L0qdOKB3T\n\nLink 2: https://s.shopee.vn/7AaVkP6gg3\n\nLink 3: https://s.shopee.vn/2qRJDku1wt' },
  { id:'qln2', nhom:'sach', ten:'Quản Lý Nghiệp (câu mời bản 2, link riêng)', loai:'Sách, đang dùng', topics:['nghiep','tamlinh'], uu:2,
    links:['https://s.shopee.vn/1qY9AGKf8I'], chuan:true, ghi:'Bản trong Google Keep, dùng xen kẽ với bản 3 link để không trùng chữ giữa các bài.',
    moi:"Nếu bạn thực sự muốn hiểu vì sao cuộc đời mình cứ lặp lại những mô-típ cũ,\nthì “Quản Lý Nghiệp” của Geshe Michael Roach là một trong những cuốn nên đọc.\n\nKhông phải kiểu tâm linh mơ hồ,\nmà là cách giải thích rất rõ:\nbạn gieo gì – bạn nhận lại đúng cái đó, trong tài chính, công việc và cả mối quan hệ.\n\nAi đang muốn hiểu sâu hơn về “gốc rễ vận mệnh”, thì nên đọc nhé:\nhttps://s.shopee.vn/1qY9AGKf8I" },
  { id:'lhd6', nhom:'sach', ten:'Bộ sách Luật Hấp Dẫn (The Secret, The Hero, The Power, The Magic, bìa đen, Bí Mật Tối Cao)', loai:'Sách, đang dùng', topics:['manifest','thanhcong'], uu:1,
    links:['https://s.shopee.vn/20pjFDWQf7','https://s.shopee.vn/20pjFKTbMY','https://s.shopee.vn/1gCsqntao8','https://s.shopee.vn/20pjFTHIu3'], chuan:true,
    ghi:'Câu trong Google Keep. Bài gốc "6 cuốn sách về Luật Hấp Dẫn" chị viết là đã đọc cả 6.',
    moi:"Luật Hấp Dẫn không khó, chỉ là đa số đang hiểu sai từ đầu.\nLink sách mình để ở đây cho ai muốn đọc để hiểu và áp dụng đúng\n\n👉 Link bộ 3 cuốn: The Secret + The Hero + The Power\nhttps://s.shopee.vn/20pjFDWQf7\n\n👉 Link The Magic: https://s.shopee.vn/20pjFKTbMY\n\n👉 Link Luật Hấp Dẫn – Quy Luật Về Sức Mạnh Tâm Trí (bìa đen): https://s.shopee.vn/1gCsqntao8\n\n👉 Link Luật Hấp Dẫn – Bí Mật Tối Cao: https://s.shopee.vn/20pjFTHIu3" },
  { id:'nqpp', nhom:'sach', ten:'Sách nhân quả, mất – được, Phật pháp', loai:'Sách, đang dùng', topics:['nghiep','chualanh'], uu:2,
    links:['https://s.shopee.vn/5q4EjDXVev'], chuan:true,
    moi:'Nếu ai đang muốn đọc thêm một quyển sách nền tảng để hiểu sâu hơn về nhân quả, mất – được và góc nhìn Phật pháp trong đời sống, thì Q để quyển này ở dưới đây. Mình thấy đây là một cuốn đáng đọc cho những ai đang muốn làm tâm mình lắng lại và nhìn mọi chuyện tỉnh hơn: https://s.shopee.vn/5q4EjDXVev' },
  { id:'nty', nhom:'sach', ten:'Nghiệp Tình Yêu', loai:'Sách, đang dùng', topics:['tinhyeu','nghiep'], uu:1,
    links:['https://s.shopee.vn/7AaWvKW6SB'], chuan:true,
    moi:'NGHIỆP TÌNH YÊU: Nếu bạn muốn hiểu vì sao mình cứ yêu sai người, vì sao một mối quan hệ kết thúc rồi mà lòng vẫn chưa buông được, và vì sao có những bài học tình cảm cứ lặp đi lặp lại trong đời mình… thì mình để link quyển Nghiệp Tình Yêu bên dưới: https://s.shopee.vn/7AaWvKW6SB' },
  { id:'7ql', nhom:'sach', ten:'7 Quy Luật Tinh Thần Của Thành Công', loai:'Sách, đang dùng', topics:['thanhcong','manifest'], uu:1,
    links:['https://s.shopee.vn/111OlKv8DD'], chuan:true,
    moi:'7 QUY LUẬT TINH THẦN CỦA THÀNH CÔNG — Có những quy luật chỉ cần hiểu đúng một lần, bạn sẽ bớt rất nhiều lần trả giá bằng trải nghiệm. Mình gắn cuốn “7 Quy Luật Tinh Thần Của Thành Công” ở đây cho những ai muốn tìm hiểu sâu hơn. Chúc bạn nhận được điều mình đang cần. ❤️ https://s.shopee.vn/111OlKv8DD' },

  /* ---- Sách MỚI em đề xuất (tìm 02/12, xếp theo lượt bán/tháng rồi % hoa hồng) ---- */
  { id:'kinhnq', nhom:'moi', ten:'Kinh Nhân Quả Ba Đời (Upali books)', loai:'Sách mới đề xuất', topics:['nghiep','tamlinh'], uu:1,
    links:['https://s.shopee.vn/2VtkKQu6Nw'], so:'18.000đ · 5k+ lượt bán/tháng · HH 9,5%',
    ghi:'Rẻ, dễ chốt nhất. Hợp mọi bài nghiệp, nhân quả, gieo gì gặt nấy.',
    moi:'Ai đang muốn hiểu vì sao đời này mình gặp chuyện này chuyện kia, thì quyển Kinh Nhân Quả Ba Đời mỏng thôi mà đọc rất thấm: gieo nhân nào gặt quả nấy, nói rõ từng việc.\n\nGiá chưa tới một ly cà phê, mình để link ở đây cho ai cần nha 👇\nhttps://s.shopee.vn/2VtkKQu6Nw' },
  { id:'thanso', nhom:'moi', ten:'Thần Số Học – Thấu Hiểu Nhân Tâm', loai:'Sách mới đề xuất', topics:['tamlinh','tien','thanhcong'], uu:1,
    links:['https://s.shopee.vn/AAJCPJAcwZ'], so:'92.650đ · 5k+ lượt bán/tháng · HH 7,5%',
    ghi:'Gắn vào bài thần số học, chu kỳ 9 năm, năm cá nhân, dự báo năm mới. Đã gắn bài "2027–2028: Chu kỳ 9 năm chạm đáy" (03/12).',
    moi:'Đọc xong chắc nhiều bạn tò mò: còn mình thì đang ở năm số mấy, mùa xuân hay mùa đông? 🌱\n\nNước có chu kỳ 9 năm, mỗi người mình cũng có chu kỳ 9 năm riêng tính từ ngày sinh. Biết mình đang ở mùa nào thì biết lúc nào nên gieo, lúc nào nên giữ, khỏi đi ngược mùa mà hao tài.\n\nAi muốn tự hiểu các con số của riêng mình và người nhà thì đọc cuốn Thần Số Học – Thấu Hiểu Nhân Tâm nha, cuốn này mỗi tháng hơn 5 nghìn người mua rồi 👇\nhttps://s.shopee.vn/AAJCPJAcwZ' },
  { id:'babylon', nhom:'moi', ten:'Người Giàu Có Nhất Thành Babylon', loai:'Sách mới đề xuất', topics:['tien','thanhcong'], uu:1,
    links:['https://s.shopee.vn/1BOMjxzVr6'], so:'70.490đ · 1k+ lượt bán/tháng · HH 17,5%',
    ghi:'Gắn vào bài tiền bạc, tiết kiệm, nợ. Đi cặp với Sổ Dòng Tiền (sách dạy nguyên tắc, Sổ giúp làm hằng ngày).',
    moi:'Nguyên tắc giữ tiền đầu tiên mình nghĩ ai cũng nên biết: trích ra một phần cho mình trước, rồi mới tiêu. Cuốn Người Giàu Có Nhất Thành Babylon nói đúng chuyện này, kể bằng chuyện nên đọc rất dễ vào.\n\nAi đang loay hoay vì tiền đến rồi đi thì đọc thử nha 👇\nhttps://s.shopee.vn/1BOMjxzVr6' },
  { id:'nghigiau', nhom:'moi', ten:'Nghĩ Giàu Và Làm Giàu (Napoleon Hill)', loai:'Sách mới đề xuất', topics:['thanhcong','tien','manifest'], uu:2,
    links:['https://s.shopee.vn/40iY7At3dH'], so:'89.000đ · 415 lượt bán/tháng · HH 17,5%',
    ghi:'Bài về mục tiêu, khát khao, kỷ luật, đổi tư duy.',
    moi:'Tiền đi theo cách mình nghĩ trước, rồi mới tới cách mình làm. Ai muốn đổi cái gốc suy nghĩ về tiền thì Nghĩ Giàu Và Làm Giàu là cuốn kinh điển nên có trên kệ.\n\nMình để link ở đây nha 👇\nhttps://s.shopee.vn/40iY7At3dH' },
  { id:'namcham', nhom:'moi', ten:'Người Nam Châm – Bí Mật Của Luật Hấp Dẫn', loai:'Sách mới đề xuất', topics:['manifest','tinhyeu'], uu:2,
    links:['https://s.shopee.vn/W8fwaFmd9'], so:'92.070đ · 436 lượt bán/tháng · HH 17,55%',
    ghi:'Bài manifest, thu hút, năng lượng, tự yêu bản thân.',
    moi:'Mình hút về những gì mình nghĩ và cảm nhận mỗi ngày, cả điều tốt lẫn điều mình sợ. Ai muốn hiểu cho đúng luật hấp dẫn, không mơ hồ, thì đọc cuốn Người Nam Châm nha.\n\nLink ở đây 👇\nhttps://s.shopee.vn/W8fwaFmd9' },
  { id:'lhdsk', nhom:'moi', ten:'Luật Hấp Dẫn – Thu Hút Sức Khoẻ Và Năng Lượng', loai:'Sách mới đề xuất (dự phòng)', topics:['manifest','suckhoe'], uu:3,
    links:['https://s.shopee.vn/2gDAWZB6sW'], so:'64.499đ · 1k+ lượt bán/tháng · HH 14,5%',
    ghi:'Dự phòng khi bài manifest đã có Người Nam Châm. Tên sách có chữ "tự chữa lành": câu mời không hứa khỏi bệnh.',
    moi:'Ai đang muốn giữ cho mình năng lượng tích cực mỗi ngày, nghĩ về cơ thể mình bằng sự biết ơn thay vì lo lắng, thì đọc thử cuốn Luật Hấp Dẫn về sức khoẻ và năng lượng này nha 👇\nhttps://s.shopee.vn/2gDAWZB6sW' },
  { id:'hptt', nhom:'moi', ten:'Hạnh Phúc Từ Tâm', loai:'Sách mới đề xuất', topics:['chualanh','ngu'], uu:1,
    links:['https://s.shopee.vn/2qWaizh3GS'], so:'116.820đ · 1k+ lượt bán/tháng · HH 16,5%',
    ghi:'Bài bình an, buông bỏ, sống chậm, an trong tâm.',
    moi:'Bình an không nằm ở chuyện bên ngoài yên ổn, mà ở chỗ trong lòng mình có chỗ dựa hay không. Ai đang muốn tìm lại sự nhẹ nhõm từ bên trong thì cuốn Hạnh Phúc Từ Tâm rất hợp để đọc chậm mỗi tối.\n\nMình để link ở đây 👇\nhttps://s.shopee.vn/2qWaizh3GS' },
  { id:'lennhat', nhom:'moi', ten:'Lén Nhặt Chuyện Đời (Mộc Trầm)', loai:'Sách mới đề xuất', topics:['chualanh','tinhyeu'], uu:2,
    links:['https://s.shopee.vn/6VPt5jCO6e'], so:'73.939đ · 938 lượt bán/tháng · HH 17,5%',
    ghi:'Tản văn nhẹ, hợp bài tâm sự, buồn, mất mát, tổn thương.',
    moi:'Có những ngày chỉ cần đọc vài trang nhẹ nhàng cũng thấy lòng dịu lại. Lén Nhặt Chuyện Đời là tản văn ngắn, mỗi bài một câu chuyện đời thường, đọc trước khi ngủ rất hợp.\n\nAi cần thì mình để link nha 👇\nhttps://s.shopee.vn/6VPt5jCO6e' },
  { id:'overthink', nhom:'moi', ten:'Stop Overthinking – Sống Tự Do, Không Âu Lo', loai:'Sách mới đề xuất', topics:['ngu','chualanh'], uu:1,
    links:['https://s.shopee.vn/5LDvhalLtp'], so:'80.750đ · 676 lượt bán/tháng · HH 14,5%',
    ghi:'Bài suy nghĩ nhiều, lo âu, đêm không ngủ được. Đi cặp với Trà Dưỡng Tâm.',
    moi:'Nếu bạn cũng hay nghĩ đi nghĩ lại một chuyện tới mức mệt cả người, thì cuốn Stop Overthinking chỉ cách dừng vòng suy nghĩ đó lại, rất thực tế, đọc là làm được ngay.\n\nMình để link ở đây cho ai cần nha 👇\nhttps://s.shopee.vn/5LDvhalLtp' },

  /* ---- Đồ dùng ---- */
  { id:'tra', nhom:'moi', ten:'Trà Dưỡng Tâm Ngủ Ngon An Nhiên', loai:'Đồ dùng, chị chọn 02/12', topics:['ngu','chualanh','suckhoe'], uu:1,
    links:['https://s.shopee.vn/1gKdKLOTRy'], so:'185.000đ · 30k+ lượt bán · HH 17,5%',
    ghi:'Không viết "chữa mất ngủ". Hợp bài đăng buổi tối.',
    moi:'🍵 TRÀ DƯỠNG TÂM NGỦ NGON\n\nAi hay trằn trọc, nằm mãi mà đầu vẫn chạy suy nghĩ không vào giấc được thì thử pha một ấm trà dưỡng tâm thảo mộc buổi tối nha. Uống ấm ấm cho tâm dịu lại, người thả lỏng hơn trước khi ngủ.\n\nLoại này hơn 30 nghìn người mua rồi, mình để link ở đây cho ai cần nè 👇\nhttps://s.shopee.vn/1gKdKLOTRy' },
  { id:'tram', nhom:'moi', ten:'Vòng tay trầm hương 108 hạt (Mộc Trầm Hương MTH)', loai:'Đồ dùng mới đề xuất', topics:['tamlinh','chualanh'], uu:2,
    links:['https://s.shopee.vn/9fMurcpEqJ'], so:'271.700đ · 30k+ lượt bán · HH 12%',
    ghi:'Chọn shop có thương hiệu thay vì loại 25k (dễ hàng giả). Không hứa "đeo vào là hết xui".',
    moi:'Nhiều bạn hỏi mình đeo gì cho tâm an. Một chuỗi trầm hương 108 hạt vừa thơm nhẹ, vừa nhắc mình mỗi lần chạm tay vào thì hít thở chậm lại một nhịp.\n\nMình để link shop trầm có thương hiệu ở đây nha 👇\nhttps://s.shopee.vn/9fMurcpEqJ' },
  { id:'thachanh', nhom:'do', ten:'Vòng thạch anh tím', loai:'Đồ dùng, đang dùng', topics:['tamlinh','tinhyeu'], uu:2,
    links:['https://s.shopee.vn/6L6E3Dd0xE'],
    moi:'Ai thích đá phong thuỷ thì vòng thạch anh tím màu rất dịu, đeo hằng ngày nhẹ tay. Mình để link ở đây nha 👇\nhttps://s.shopee.vn/6L6E3Dd0xE' },
  { id:'den', nhom:'do', ten:'Bộ đồ quay video (đèn, mic, giá đỡ)', loai:'Đồ dùng, đang dùng', topics:['kenh'], uu:1,
    links:['https://s.shopee.vn/16vaOpp6U','https://s.shopee.vn/1LcJAxdS2V','https://s.shopee.vn/6VKPJmJyS0'], chuan:true,
    moi:'Nhiều bạn hỏi là mình làm thế nào để quay video được nét và sáng thế\nThì mình quay chế độ iphone của beauty cam\nVà mình sài cài Đèn Livestream nhỏ xinh này thui nha. Rẻ mà tiện mang đi được khắp mọi nơi:\n\nĐÈN TRỢ SÁNG (ko thể thiếuuu nha): https://s.shopee.vn/16vaOpp6U\n\nNgoài ra tiện m gửi đây tất cả những công cụ mình sài để làm video nha, sài thật mới gửi:\n\n1. Mic : ko sài :)))) nhưng Q hướng dẫn cho học viên sài loại này thấy ổn áp nè:\nhttps://s.shopee.vn/1LcJAxdS2V\n\n2. Giá đỡ điện thoại siêu dài và chắc: https://s.shopee.vn/6VKPJmJyS0' },
  { id:'kelap', nhom:'do', ten:'Kệ để laptop', loai:'Đồ dùng, đang dùng', topics:['kenh'], uu:2,
    links:['https://s.shopee.vn/6fdqzDSbNE'], chuan:true,
    moi:'Ê tui kiếm đc cái kệ để laptop đỡ đau mỏi lưng hay lắm nha :)))) \nCái bàn khu t thiết kế để ngồi tâm sự á mà cái lưng cứ cúi gù xuống cho vừa cái lap, từ lúc có cái kệ kê lap lên cao để làm việc là thấy ưng ý, lại đỡ nóng máy, lap chạy mượt hẳn kkk\n\nhttps://s.shopee.vn/6fdqzDSbNE' },
  { id:'goi', nhom:'do', ten:'Gối VINBUY', loai:'Đồ dùng (trang Hiểu Mạnh)', topics:['suckhoe','ngu'], uu:3,
    links:['https://s.shopee.vn/gRrM8hvb9'],
    moi:'Ai hay mỏi cổ vai gáy khi ngủ thì đổi cái gối cho đúng dáng nằm cũng đỡ hơn nhiều. Mình để link gối ở đây nha 👇\nhttps://s.shopee.vn/gRrM8hvb9' },
  { id:'yoga', nhom:'do', ten:'Thảm yoga TPE 8mm', loai:'Đồ dùng (trang Hiểu Mạnh)', topics:['suckhoe'], uu:3,
    links:['https://s.shopee.vn/3LScTdpqQv'],
    moi:'Ai bắt đầu tập ở nhà thì một tấm thảm dày êm giúp mình tập đều hơn hẳn. Tấm 8mm này mình để link ở đây nha 👇\nhttps://s.shopee.vn/3LScTdpqQv' }
];
const AFF_RULES = [
  'Mỗi bài: gắn 1 sản phẩm của Q hợp chủ đề trước (bài phúc nghiệp: 21 Ngày; bài tiền: Sổ Dòng Tiền; bài xây kênh: Zoom, App Xây Nhân Hiệu hoặc 1:1), rồi thêm 1–2 link Shopee hợp chủ đề. Tối đa 3 bình luận link mỗi bài.',
  'Mỗi sản phẩm 1 bình luận riêng. Câu có nhãn "Câu chuẩn của Q" thì dán nguyên văn, không sửa chữ.',
  'Facebook đã chặn bình luận ngày 29/11 vì đăng liên tục: mỗi đợt tối đa 5–6 bài, nghỉ vài giờ giữa các đợt, đổi câu mở đầu giữa các bài.',
  'Bài không hợp sản phẩm nào thì để Sổ Dòng Tiền: bài nào cũng nói được chuyện tiền và năng lượng.',
  'Khoá dựng video AI: câu mời cũ ghi khai giảng 27/11 đã qua (trang bán cũng còn ghi 27/11), chị gửi câu mới thì em thêm vào.',
  'Chưa đưa vào: Bộ kit Hiểu để Xây Kênh (chưa có trang bán), Tái Tạo Sinh Khí thải độc (trang thai-doc chưa lên mạng), lớp 8 dòng tiền 05/06 (đã qua).'
];

/* Quỳnh chốt 27/12/2026: mỗi ngày 2 bài, 1 bài là video ngồi trong xe có chữ. Tuần đã duyệt ghi theo NGÀY THẬT,
   mỗi bài 5 bản, theo bài viral có link. Tuần sau thêm vào đây. */
const SO_BAI = 2;
const TUAN_CHOT = {
 "2026-12-28": [
  {
   "slot": "11h30",
   "fk": "reelcam",
   "name": "Reel nói trước camera",
   "src": "Nhung Vũ Alice",
   "view": "2,1 triệu lượt xem",
   "link": "https://www.facebook.com/reel/2343657689452320",
   "vers": [
    "9 dấu hiệu bạn đang âm thầm tích phước cho mình.\nMột, giúp ai cũng không chờ trả lại. Hai, biết lúc nào nên im. Ba, chịu sửa một tật xấu của chính mình. Bốn, không nóng thì nói, nóng thì chờ. Năm, bỏ qua được cho người từng vô ý làm mình buồn. Sáu, nghĩ xấu vừa tới là gạt đi. Bảy, việc của mình thì tự tay làm cho tới nơi. Tám, chịu phần thiệt một chút để cả nhà được vui. Chín, thấy bữa cơm đủ người cũng biết cảm ơn.\nChị em đếm thử xem mình được mấy điều?",
    "Muốn biết mình đang gom phước tới đâu, đếm 9 cái này nè. Một, giúp xong không kể công. Hai, giữ được mấy câu không nên nói. Ba, dám bỏ một tật hại thân. Bốn, không quyết gì lúc đang nóng. Năm, người ta lỡ làm mình đau cũng cho qua được. Sáu, không nuôi ý xấu trong đầu. Bảy, nhận việc là làm cho đàng hoàng. Tám, chịu thiệt chút cho êm cái chung. Chín, còn biết quý ly nước người nhà rót cho. Được từ năm cái là mừng rồi đó.",
    "Phước không nằm đâu xa, nằm trong cách mình sống mỗi ngày. Chị em coi mình có mấy dấu hiệu: cho mà không đợi đáp, biết hãm cái miệng, tự sửa tính mình, giận cũng không ra tay, tha cho người lỡ dại, gạt được ý nghĩ tiêu cực, làm ăn bằng sức thật, không ngại phần hơn thuộc về người khác, và thấy chuyện nhỏ cũng đáng cảm ơn. Đó, chín cái. Đang thiếu cái nào thì bù cái đó.",
    "Có 9 chuyện làm hoài mà không ai thấy, nhưng phước thì thấy hết. Giúp người rồi quên. Nghe chuyện xấu rồi không đồn. Bỏ tật thức khuya cằn nhằn. Nóng thì đi chỗ khác. Không để bụng người vô tình. Nghĩ tiêu cực thì tự kéo mình ra. Việc mình không đùn ai. Nhịn được một câu cho nhà yên. Ăn miếng ngon biết cảm ơn người nấu. Chị em trúng mấy cái?",
    "Đừng than mình kém phước khi chưa đếm thử. Có giúp ai mà không tính lời lỗ không? Có biết lúc nào nên ngậm miệng không? Có đang sửa một thói xấu không? Có dằn được cơn nóng không? Có tha được cho ai chưa? Có chịu nghĩ sáng lên không? Có làm việc tới nơi không? Có dám thiệt một chút không? Có biết ơn chuyện nhỏ không? Càng nhiều chữ “có”, phước càng dày."
   ]
  },
  {
   "slot": "20h00",
   "fk": "reelchu",
   "name": "Video ngồi trong xe, có chữ",
   "src": "Ngọc Sam",
   "view": "1,3 triệu lượt xem",
   "link": "https://www.facebook.com/reel/1526143239417006",
   "vers": [
    "Phụ nữ nhớ nhé:\nCàng điềm tĩnh, càng biết điểm dừng, càng không hơn thua thì càng được nể, được quý.\nCàng biết thương mình, càng sống đàng hoàng thì phước càng tự tìm tới.",
    "Phụ nữ mình nhớ nè:\nCàng ít than, càng ít giải thích, lo sống cho đẹp thì người ta càng trọng.\nCàng rộng lòng, càng giữ lời thì lộc càng dễ gõ cửa.",
    "Chị em nghe nè:\nCái gì làm mình mệt thì bớt lại, cái gì làm mình yên thì giữ lấy.\nBiết buông đúng lúc cũng là một cái phước.",
    "Đã là phụ nữ thì nhớ:\nKhông cần năn nỉ ai công nhận. Cứ sống tử tế, làm đàng hoàng.\nNgười hiểu sẽ quý, trời thương sẽ cho.",
    "Chị em mình nè:\nCàng tự đứng được trên chân mình thì lòng càng vững.\nThân khỏe, tâm sáng, phước tự nhiên đầy."
   ]
  }
 ],
 "2026-12-29": [
  {
   "slot": "11h30",
   "fk": "reelcam",
   "name": "Reel nói trước camera",
   "src": "Đặng Thái Cường",
   "view": "456 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/1078927654933469",
   "vers": [
    "Tối nay đi ngủ trễ 15 phút thôi nha, mình dọn nhà xíu. Không lau chùi gì hết á, chỉ cất mấy món đang bày ra thôi. Mấy cụ hay nói nhà gọn thì khó mấy cũng gỡ được. Nghe tưởng phong thủy, mà thiệt ra gần xịt à.\nMột, cái đầu nó nhẹ. Nhà bừa là ngó đâu cũng thấy việc.\nHai, sáng mở mắt ra thấy gọn gàng, tự nhiên muốn dậy.\nBa, người trong nhà đỡ quạu nhau. Đồ đâu nằm đó thì lấy gì mà cằn nhằn.\nMón nào lâu không xài thì cho đi, tiếc hoài chật nhà. Dọn nhà mà cũng là dọn cái bụng mình đó. Tối nay làm thử đi, 15 phút à.",
    "Nè, nhà bừa mà lòng đòi yên thì khó lắm. Tối nay canh đúng 15 phút, không lau, không chà, chỉ trả đồ về chỗ cũ. Ông bà mình nói nhà sạch thì vận sáng. Mà nói thiệt, được ba cái lợi liền: ngó quanh hết thấy việc dồn đống, sáng dậy không quạu, người trong nhà hết lý do hục hặc. Đồ cả năm không đụng thì cho người cần. Dọn một góc thôi cũng được, làm đi rồi biết.",
    "Muốn đổi vận đầu năm? Khỏi mua gì hết, dọn cái bàn ăn trước đã. Mỗi tối 15 phút cất đồ đang nằm lung tung. Thứ nhất đầu óc thoáng ra. Thứ hai mai thức dậy thấy nhà tử tế, tự nhiên muốn sống tử tế theo. Thứ ba bớt câu “đồ ai để đây”. Cái gì hư thì bỏ, cái gì dư thì tặng. Nhà nhẹ, bụng cũng nhẹ, chuyện gì cũng dễ tính.",
    "Mấy chị có để ý không, hôm nào nhà gọn là hôm đó ít cãi? Đâu phải ngẫu nhiên. Đồ đạc chất đống thì mắt mệt, mắt mệt thì miệng gắt. Nên tối nay mình làm một chuyện nhỏ xíu: 15 phút cất dọn, ưu tiên chỗ cả nhà hay ngồi. Sáng ra khỏi đi tìm đồ, khỏi bực, khỏi trễ. Món giữ hoài không xài thì buông. Dọn ngoài mà trong cũng sạch theo.",
    "Phong thủy rẻ nhất trên đời là cái chổi với 15 phút mỗi tối. Không cần đợi Tết mới tổng vệ sinh cho gãy lưng. Hôm nay một cái kệ, mai cái tủ giày, mốt ngăn bếp. Gọn thì dễ thở, dễ thở thì dễ thương nhau. Ai than nhà chật thì thử cho đi mấy món để dành “lỡ cần” mà ba năm chưa cần. Tối nay bắt đầu từ cái ngăn đầu tiên nha."
   ]
  },
  {
   "slot": "20h00",
   "fk": "reelchu",
   "name": "Video ngồi trong xe, có chữ",
   "src": "Ngọc Sam",
   "view": "330 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/1644480653545337",
   "vers": [
    "Chị em biết cách dễ nhất để rước phước vô nhà là gì không?\nSáng ra bớt một câu than. Ăn thì khen, được giúp thì cảm ơn, đang bực thì uống miếng nước rồi hãy nói.\nLàm chừng 2 tháng, nhà tự nhiên êm, mặt tự nhiên tươi.",
    "Biết vì sao có nhà lúc nào cũng ấm không?\nVì trong đó có người phụ nữ không đem bực bội ngoài đường về mâm cơm.\nGiữ được cái miệng là giữ được cái nhà.",
    "Muốn nhà mình dễ thở hơn, thử 3 việc nha:\nBớt lớn tiếng. Bớt kể xấu. Bớt so nhà mình với nhà người ta.\nBớt được ba thứ đó, phước tự có chỗ ngồi.",
    "Cách đẹp lên không tốn tiền là gì, biết hông?\nNgủ cho đủ, cười cho thiệt, giận thì nói ra rồi thôi.\nGương mặt không ôm bực nhìn dễ thương lắm.",
    "Biết làm sao để người ta quý mình lâu không?\nNói ít hơn, làm kỹ hơn, hứa thì giữ.\nKhông hạ mình, cũng không lấn ai."
   ]
  }
 ],
 "2026-12-30": [
  {
   "slot": "11h30",
   "fk": "reelcam",
   "name": "Reel nói trước camera",
   "src": "Nhung Vũ Alice",
   "view": "683 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/4382207671994523",
   "vers": [
    "Phụ nữ mà tự làm ra tiền nuôi được cái thân mình, tháng nào cũng khỏi phải ngửa tay xin ai, là giỏi lắm rồi đó.\nCòn phụ thêm được tiền chợ, tiền điện trong nhà nữa thì đúng là nhà đó có phước.\nMà bà nào đang một mình gánh hết mọi khoản, thì tui nói thiệt, bà giỏi quá trời giỏi.\nNhưng nhớ nè: kiếm ra tiền thì cũng nhớ chừa một phần cho mình. Người trong nhà thấy được thì thương, còn chưa thấy thì mình tự thương mình trước nha.",
    "Đàn bà mà tự nuôi được mình thì đừng ai xem nhẹ. Không phải chìa tay xin từng đồng là đã hơn khối người. Kiếm được thêm để lo cơm nước, hóa đơn cho nhà nữa thì nhà đó trúng lớn. Còn chị nào đang một mình cân hết, tui phục thiệt sự. Mà nghe tui dặn: đừng làm tới quên thân. Tháng nào cũng phải có một khoản mang tên mình, không xin phép ai.",
    "Nói thẳng nha: phụ nữ có đồng ra đồng vô thì cái lưng nó thẳng. Lo được thân mình là giỏi. Đỡ thêm được gia đình là quý. Gồng nguyên cái nhà là phi thường. Nhưng phi thường chớ đâu phải sắt đá, cũng biết mệt. Nên kiếm được mười thì giữ lại cho mình một, khám sức khỏe, mua cái áo, đi chơi một bữa. Mình không thương mình thì ai thương cho đủ.",
    "Ai nói đàn bà chỉ cần lấy chồng tốt là xong? Chồng tốt thì mừng, mà trong túi có tiền mình kiếm thì mừng gấp đôi. Mua gì khỏi rào trước đón sau, giúp ba mẹ khỏi ngại, nhà hụt đâu mình đỡ đó. Đó là phước của cả nhà chớ không riêng mình. Chị em đang cày thì cày cho khôn: có để dành, có nghỉ, có phần cho bản thân.",
    "Người vợ biết làm ra tiền là lộc trời cho cái nhà đó. Không xin xỏ, không ỷ lại, khi khó còn chìa vai ra đỡ. Nhà nào có người như vậy thì lo mà quý. Còn chị em, đừng chờ ai khen mới thấy mình đáng giá. Cuối tháng cầm đồng tiền của mình, tự vỗ vai một cái: giỏi lắm. Rồi cất riêng một ít, phòng khi trái gió trở trời."
   ]
  },
  {
   "slot": "20h00",
   "fk": "reelchu",
   "name": "Video ngồi trong xe, có chữ",
   "src": "Tuấn Nguyễn Lê",
   "view": "777 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/1354615902189750",
   "vers": [
    "Nhà nào đi lên được, bền được\nthường là nhờ phía sau có một người vợ biết điều và biết cố gắng.\nNgười giữ cái bếp, đáng được trân trọng lắm.",
    "Một người đàn ông vững vàng\nthường có sau lưng một người phụ nữ chịu thương, chịu khó, chịu đỡ.\nGặp được nhau là cái phước của cả hai.",
    "Nhà khá lâu dài không chỉ nhờ may mắn\nmà còn nhờ người phụ nữ biết giữ tiền, giữ lời, giữ hòa khí.\nPhước của gia đình nằm ở đó.",
    "Chồng vững, nhà yên\nmột phần nhờ người vợ biết khuyên điều phải, biết đỡ lúc khó.\nVợ chồng nâng nhau thì nhà lên.",
    "Phụ nữ không phải cái bóng phía sau\nmà là cái móng của ngôi nhà. Móng chắc thì nhà đứng lâu.\nChị em nhớ mình quan trọng nha."
   ]
  }
 ],
 "2026-12-31": [
  {
   "slot": "11h30",
   "fk": "reelcam",
   "name": "Reel nói trước camera",
   "src": "Nhung Vũ Alice",
   "view": "173 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/1683931212896887",
   "vers": [
    "Cuối năm rồi, nói chuyện này hơi nhói nè. Trên đời tội nhất là cho người ta mượn tiền. Mà tội hơn nữa là lần đầu chưa trả, mình mềm lòng cho mượn tiếp.\nRồi tới lúc muốn đòi tiền của chính mình, lại phải ngồi nghĩ ra lý do, mà lý do phải khổ hơn cái lý do người ta mượn mới được. Có khổ hông chứ!\nQua năm mới, thương ai thì giúp vừa sức mình thôi. Giúp được là phước, mà biết giữ cho mình cũng là khôn nha chị em.",
    "Ngày cuối năm, coi lại cuốn sổ nợ trong đầu đi chị em. Cho mượn một lần mà người ta lặn là xui. Lặn rồi quay lại mượn nữa mà mình vẫn gật là tại mình. Đến hồi cần tiền, mở miệng đòi mà run như đi xin. Kỳ cục hông? Sang năm nhớ: cho mượn số nào mình chịu mất được, còn lại cứ lắc đầu, không cần thấy có lỗi.",
    "Có ai giống tui hông, đòi tiền của mình mà phải soạn kịch bản? Nào là đang kẹt, nào là tới hạn đóng này đóng kia. Người mượn thì nói một câu là xong, người cho mượn thì mất ngủ cả tuần. Tiền là mồ hôi mình đổ ra, không có gì phải ngại. Đầu năm tập một câu thôi: “Khoản đó chị cần lại, hẹn em ngày nào?” Nói nhẹ mà chắc.",
    "Lòng tốt không sai, tốt không có cửa mới sai. Người ta than hai câu là mình mở ví, rồi tiền đi luôn, tình cũng đi theo. Muốn giữ cả hai thì trước khi đưa hỏi rõ bao giờ trả, ghi lại đàng hoàng. Ai thật lòng sẽ không giận. Ai giận vì mình hỏi kỹ thì may quá, biết sớm. Tiền mình giữ được cũng là phước để dành.",
    "Trước giao thừa, tự dặn mình ba điều về tiền nè. Một, không cho mượn vì sợ mất lòng. Hai, người chưa trả khoản cũ thì không có khoản mới. Ba, giúp được thì giúp bằng số mình cho luôn cũng không tiếc. Vậy là khỏi ngồi nghĩ cớ đi đòi, khỏi ôm cục tức qua năm. Thương người, mà thương cái ví mình nữa nha."
   ]
  },
  {
   "slot": "20h00",
   "fk": "reelchu",
   "name": "Video ngồi trong xe, có chữ",
   "src": "Tâm An Lành",
   "view": "128 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/1498407365231387",
   "vers": [
    "Thôi kệ đi chị em.\nCái gì của mình thì sẽ ở lại, không phải của mình thì giữ cũng khó.\nMình làm hết lòng là đủ.",
    "Năm cũ sắp qua rồi, kệ đi nha.\nAi nói gì, ai hơn thua gì cũng được. Mình ăn ngon, ngủ yên là lời.",
    "Buông nhẹ mà sống.\nĐừng mang cục giận qua năm mới.\nBỏ xuống được, lòng mới có chỗ đón điều lành.",
    "Cái gì không thuộc về mình thì đừng cố quá.\nCàng níu càng mệt. Thả ra, biết đâu điều tốt hơn đang tới.",
    "Chuyện đời để đời lo, mình giữ cái tâm.\nĐêm nằm không thẹn với ai là ngủ ngon rồi."
   ]
  }
 ],
 "2027-01-01": [
  {
   "slot": "11h30",
   "fk": "reelcam",
   "name": "Reel nói trước camera",
   "src": "Nhung Vũ Alice",
   "view": "2,8 triệu lượt xem",
   "link": "https://www.facebook.com/reel/2821301191543598",
   "vers": [
    "Đầu năm nói chị em nghe nè: ông trời công bằng lắm. Mình làm ai ấm lòng, sớm muộn cũng có người làm mình ấm lòng. Phước nó hông tới liền, cũng hổng báo trước, mà chưa quên ai bao giờ. Ngẫm thử coi đúng hông nha.",
    "Chị em tin nhân quả không? Tui tin. Hôm nay mình đỡ ai một tay, mai lúc té sẽ có bàn tay chìa ra, nhiều khi từ người mình không ngờ. Phước đi chậm lắm, không gõ chuông báo trước, nhưng nhớ đường rất giỏi. Đầu năm khỏi cầu cao xa, cứ làm một việc ấm bụng cho một người là đủ mở hàng.",
    "Có người tử tế hoài mà chưa thấy gì, rồi nản. Đừng nản nha. Gieo hột đâu phải tối gieo sáng ăn. Cái tốt mình làm nó nằm đó, tới mùa là trổ. Người làm mình đau cũng vậy, khỏi trả đũa, để trời lo. Phần mình cứ sống cho sạch cái tâm. Năm mới, công bằng sẽ tới, tới đúng lúc mình cần.",
    "Ông trời không quên ai đâu, chỉ là ổng làm việc theo lịch của ổng. Mình nhịn một câu, giúp một người, giữ một lời hứa, sổ phước cộng thêm một dòng. Chị em đừng đợi được đền đáp mới tử tế. Tử tế xong đi ngủ ngon là đã lãnh lời rồi. Phần còn lại để dành, có ngày xài tới.",
    "Đầu năm tui chỉ chúc một chữ: sáng. Sáng lòng để không hại ai, sáng mắt để không bị ai dắt đi. Mình sống đàng hoàng thì sớm muộn người đàng hoàng cũng tìm tới. Vay sao trả vậy, chạy đâu cho khỏi. Nên hôm nay làm gì, nhớ làm cái mà mai mốt nhận lại mình vui."
   ]
  },
  {
   "slot": "20h00",
   "fk": "reelchu",
   "name": "Video ngồi trong xe, có chữ",
   "src": "Tú Quỳnh",
   "view": "3,2 triệu lượt xem",
   "link": "https://www.facebook.com/reel/976944164980922",
   "vers": [
    "Nhà đang có phúc khí là nhà:\nCơm có người chờ. Giận không để qua đêm. Lỡ lời biết xin lỗi.\nCó ba điều này thì giữ nha.",
    "Đừng vội nghĩ nhà mình thiếu phước.\nNgười nhà còn khỏe, còn nói chuyện với nhau, còn muốn về.\nVậy là quý lắm rồi.",
    "Dấu hiệu nhà đang ấm lên:\nBớt cãi, bếp đỏ lửa, khen nhau nhiều hơn chê.\nLộc thích những chỗ ấm như vậy.",
    "Nhà có phước không nằm ở cửa to\nmà ở chỗ bước vô thấy nhẹ lòng.\nVề nhà mà được thở phào là phước dày.",
    "Muốn biết nhà mình còn phúc khí không?\nCoi lúc khó khăn, người trong nhà còn đứng cùng nhau không."
   ]
  }
 ],
 "2027-01-02": [
  {
   "slot": "11h30",
   "fk": "reelcam",
   "name": "Reel nói trước camera",
   "src": "Nhung Vũ Alice",
   "view": "456 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/1605025340990978",
   "vers": [
    "Sao người càng hiền càng hay bị lấn tới ta? Chỉ cần một người lớn tiếng với mình là mấy người kia hùa theo, có người mình từng giúp luôn á. Trong bụng họ biết kỳ mà vẫn hùa.\nCho nên hiền thì cứ hiền, mà phải có cái vạch rõ ràng, để người ta biết quý lòng tốt của mình. Làm người tử tế đâu có sai, có điều mình tử tế mà đừng dễ bị ăn hiếp nha.",
    "Hiền quá có khi thành cái bia. Một người nổi nóng, cả đám ùa theo, trong đó có đứa mình từng cưu mang. Đau không? Đau chớ. Nhưng đừng vì vậy mà hóa dữ. Cứ giữ lòng lành, có điều đặt cái ranh cho rõ: tới đây thôi, qua nữa là tui không nhịn. Người biết điều sẽ quý, người không biết điều tự dạt ra.",
    "Chị em nào hay gật đầu cho êm chuyện, nghe nè. Gật hoài người ta tưởng mình không biết đau. Tốt bụng thì tốt, mà phải biết nói “không”. Nói một lần run, lần hai đỡ, lần ba người ta tự khắc dè. Đâu cần lớn tiếng, chỉ cần nói thẳng và giữ đúng lời. Hiền mà có gai mới giữ được cái hiền lâu dài.",
    "Lạ ghê, người càng nhường càng bị đẩy. Vì người ta thấy đẩy mình không tốn gì hết. Vậy thì làm cho nó tốn: lấn một lần, mình nói rõ; lấn lần hai, mình đứng ra xa. Không chửi, không thù, chỉ là không để họ xài lòng tốt của mình nữa. Phước là của mình, đừng để ai giẫm lên rồi còn cười.",
    "Làm người tốt đừng làm người dễ dãi. Tốt là giúp đúng người, đúng lúc, đúng sức. Dễ dãi là ai réo cũng chạy, ai trách cũng nhận, để rồi tủi một mình. Năm mới dựng cái hàng rào nhỏ quanh bụng mình đi: ai vô bằng sự tôn trọng thì mời, còn lại đứng ngoài. Vậy mới hiền được tới già."
   ]
  },
  {
   "slot": "20h00",
   "fk": "reelchu",
   "name": "Video ngồi trong xe, có chữ",
   "src": "Tâm An Lành",
   "view": "133 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/1129950600044938",
   "vers": [
    "Trước khi ngủ, khấn 3 điều:\nXin người nhà bình an. Xin cho con đủ sáng suốt. Xin cho con bớt giận.\nRồi nhắm mắt cho nhẹ.",
    "Tối nay bớt lướt một chút, nhắm mắt cảm ơn:\nHôm nay còn khỏe, còn bữa ăn, còn người để thương.",
    "Đừng mang lòng nặng đi ngủ.\nTha cho người, tha cho mình, rồi nghỉ ngơi.",
    "Lời nguyện của người phụ nữ hiểu chuyện:\nKhông xin hơn ai. Chỉ xin đủ khỏe, đủ dùng, đủ bình tĩnh.",
    "Đêm nay nói với mình một câu:\n“Hôm nay mình làm tốt rồi, mai làm tiếp.”\nNgủ ngon cũng là phước."
   ]
  }
 ],
 "2027-01-03": [
  {
   "slot": "11h30",
   "fk": "reelcam",
   "name": "Reel nói trước camera",
   "src": "Nhung Vũ Alice",
   "view": "468 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/873112395825937",
   "vers": [
    "Sướng nhất đời là gì, nói thiệt nha: là ráng lo cho mình đủ đầy sớm sớm, rồi lui về sống chậm. Có cái góc nhỏ của riêng mình, sáng tưới cây, trưa nấu nồi canh nóng, chiều ngồi hong nắng, mở bài nhạc mình mê. Hổng phải chạy đua với ai hết. Vậy là đủ sướng rồi.",
    "Đích tới của tui nói ra đơn giản lắm: cày cho đủ khi còn sức, rồi rút về sống thong thả. Có mảnh sân nhỏ, mấy chậu rau, buổi chiều pha bình trà ngồi nghe nhạc, điện thoại réo cũng chưa vội. Không cần ai trầm trồ, không cần hơn hàng xóm. Muốn được vậy thì hôm nay bớt một món mua cho oai, thêm một đồng để dành.",
    "Hỏi thiệt nha, chị em chạy miết để làm gì? Tui thì để mai mốt được chậm. Sáng khỏi nghe chuông báo thức, tự tay nấu tô canh, chăm mấy bông hoa, ai rủ thích thì đi, không thích thì thôi. Cái đó mới là sang. Nên bây giờ cứ ráng, mà ráng có đích: tiền để dành, sức giữ kỹ, lòng đừng ôm chuyện thiên hạ.",
    "Giàu nhất không phải người nhiều đồ, mà là người làm chủ được buổi sáng của mình. Thức dậy không nợ nần, không sợ ai gọi, thong dong tưới cây, ăn miếng cơm thấy ngon. Tui mê cảnh đó lắm. Đầu năm ghi ra giấy: mình cần bao nhiêu là đủ sống vui. Biết con số rồi thì bớt chạy theo người khác.",
    "Đừng đợi già mới tính chuyện nghỉ. Tính từ bữa nay đi. Kiếm được thì giữ một phần, học thêm một nghề, chăm cái lưng cái gối. Vài năm nữa chị em có quyền chọn: làm vì vui chớ không vì bí. Một góc yên, một bản nhạc quen, người thương ngồi kế bên. Đời vậy là lời rồi, cần gì thêm."
   ]
  },
  {
   "slot": "20h00",
   "fk": "reelchu",
   "name": "Video ngồi trong xe, có chữ",
   "src": "Ngọc Sam",
   "view": "819 nghìn lượt xem",
   "link": "https://www.facebook.com/reel/1491225856427453",
   "vers": [
    "Phụ nữ nhớ nhé:\nĐược trân trọng là khi người ta nhắc tới mình bằng giọng thương: “vợ anh”, “chị nhà tôi”.\nMình xứng đáng được gọi cho đàng hoàng.",
    "Chị em ghi nhớ:\nỞ đâu được nói với mình bằng lời tử tế thì quý. Chỗ nào chưa được vậy thì nhẹ nhàng nói ra.\nMình đáng được nghe lời đẹp.",
    "Nhớ nè phụ nữ:\nMuốn được gọi bằng lời thương thì mình cũng nói lời thương.\nLời đẹp đi hai chiều mới bền.",
    "Đừng coi nhẹ cách xưng hô.\nNhà nào còn gọi nhau “mình ơi” là nhà đó còn thương.",
    "Phụ nữ có phước\nlà đi đâu cũng có người vui khi nhắc tới.\nMà trước hết, mình cũng phải thương và tự hào về mình."
   ]
  }
 ]
};
