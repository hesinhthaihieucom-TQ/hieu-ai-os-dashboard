(function(){

  // Video hướng dẫn cho 12 dạng bài — DÙNG CHUNG danh sách đã chọn sẵn của bộ kit Xây Kênh Tự Động
  // (lo-trinh-90-ngay/kit-view.js, DANG_HD) để học viên 2 nơi thấy cùng 1 bộ video (Quỳnh 2026-12-21).
  // Cùng id dạng bài. Nếu sửa danh sách bên kit thì chép lại sang đây. Không có video chọn sẵn thì
  // vẫn có 3 nút tìm sẵn trên Facebook / TikTok / YouTube.
  var CC={anh:{t:'Tạo Ảnh Thương Hiệu',u:'#tao-anh'},canva:{t:'Canva',u:'https://www.canva.com/'},capcut:{t:'CapCut',u:'https://www.capcut.com/'},gemini:{t:'Gemini (tạo ảnh, video AI)',u:'https://gemini.google.com/'},gpt:{t:'ChatGPT',u:'https://chatgpt.com/'},trend:{t:'Xem trend đang lên (TikTok)',u:'https://ads.tiktok.com/business/creativecenter/inspiration/popular/hashtag/pc/vi'}};
  var DANG_HD={
    'text-anh-ai':{cc:[CC.gemini,CC.anh,CC.canva],v:[['UobMloNFe00','Gemini tạo ảnh AI, chữ tiếng Việt ít sai','6 phút'],['-OHDkOirM94','Tạo ảnh bằng AI ngay trong Canva','4 phút']]},
    'text-anh-that':{cc:[CC.canva,CC.anh],v:[['Sug7cq4sCao','Canva trên điện thoại: thêm chữ lên ảnh','10 phút'],['i5qNvze5p6c','Dùng Canva trên điện thoại từ đầu','19 phút']]},
    'text-video-ai':{cc:[CC.gemini,CC.capcut],tim:'cách tạo video AI miễn phí rồi chèn chữ bằng capcut',v:[['eZkiZW3aEkM','Tạo video AI trên Gemini bằng 1 câu lệnh','3 phút'],['vT2UHpmlS4Y','Tạo video AI miễn phí trên điện thoại','4 phút'],['JQQ2GgwV2WI','Chèn chữ vào video bằng CapCut','7 phút']]},
    'text-video-that':{cc:[CC.capcut],v:[['JQQ2GgwV2WI','Chèn chữ vào video bằng CapCut','7 phút'],['GvkEX61VTe4','Dựng video bằng CapCut trên điện thoại cho người mới','9 phút']]},
    'video-ngoi-noi':{cc:[CC.capcut],v:[['OXBLMcXoJ84','3 mẹo quay điện thoại đẹp hơn','5 phút'],['XjdbyRLYOik','5 mẹo quay video sắc nét bằng điện thoại','4 phút'],['57Sai3h2uaw','Lồng tiếng, chỉnh tiếng bằng CapCut','10 phút']]},
    'pov':{cc:[CC.capcut],tim:'cách quay video POV góc nhìn thứ nhất bằng điện thoại',v:[['hddp7zu2KOY','Quay góc nhìn thứ nhất (POV) mượt bằng điện thoại','2 phút'],['6Vo2IG4j3UA','Quay video tay đang làm (nấu ăn) bằng điện thoại','5 phút']]},
    'vlog':{cc:[CC.capcut],v:[['Z-zHtvgjTX8','Tự quay vlog một mình như thế nào','9 phút'],['1B_J5MJ0Po0','9 mẹo làm phim điện thoại cho người mới','9 phút']]},
    'take-note-ai':{cc:[CC.gpt,CC.canva,CC.anh],tim:'cách làm bài carousel nhiều ảnh bằng canva và chatgpt',v:[['2sJSpVMovQI','Cách làm bài nhiều ảnh (carousel) trên Facebook','4 phút'],['ZSceozT5Vck','Dùng Gemini + Canva làm slide tóm tắt kiến thức','13 phút']]},
    'ghi-chu-viet-tay-ai':{cc:[CC.gemini,CC.gpt],tim:'cách tạo ảnh chữ viết tay sổ tay bằng AI',v:[['zAsNMzJQCXw','Tạo ảnh viết tay, ảnh minh hoạ bằng ChatGPT, Gemini','13 phút'],['UobMloNFe00','Gemini tạo ảnh, chữ tiếng Việt ít sai','6 phút']]},
    'case-study':{cc:[CC.capcut,CC.canva],tim:'cách làm video trước và sau bằng capcut trên điện thoại',v:[['bCE5ipwCfwE','Chuyển cảnh trước/sau bằng CapCut trên điện thoại','4 phút'],['Aoc1jhV8K_o','Hiệu ứng Trước và Sau trong CapCut','2 phút']]},
    'livestream':{cc:[],tim:'hướng dẫn livestream facebook trên điện thoại cho người mới',v:[['hKTDecfv77Y','Phát trực tiếp Facebook bằng điện thoại','5 phút'],['L2Hs1JzOYww','Livestream Facebook trên điện thoại cho người mới','3 phút']]},
    'meme-trend':{cc:[CC.trend,CC.capcut],tim:'cách bắt trend làm video reels tiktok bằng capcut',v:[['GtNF3X_gHjA','Chèn đoạn video hài minh hoạ vào video','2 phút'],['Z50pgJ0M6ek','Làm video hài hước bắt trend bằng CapCut (máy tính)','7 phút']]}
  };
  var KENH_QUAY={t:'100 Ngày Học Quay Vlog',u:'https://www.facebook.com/profile.php?id=61590365654797&sk=reels_tab',ghi:'mỗi Reel dạy 1 góc quay: trên là thành quả, dưới là cách kê máy'};

  var KENH_HD={'vlog':{t:'100 Ngày Học Quay Vlog',u:'https://www.facebook.com/profile.php?id=61590365654797&sk=reels_tab',ghi:'mỗi Reel dạy 1 góc quay: trên là thành quả, dưới là cách kê máy'}};
  function huongDanHtml(f){
    const d = DANG_HD[f.id] || {};
    const q = d.tim || ('cách làm '+f.name+' bằng điện thoại');
    const enc = encodeURIComponent(q);
    const vids = (d.v||[]).map(x=>`<a class="vid-row" href="https://www.youtube.com/watch?v=${esc(x[0])}" target="_blank" rel="noopener noreferrer"><span class="vid-play">▶</span><span class="vid-t"><b>${esc(x[1])}</b><small>YouTube · ${esc(x[2])}</small></span></a>`).join('');
    const kenh = KENH_HD[f.id] ? `<a class="vid-row" href="${esc(KENH_HD[f.id].u)}" target="_blank" rel="noopener noreferrer"><span class="vid-play" style="background:#1877F2">f</span><span class="vid-t"><b>${esc(KENH_HD[f.id].t)}</b><small>Facebook · ${esc(KENH_HD[f.id].ghi)}</small></span></a>` : '';
    const tools = (d.cc||[]).map(t=>`<a class="vid-tool" href="${esc(t.u)}" ${t.u.startsWith('#')?'':'target="_blank" rel="noopener noreferrer"'}>🛠 ${esc(t.t)}</a>`).join('');
    return `<div class="fmt-vid"><div class="fmt-vid-h">🎥 Chưa biết làm? Xem video hướng dẫn</div>${vids}${kenh}
      <div class="vid-find"><span>Tìm thêm cách làm:</span>
        <a class="vf yt" href="https://www.youtube.com/results?search_query=${enc}" target="_blank" rel="noopener noreferrer">▶ YouTube</a>
        <a class="vf fb" href="https://www.facebook.com/search/videos/?q=${enc}" target="_blank" rel="noopener noreferrer">f Facebook</a>
        <a class="vf tt" href="https://www.tiktok.com/search?q=${enc}" target="_blank" rel="noopener noreferrer">♪ TikTok</a></div>
      ${tools?`<div class="vid-tools">${tools}</div>`:''}</div>`;
  }
const FORMATS = [
  { id:'text-anh-ai', name:'Text trên ảnh AI',
    ban_chat: 'Dùng hình ảnh AI để truyền tải ý tưởng/cảm xúc trừu tượng. Người xem dừng lại vì ý tưởng được hình ảnh hoá.',
    nganh_phu_hop: ['Tâm thức, triết học, thiền, chữa lành', 'Tài chính, dòng tiền, tư duy giàu', 'Sức khoẻ (não bộ, hormone, tế bào)', 'Khoa học, vũ trụ, công nghệ'],
    nganh_khong_hop: ['Spa','Bất động sản','Mỹ phẩm','Thời trang (cần ảnh thật)'],
    khi_nao_dung: 'Khi cần người xem "hiểu một ý tưởng" hơn là "tin một con người".',
    cach_lam: ['Viết rõ ý tưởng/ẩn dụ muốn truyền tải trước khi tạo ảnh (vd: "phước giống bể chứa, tiền là nước")', 'Dùng công cụ tạo ảnh AI (Midjourney, DALL-E, Canva AI...) mô tả đúng ẩn dụ đó', 'Thêm tiêu đề ngắn, chữ nổi bật đè lên ảnh', 'Giữ phong cách hình ảnh nhất quán qua nhiều bài để nhận diện thương hiệu'],
    ket_luan: 'Mạnh nhất ở giai đoạn thu hút người mới và giáo dục thị trường.' },

  { id:'text-anh-that', name:'Text trên ảnh thật',
    ban_chat: 'Dùng ảnh thật chính chủ + tiêu đề. Người xem ghi nhớ khuôn mặt và năng lượng, ảnh thật bán con người đứng sau ý tưởng.',
    nganh_phu_hop: ['Coach, đào tạo', 'Tài chính, sức khoẻ', 'Phát triển bản thân'],
    nganh_khong_hop: ['F&B','Nội thất','Du lịch'],
    khi_nao_dung: 'Khi người xem cần "tin người chia sẻ" hơn là chỉ "hiểu nội dung".',
    cach_lam: ['Chọn ảnh thật có tính kể chuyện (đang làm việc, đang tương tác) — không cần ảnh tạo dáng đẹp', 'Viết tiêu đề ngắn, đúng 1 ý chính, đặt ở vùng trống của ảnh', 'Tô nổi bật 1-2 từ khoá quan trọng nhất bằng màu khác', 'Ký tên/handle nhỏ ở góc để nhận diện'],
    ket_luan: 'Format mạnh nhất để xây uy tín lâu dài và bán dịch vụ dựa trên con người.' },

  { id:'text-video-ai', name:'Text trên Video AI + Caption',
    ban_chat: 'Dùng video AI (Runway, Kling...) để hình ảnh hoá ý tưởng khó diễn tả bằng máy quay thật. Bán trí tưởng tượng, không bán con người.',
    nganh_phu_hop: ['Tâm thức (luật nhân quả, phước)', 'Tài chính (dòng tiền)', 'Giáo dục', 'Sức khoẻ (não, gan)'],
    nganh_khong_hop: ['Spa','Bất động sản','Review sản phẩm (cần ảnh thật)'],
    khi_nao_dung: 'Khi cần "hình dung ý tưởng" hơn là "làm quen người nói".',
    cach_lam: ['Viết kịch bản 1 ẩn dụ ngắn (vd: "cây khô xanh lại = phước đang được nuôi dưỡng")', 'Tạo video AI minh hoạ đúng ẩn dụ đó', 'Thêm caption/text ngắn giải thích thông điệp', 'Không lạm dụng — xen kẽ với video người thật để giữ kết nối'],
    ket_luan: 'Mạnh nhất để viral, thu hút người mới, biến cái vô hình thành cái nhìn thấy được.' },

  { id:'text-video-that', name:'Text trên Video thật + Caption',
    ban_chat: 'Video quay thật (không cần nói) + text truyền tải thông điệp. Video tạo cảm xúc/tin tưởng, text tạo nhận thức.',
    nganh_phu_hop: ['Coach, đào tạo', 'Sức khoẻ, tài chính', 'Phát triển bản thân', 'Lifestyle'],
    nganh_khong_hop: ['Content quá nhiều bước/biểu đồ phức tạp'],
    khi_nao_dung: 'Khi người xem cần "hiểu bạn là ai" hơn là chỉ kiến thức.',
    cach_lam: ['Quay 1 hành động đời thường liên quan chủ đề (đi bộ, pha đồ uống, đọc sách, đào tạo)', 'Chọn đúng đoạn có cảm xúc/năng lượng phù hợp thông điệp', 'Viết text ngắn gọn, khớp đúng hình ảnh đang chiếu (không nói 1 đằng quay 1 nẻo)', 'Thêm caption dài hơn bên dưới để đào sâu ý'],
    ket_luan: 'Format toàn diện nhất để xây nhân hiệu — lựa chọn ưu tiên số 1 để phát triển kênh bền vững.' },

  { id:'video-ngoi-noi', name:'Video Ngồi Nói',
    ban_chat: 'Xuất hiện trực tiếp, bán chính con người và năng lực. Người xem đánh giá tư duy, thần thái, chuyên môn.',
    nganh_phu_hop: ['Coach, đào tạo', 'Sức khoẻ, tài chính', 'Phát triển bản thân', 'Tuyển dụng'],
    nganh_khong_hop: ['Thời trang','Makeup','Nấu ăn','Review sản phẩm (cần trải nghiệm trực quan)'],
    khi_nao_dung: 'Khi cần "tin vào con người" hơn là chỉ "hiểu nội dung".',
    cach_lam: ['Chọn 1 vấn đề/câu hỏi cụ thể làm chủ đề (không nói chung chung)', 'Mở đầu bằng hook trong 3 giây đầu, không lan man giới thiệu', 'Phân tích sâu, kể chuyện thật hoặc phản biện — tránh biến thành bài giảng', 'Kết bằng 1 CTA rõ ràng, khớp mục tiêu bài'],
    ket_luan: 'Format chuyển đổi mạnh nhất — không thể thiếu nếu muốn xây doanh nghiệp dựa trên nhân hiệu.' },

  { id:'pov', name:'POV (First Person View)',
    ban_chat: 'Quay theo góc nhìn người thực hiện. Người xem "nhập vai" thành bạn thay vì chỉ quan sát.',
    nganh_phu_hop: ['F&B, Beauty', 'Sức khoẻ', 'Nghề thủ công', 'Du lịch, Review (có hành động trực quan)'],
    nganh_khong_hop: ['Ngành thuần nói/tư duy (luật, tài chính, giảng bài chuyên sâu)'],
    khi_nao_dung: 'Khi công việc của bạn có nhiều hành động đáng xem (không phải hỏi "ngành mình hợp không").',
    cach_lam: ['Gắn camera/điện thoại theo góc tay cầm hoặc góc nhìn thẳng', 'Chọn công việc có chuyển động liên tục (pha chế, nấu ăn, đóng gói, setup)', 'Tận dụng âm thanh/màu sắc thật để kích thích giác quan', 'Giữ nhịp cắt nhanh, không dừng quá lâu ở 1 cảnh'],
    ket_luan: 'Mạnh nhất để đưa người xem vào trải nghiệm thực tế, tăng thời gian xem và tỷ lệ giữ chân.' },

  { id:'vlog', name:'Vlog (kể chuyện bằng cuộc sống)',
    ban_chat: 'Hành trình đồng hành cùng người xem qua lăng kính cá nhân — không chỉ quay cảnh mà kể chuyện qua trải nghiệm thật.',
    nganh_phu_hop: ['Chuyên gia/CEO, kinh doanh', 'Sức khoẻ, F&B', 'Giáo dục, Beauty'],
    nganh_khong_hop: ['Chỉ đọc kiến thức, phân tích quá sâu mà thiếu hành động thực tế'],
    khi_nao_dung: 'Khi muốn người xem không chỉ mua sản phẩm mà mua "con người" và "phong cách sống" của bạn.',
    cach_lam: ['Chọn 1 thông điệp xuyên suốt cho cả video — tránh quay mọi thứ không chủ đích', 'Ghép nhiều lát cắt trong ngày/sự kiện thành 1 mạch chuyện (setup - khó khăn - kết quả)', 'Có thể lồng ghép POV, video ngồi nói, timelapse bên trong', 'Kết bằng 1 giá trị/bài học rút ra, không chỉ dừng ở "hết 1 ngày"'],
    ket_luan: 'Là "format mẹ" — nơi có thể lồng ghép nhiều format khác để kể 1 hành trình đầy cảm hứng.' },

  { id:'take-note-ai', name:'Take note viết bằng AI',
    ban_chat: 'Biến kiến thức dài thành ghi chú ngắn gọn, dễ tiêu hoá qua AI — dạng ảnh ghi chú, carousel, slide ngắn hoặc video chữ chạy.',
    nganh_phu_hop: ['Giáo dục, tài chính', 'Sức khoẻ, marketing (checklist, quy trình, framework)'],
    nganh_khong_hop: ['Ngành cần trải nghiệm thị giác (F&B, du lịch, thời trang)'],
    khi_nao_dung: 'Khi muốn hệ thống hoá 1 kiến thức phức tạp thành thứ dùng ngay được.',
    cach_lam: ['Chọn 1 kiến thức/quy trình cụ thể (vd: "5 bước dùng AI viết content")', 'Dùng AI tóm tắt thành các bước/gạch đầu dòng ngắn gọn', 'Trình bày dạng ảnh ghi chú hoặc carousel nhiều slide, 1 trang = 1 ý lớn', 'Tránh viết chung chung như sách giáo khoa — phải dùng được ngay'],
    ket_luan: 'Mạnh để hệ thống hoá tri thức, tăng tỷ lệ lưu bài, khiến người xem quay lại học tiếp.' },

  { id:'ghi-chu-viet-tay-ai', name:'Ghi chú viết tay AI',
    ban_chat: 'Dùng AI tạo hình ảnh giống sổ tay thật: chữ viết, mũi tên, sơ đồ nhỏ — tạo cảm giác thân mật, học thật, ghi chép thật.',
    nganh_phu_hop: ['Giáo dục, tài chính', 'Sức khoẻ, marketing, AI, phát triển bản thân'],
    nganh_khong_hop: ['F&B','Thời trang','Du lịch (cần hình ảnh thực tế cao)'],
    khi_nao_dung: 'Khi muốn tạo cảm giác gần gũi, học thật hơn là ảnh AI trừu tượng thông thường.',
    cach_lam: ['Chọn 1 nội dung dạng checklist/mindmap/công thức/quy trình', 'Mô tả cho AI tạo ảnh phong cách sổ tay viết tay, có mũi tên/khung/gạch chân', 'Giữ 1 trang = 1 ý lớn, chữ to, dễ đọc, có khoảng trắng', 'Đăng kèm caption giải thích ngắn'],
    ket_luan: 'Biến kiến thức thành tài liệu dễ lưu, dễ học — tăng cảm giác gần gũi với người xem.' },

  { id:'case-study', name:'Case Study (chứng minh)',
    ban_chat: 'Dùng kết quả thực tế để chứng minh phương pháp hiệu quả. Khác feedback ở chỗ có phân tích vì sao có kết quả — feedback là chứng thực, case study là chứng minh.',
    nganh_phu_hop: ['Sức khoẻ, coaching', 'Tài chính, kinh doanh', 'Beauty, giáo dục'],
    nganh_khong_hop: ['Triết lý chung chung, tin tức, khoe thành tích đơn thuần'],
    khi_nao_dung: 'Khi cần bằng chứng cụ thể để chuyển đổi người đang phân vân.',
    cach_lam: ['Trả lời 4 câu hỏi: xuất phát điểm là gì, đã thay đổi điều gì, điều gì tạo ra kết quả, người xem học được gì', 'Kể theo trình tự trước - sau, có số liệu hoặc thay đổi cụ thể', 'Phân tích rõ NGUYÊN NHÂN tạo ra kết quả, không chỉ khoe kết quả', 'Kết bằng bài học người xem có thể áp dụng ngay'],
    ket_luan: 'Biến lời hứa thành bằng chứng — chìa khoá chuyển đổi mạnh nhất.' },

  { id:'livestream', name:'Livestream / Mini Q&A',
    ban_chat: 'Tương tác 2 chiều, xử lý câu hỏi thời gian thực. Xây dựng niềm tin mạnh nhất qua tư duy và phản ứng thực tế.',
    nganh_phu_hop: ['Coaching, sức khoẻ', 'Tài chính, kinh doanh', 'Giáo dục, beauty'],
    nganh_khong_hop: ['Giải trí ngắn, meme, video hài, nội dung thư giãn thuần tuý'],
    khi_nao_dung: 'Khi cần xử lý niềm tin và chốt nhu cầu nhanh cho tệp đang phân vân.',
    cach_lam: ['Chuẩn bị 3-5 câu hỏi thường gặp để mở đầu, tránh im lặng lúc mới vào live', 'Giữ tỷ lệ 30% chia sẻ - 70% tương tác/trả lời câu hỏi', 'Tránh biến livestream thành bài giảng 1 chiều', 'Cắt lại đoạn hay thành Reel/Video/Carousel để tái sử dụng sau live'],
    ket_luan: 'Mạnh nhất để xây niềm tin và chuyển đổi thông qua tương tác trực tiếp.' },

  { id:'meme-trend', name:'Meme / Bắt Trend',
    ban_chat: 'Tận dụng xu hướng đang hot để lồng ghép thông điệp riêng. Mục tiêu là dùng trend để nói câu chuyện của mình, không chỉ để có view.',
    nganh_phu_hop: ['Giải trí, creator, KOC', 'Review, giáo dục', 'Sức khoẻ, tài chính'],
    nganh_khong_hop: ['Chuyên gia/bác sĩ (không nên lấy làm chủ lực, ảnh hưởng hình ảnh chuyên môn)'],
    khi_nao_dung: 'Khi muốn tăng nhận diện nhanh, nhưng cần kiểm soát để không lệch định vị.',
    cach_lam: ['Chọn trend đang lên phù hợp giọng thương hiệu, bỏ qua trend không liên quan dù đang hot', 'Lồng ghép góc nhìn/chuyên môn riêng vào trend đó thay vì bắt chước y nguyên', 'Áp dụng theo 4 cấp độ: bắt trend 100% → trend + góc nhìn → trend + chuyên môn → tự tạo trend', 'Giữ tần suất thấp, không để trend chiếm phần lớn lịch đăng bài'],
    ket_luan: 'Trend chỉ là chiếc xe, thông điệp mới là đích đến — dùng để kéo người xem vào sâu hơn, không phải mục tiêu cuối.' },
];

function imgSrc(id){ return `assets/formats/${id}.jpg`; }

const TOUR_STEPS = [
  { selector: '#fmt-search', title: 'Tìm dạng content', text: 'Gõ tên dạng content hoặc ngành của bạn (vd: sức khoẻ, coach, video...) để lọc nhanh trong 12 dạng bên dưới.' },
  { selector: '[data-choose]', title: 'Chọn dạng phù hợp', text: 'Đọc "Khi nào dùng" và "Cách làm" của từng dạng, bấm "Chọn dạng này" để đánh dấu — không giới hạn số dạng được chọn.' },
];

function render(container, ctx){
  const state = { query:'', positioning:null, suggestLoading:false, suggestions:null, suggestError:null, chosen:[], readerId:null, readerScroll:0 };

  function draw(){ container.innerHTML = html(); bind(); }

  // Gợi ý AI được lưu vào positioning_results.format_suggestions, tính đúng 1 lần ngay khi có
  // Định Vị mới — không gọi lại AI mỗi lần mở trang/đăng nhập. Định Vị sẽ tự xoá cache này
  // (đặt về null) mỗi khi Lượt 1 được tạo lại, để lần mở Dạng Content tiếp theo tính lại đúng 1 lần.
  async function boot(){
    draw();
    const { data: pos } = await ctx.supabase.from('positioning_results').select('*').eq('user_id', ctx.user.id).maybeSingle();
    state.positioning = pos || null;
    state.chosen = (pos && pos.chosen_formats) || [];
    // Dữ liệu cache cũ (trước khi API đổi sang trả diem_manh dạng mảng) có thể thiếu cả diem_manh lẫn
    // ly_do — tính lại cho chắc, tránh thẻ gợi ý hiện trống trơn (Quỳnh 21/12: "sao nó trắng trơn vậy").
    const suggestionsValid = pos && Array.isArray(pos.format_suggestions) && pos.format_suggestions.length > 0
      && pos.format_suggestions.every(s => (Array.isArray(s.diem_manh) && s.diem_manh.length) || (s.ly_do && s.ly_do.trim()));
    if(suggestionsValid){
      state.suggestions = pos.format_suggestions;
    }
    draw();
    if(pos && pos.luot1 && !suggestionsValid) fetchSuggestions();
    // Đến từ nút "Xem cách làm dạng này" ở Viết Content (đã chọn đúng dạng cụ thể) — cuộn thẳng
    // tới đúng dạng đó thay vì luôn về dạng đầu tiên của danh sách.
    if(window.PendingFormatJump){
      const id = window.PendingFormatJump; window.PendingFormatJump = null;
      setTimeout(()=>openFormat(id), 50);
    }
  }

  async function fetchSuggestions(){
    state.suggestLoading = true; state.suggestError = null; draw();
    const stopProgress = animateProgressBar(container.querySelector('#progress-bar-el-fmt'), 25);
    try{
      const data = await callApi('/api/goi-y-dinh-dang', { positioning: { luot1: state.positioning.luot1, luot2: state.positioning.luot2 } });
      state.suggestions = data.result.goi_y;
      await ctx.supabase.from('positioning_results').update({ format_suggestions: state.suggestions }).eq('user_id', ctx.user.id);
    } catch(e){ state.suggestError = e.message; }
    stopProgress();
    state.suggestLoading = false;
    draw();
  }

  async function toggleChosen(id){
    state.chosen = state.chosen.includes(id) ? state.chosen.filter(x=>x!==id) : [...state.chosen, id];
    draw();
    if(!state.positioning) return; // chưa có hàng positioning_results (chưa làm Định Vị) thì chỉ giữ tạm trên màn hình
    await ctx.supabase.from('positioning_results').update({ chosen_formats: state.chosen }).eq('user_id', ctx.user.id);
  }

  function filtered(){
    if(!state.query.trim()) return FORMATS;
    const q = state.query.toLowerCase();
    return FORMATS.filter(f =>
      f.name.toLowerCase().includes(q) ||
      f.nganh_phu_hop.some(n=>n.toLowerCase().includes(q))
    );
  }

  function suggestBlock(){
    if(!state.positioning || !state.positioning.luot1){
      return `<div class="hint-box" style="margin-bottom:20px;">Hoàn thành <a href="#dinh-vi">Định Vị</a> trước để được gợi ý đúng 2-3 dạng content phù hợp nhất với trục nội dung của bạn.</div>`;
    }
    if(state.suggestLoading){
      return `<div class="loading" style="padding:30px 0;"><p>Đang chọn dạng phù hợp với định vị của bạn…</p><div id="progress-bar-el-fmt" style="margin-top:12px;">${progressBarHtml(0)}</div></div>`;
    }
    if(state.suggestError){
      return `<div class="error-box" style="margin-bottom:20px;">${esc(state.suggestError)}</div><div class="btn-row" style="margin-bottom:20px;"><button class="btn" data-action="retry-suggest">Thử lại</button></div>`;
    }
    if(!state.suggestions) return '';
    return `
      <div class="page-head" style="margin-bottom:14px;"><div class="tag">Gợi ý riêng cho bạn</div><h1 style="font-size:20px;">2-3 dạng phù hợp nhất với trục nội dung của bạn</h1></div>
      <div class="sg-deck">
        ${state.suggestions.map((s,i)=>{
          const f = FORMATS.find(x=>x.name===s.dinh_dang);
          const points = Array.isArray(s.diem_manh) && s.diem_manh.length ? s.diem_manh
            : (s.ly_do && s.ly_do.trim() ? [s.ly_do.replace(/\*\*/g,'')] : ['Phù hợp với trục nội dung bạn đã định vị.']);
          // Lý do AI viết dài — chỉ lấy câu đầu mỗi ý, tối đa 2 ý, phần đủ đọc ở trang "Xem cách làm" (chị Quỳnh 22/12: "trông hấp dẫn hơn, đỡ trữ chữ").
          const short = points.slice(0,2).map(t=>{ t=String(t).replace(/\*\*/g,'').trim(); const m=t.split(/(?<=[.!?—–])\s+/)[0]||t; return m.length>96 ? m.slice(0,95).replace(/[\s,;:–-]+\S*$/,'')+'…' : m; });
          return `<div class="sg-card"${f?` data-jump="${f.id}"`:''}>
            ${f?`<div class="sg-img"><img src="${imgSrc(f.id)}" alt="" loading="lazy"></div>`:''}
            <div class="sg-b">
              <div class="sg-eye"><span class="sg-rank">${i===0?'PHÙ HỢP NHẤT':'GỢI Ý '+(i+1)}</span></div>
              <h3>${esc(s.dinh_dang)}</h3>
              <ul>${short.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
              ${f?`<span class="sg-cta">Xem cách làm →</span>`:''}
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="rv-swipe-note">← vuốt xem các dạng khác →</div>
    `;
  }

  function html(){
    const list = filtered();
    return `
      <span class="tour-trigger" id="ddc-start-tour">❓ Hướng dẫn</span>
      <div class="page-head"><div style="display:flex;align-items:center;gap:14px;">${pageIconHtml('dinh-dang-content')}<h1>Dạng Content</h1></div><p>AI gợi ý 2-3 dạng phù hợp nhất với trục nội dung của bạn — vẫn hiển thị đủ các dạng còn lại để tham khảo, bạn có thể tự bấm "Chọn dạng này" ở bất kỳ dạng nào mình thấy hợp.</p></div>
      ${suggestBlock()}
      <div class="card" style="margin-bottom:20px;">
        <input type="text" id="fmt-search" placeholder="Tìm theo tên dạng content hoặc ngành, ví dụ: sức khoẻ, coach, video..." value="${esc(state.query)}"
          style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;background:#FDFCF8;">
      </div>
      ${list.length===0 ? `<div style="color:var(--ink-soft);">Không tìm thấy dạng content phù hợp với từ khoá này.</div>` : `
        <div class="fd-title">🃏 12 dạng content <small>— vuốt ngang, bấm thẻ để đọc cách làm</small></div>
        <div class="fd-cards">${list.map((f,i)=>fmtCardHtml(f,i,list.length)).join('')}</div>`}
      ${fmtReaderHtml()}
    `;
  }

  // 12 dạng content = thẻ vuốt ngang có ảnh ví dụ; bấm thẻ → trang đọc riêng (← Quay lại), như Kho Content (chị Quỳnh 22/12).
  function fmtCardHtml(f,i,n){
    const chosen = state.chosen.includes(f.id);
    return `<div class="fd-card${chosen?' chosen':''}" data-open-fmt="${f.id}">
      <div class="fd-img"><img src="${imgSrc(f.id)}" alt="Ví dụ ${esc(f.name)}" loading="lazy"><span class="fd-no">${i+1}/${n}</span>${chosen?'<span class="fd-ok">✓ Đã chọn</span>':''}</div>
      <div class="fd-b"><h3>${esc(f.name)}</h3><p>${esc(f.ban_chat)}</p>
        <div class="fd-row"><span class="fd-more">Xem cách làm →</span><span class="fd-pick ${chosen?'on':''}" data-choose="${f.id}">${chosen?'✓ Đã chọn':'Chọn'}</span></div></div>
    </div>`;
  }
  function fmtReaderHtml(){
    const id = state.readerId; if(!id) return '';
    const list = filtered(); const i = list.findIndex(x=>x.id===id); const f = FORMATS.find(x=>x.id===id); if(!f) return '';
    const chosen = state.chosen.includes(f.id);
    const prev = i>0 ? list[i-1].id : null, next = (i>=0 && i<list.length-1) ? list[i+1].id : null;
    return `<div class="fd-sheet" role="dialog">
      <div class="fd-sheet-bar"><span class="fd-sheet-back" data-fmt-close>← Quay lại</span><span class="fd-sheet-nav">${prev?`<span data-open-fmt="${prev}">‹</span>`:'<span class="off">‹</span>'}<small>${i+1}/${list.length}</small>${next?`<span data-open-fmt="${next}">›</span>`:'<span class="off">›</span>'}</span></div>
      <div class="fd-sheet-b">
        <img class="fd-sheet-img" src="${imgSrc(f.id)}" alt="Ví dụ ${esc(f.name)}" data-zoom-src="${imgSrc(f.id)}" data-zoom-alt="Ví dụ ${esc(f.name)}">
        <div class="fd-eye">DẠNG CONTENT ${i+1}</div><h2 class="fd-h2">${esc(f.name)}</h2>
        <p class="fd-lead">${esc(f.ban_chat)}</p>
        <span class="${chosen?'btn':'btn-ghost btn'}" style="margin:4px 0 6px;" data-choose="${f.id}">${chosen?'✓ Đã chọn dạng này':'Chọn dạng này'}</span>
        <div class="fmt-fit">
          <div class="fmt-col ok"><div class="fmt-h"><span class="fmt-col-ic">✓</span>Hợp với</div><div class="fmt-chips">${f.nganh_phu_hop.map(n=>`<span>${esc(n)}</span>`).join('')}</div></div>
          <div class="fmt-col no"><div class="fmt-h"><span class="fmt-col-ic">✕</span>Không hợp</div><div class="fmt-chips">${f.nganh_khong_hop.map(n=>`<span>${esc(n)}</span>`).join('')}</div></div>
        </div>
        <div class="fmt-when"><span class="fmt-ic">🕒</span><div><b>Khi nào dùng</b><div>${esc(f.khi_nao_dung)}</div></div></div>
        <div class="fd-sub">Cách làm · ${f.cach_lam.length} bước</div>
        <ol class="fmt-steps">${f.cach_lam.map((st,k)=>`<li data-n="${k+1}">${esc(st)}</li>`).join('')}</ol>
        ${huongDanHtml(f)}
        <div class="fmt-end">💡 <span>${esc(f.ket_luan)}</span></div>
        ${(f.id==='text-anh-ai' || f.id==='text-anh-that') ? `<div class="btn-row" style="margin-top:14px;"><a class="btn-ghost btn" href="#tao-anh">Tạo ảnh ngay →</a></div>` : ''}
      </div></div>`;
  }
  function openFormat(id){
    if(!state.readerId){ state.readerScroll = window.scrollY; state.readerHs = hscrollSave(container); try{ history.pushState({ fmtReader:true }, ''); }catch(e){} }
    state.readerId = id; draw();
    const sh = container.querySelector('.fd-sheet'); if(sh) sh.scrollTop = 0;
  }
  function closeFormat(fromPop){
    if(!state.readerId) return;
    state.readerId = null; draw(); hscrollRestore(container, state.readerHs); window.scrollTo(0, state.readerScroll||0);
    if(!fromPop && history.state && history.state.fmtReader){ try{ history.back(); }catch(e){} }
  }
  window.addEventListener('popstate', ()=>{ if(state.readerId && document.body.contains(container)) closeFormat(true); });

  function bind(){
    const tourBtn = container.querySelector('#ddc-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(TOUR_STEPS);

    const search = container.querySelector('#fmt-search');
    if(search){
      search.oninput = () => {
        state.query = search.value;
        const pos = search.selectionStart;
        draw();
        // draw() vẽ lại toàn bộ innerHTML nên ô search cũ bị xoá khỏi DOM — phải lấy lại đúng ô MỚI
        // rồi khôi phục vị trí con trỏ, không thì gõ tiếng Việt có dấu (Telex/VNI) bị nhảy con trỏ/vỡ chữ.
        const newEl = container.querySelector('#fmt-search');
        if(newEl){ newEl.focus(); newEl.setSelectionRange(pos, pos); }
      };
    }
    const retry = container.querySelector('[data-action="retry-suggest"]');
    if(retry) retry.onclick = fetchSuggestions;
    container.querySelectorAll('[data-open-fmt]').forEach(el=>{ el.onclick = (e)=>{ e.preventDefault(); openFormat(el.getAttribute('data-open-fmt')); }; });
    container.querySelectorAll('[data-fmt-close]').forEach(el=>{ el.onclick = ()=>closeFormat(false); });
    container.querySelectorAll('[data-jump]').forEach(el=>{ el.onclick = (e)=>{ e.preventDefault(); openFormat(el.getAttribute('data-jump')); }; });
    container.querySelectorAll('[data-choose]').forEach(el=>{
      el.onclick = (e) => { e.stopPropagation(); toggleChosen(el.getAttribute('data-choose')); };
    });
    container.querySelectorAll('[data-zoom-src]').forEach(img=>{
      img.onclick = () => openImageLightbox(img.getAttribute('data-zoom-src'), img.getAttribute('data-zoom-alt'));
    });
  }

  boot();
}

window.Modules = window.Modules || {};
window.Modules['dinh-dang-content'] = { title:'12 Dạng Content', render };
window.CONTENT_FORMATS = FORMATS;
})();
