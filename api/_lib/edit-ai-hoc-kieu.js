// Các KIỂU VIDEO của công cụ: mỗi lệnh = 1 thẻ ở mục "Video mẫu" + 1 bài làm từng bước (Quỳnh 14/12).
// Thêm lệnh mới vào công cụ thì thêm 1 mục vào KIEU, thẻ và bài học tự sinh ra. Nội dung câu hỏi / thời gian chờ lấy theo
// .claude/commands/hieukenh-*.md của công cụ, không tự bịa. Video mẫu (vid) nằm ở edit-video-ai/hoc/video, ảnh bìa ở hoc/img.
// KHÔNG dùng video mẫu dựng trên hình của người khác (mẫu bất động sản, dịch vụ): các kiểu đó chỉ để ảnh khung chữ hoặc để trống.
const CHO_NGAN = 'Công cụ báo trước thời gian chờ, khoảng 7 đến 12 phút với video ngắn';
const CHO_BDS = 'Video dài 2 phút mất khoảng 20 đến 40 phút, công cụ báo trước';
const DUONG_DAN = 'DÁN-ĐƯỜNG-DẪN-VIDEO';

// loc: nhóm ngành để lọc ở mục Video mẫu · nganh: ngành phù hợp ghi ngay trên thẻ và đầu bài. img: thumbnail của CHÍNH video mẫu đó (chữ là tiêu đề/hook của video, không phải tên dạng) trong hoc/img.
const NHOM = { coach: 'Coach, giáo dục, phát triển bản thân', sk: 'Sức khỏe, dinh dưỡng', dep: 'Làm đẹp, mỹ phẩm', bds: 'Bất động sản', so: 'Bán khoá học, sản phẩm số', tc: 'Tài chính, bảo hiểm', ai: 'Công nghệ, AI, marketing', quan: 'Quán xá, du lịch, cửa hàng' };

const KIEU = [
  { id: 'k-noi', loc: ['coach','sk','tc','so'], nganh: 'Coach, phát triển bản thân, tâm linh, giáo viên, người bán hàng online', cmd: '/hieukenh-quynh', name: 'Video người nói phong cách Quỳnh', img: 'bia-nguoi-noi.jpg', vid: 'kieu-nguoi-noi.mp4',
    look: 'Cắt câu lặp và khoảng lặng, chữ từ khoá hiện đúng lúc nói, câu lớn nhấn ý, chữ ký kênh.',
    fit: 'Phát triển bản thân, kể chuyện, chia sẻ cảm nhận', notFit: 'Đã có lệnh riêng hợp hơn ở các thẻ khác',
    quayVideo: 'Quay dọc, mặt rõ, nói liền mạch. Vấp thì nói lại luôn câu đó.',
    hoi: [['Bạn thích gu nào?', 'Nói bằng lời: "tối giản trắng đen", "vàng đen sang trọng", "rực rỡ bán hàng"…']],
    cho: CHO_NGAN, sua: ['Sửa chữ ở giây 20 thành …', 'Nhiều đồ hoạ quá, bớt đi', 'Đổi màu ấm hơn'] },

  { id: 'k-hocthuat', loc: ['ai','coach','tc','bds','dep'], nganh: 'Công nghệ và AI, giáo dục, tài chính, bảo hiểm, spa, bất động sản', cmd: '/hieukenh-hocthuat', name: 'Chia sẻ kiến thức theo bước', img: 'bia-chia-se.jpg', vid: 'kieu-chia-se.mp4',
    look: 'Nền kem đào, mỗi bước một trang có ảnh màn hình ở trên, bạn trong khung bo góc ở dưới, số đếm lớn.',
    fit: 'Hướng dẫn app, mẹo AI, quy trình spa, pháp lý nhà đất, tài chính, giáo dục', notFit: 'Khoe cảnh làm dịch vụ, video cảm xúc',
    quayVideo: 'Ngồi nói theo các bước: mở bằng lời hứa, rồi "bước một…, bước hai…", cuối kêu bấm theo dõi.',
    hoi: [['Bạn có sẵn ảnh cho các bước không?', 'Đưa đường dẫn thư mục ảnh (ảnh màn hình app, sản phẩm, giấy tờ). Không có thì nhờ Claude tự chụp hoặc bỏ khung ảnh.']],
    cho: CHO_NGAN, sua: ['Đổi ảnh ở bước 2 thành ảnh này …', 'Chữ ở giây 15 sai, sửa thành …', 'Bỏ bớt tiếng hiệu ứng'] },

  { id: 'k-chuyengia', loc: ['sk','tc','coach','dep'], nganh: 'Bác sĩ, dược sĩ, chuyên gia dinh dưỡng, da liễu, tâm lý, tài chính, luật', cmd: '/hieukenh-chuyengia', name: 'Chuyên gia giải thích có minh hoạ', img: 'bia-chuyen-gia.jpg', vid: 'kieu-chuyen-gia.mp4',
    look: 'Bạn nói cận mặt, chữ vàng nhấn ý, thỉnh thoảng cắt sang hình vẽ phẳng nền giấy kraft, thẻ so sánh.',
    fit: 'Giải thích một hiểu lầm hay một lý do, kinh nghiệm cá nhân, từ 60 giây trở lên', notFit: 'Hướng dẫn thao tác app (dùng /hieukenh-hocthuat)',
    quayVideo: 'Quay cận từ ngực trở lên, nói trên 60 giây: nêu hiểu lầm, giải thích lý do, đưa cách làm đúng.',
    hoi: [['Bạn có sẵn hình vẽ minh hoạ không?', 'Chưa có thì trả lời "bạn lấy trong kho hoặc tạo mới giúp mình".']],
    cho: CHO_NGAN, sua: ['Hình ở giây 40 chưa đúng ý, đổi thành …', 'Ít thẻ chữ lại', 'Sửa chữ ở giây 12 thành …'] },

  { id: 'k-hieuung', loc: ['ai','so','coach'], nganh: 'Công nghệ và AI, marketing, sáng tạo nội dung, đào tạo', cmd: '/hieukenh-hieuung', name: 'Đếm hiệu ứng (tím neon)', img: 'bia-hieu-ung.jpg', vid: 'kieu-hieu-ung.mp4',
    look: 'Bạn đếm "Một, hai, ba…", mỗi mục gọi tên thì hiệu ứng tương ứng tự diễn ra kèm tiếng.',
    fit: 'Danh sách đếm số: N dấu hiệu, N mẹo, N hiệu ứng', notFit: 'Video không có các mục đánh số',
    quayVideo: 'Viết kịch bản dạng đếm, mỗi mục tối đa 6 chữ, đọc đều khoảng 2 giây một mục.',
    hoi: [['Giữ màu tím neon hay dùng màu kênh của bạn?', 'Nên chọn màu kênh, ví dụ "dùng màu vàng đen của kênh mình".']],
    cho: CHO_NGAN, sua: ['Hiệu ứng số 3 hiện sớm quá', 'Tiếng to quá, nhỏ lại', 'Đổi màu sang vàng'] },

  { id: 'm2-7c', loc: ['sk'], nganh: 'Dinh dưỡng, thực phẩm sạch, thực phẩm bổ sung, gym, yoga', cmd: '/hieukenh-suckhoe', name: 'Sức khỏe, dinh dưỡng', img: 'bia-suc-khoe.jpg', vid: 'kieu-suc-khoe.mp4',
    look: 'Món ăn hiện lơ lửng trên đầu đúng lúc bạn nhắc tên, thẻ ảnh sản phẩm thật, đoạn kết quả, chữ ký kênh.',
    fit: 'Món ăn, thực phẩm, thói quen ăn ngủ, kết quả cơ thể', notFit: 'Kiến thức không gắn với món ăn hay cơ thể',
    quayVideo: 'Ngồi hoặc đứng nói, nhắc rõ tên từng món, chừa khoảng trống phía trên đầu để món ăn hiện ra.',
    hoi: [['Tên kênh, chữ ký và các từ khoá bạn hay nói? (chỉ hỏi lần đầu)', 'Trả lời một lần, công cụ nhớ.'], ['Bạn có bán sản phẩm nào không? (chỉ hỏi lần đầu)', 'Đưa tên sản phẩm và thư mục ảnh THẬT. Không có thì nói không.']],
    cho: CHO_NGAN, sua: ['Đổi hình món ở giây 25', 'Chèn ảnh kết quả của mình', 'Bỏ thẻ sản phẩm'],
    luuY: 'Nội dung sức khỏe phải chính xác: không hứa chữa bệnh hay cam kết kết quả, không thay lời khuyên của bác sĩ. Ảnh sản phẩm luôn dùng ảnh thật.' },

  { id: 'k-dichvu', loc: ['dep'], nganh: 'Spa, nail, nối mi, phun xăm, tiệm tóc, phòng khám da', cmd: '/hieukenh-dichvu', name: 'Dịch vụ làm đẹp (spa, nail, tóc)', img: '', vid: '',
    lenh: '/hieukenh-dichvu ' + DUONG_DAN + ' cảnh dịch vụ ở: DÁN-ĐƯỜNG-DẪN-THƯ-MỤC',
    look: 'Chủ tiệm nói trực diện, xen cảnh làm dịch vụ thật cắt nhanh, chữ giá và lợi ích, tiếng chuyển cảnh.',
    fit: 'Spa, nail, mi, phun xăm, da liễu, tóc; trước và sau', notFit: 'Chưa có cảnh quay làm dịch vụ thật',
    quayVideo: 'Quay 2 thứ: clip chủ tiệm nói, và nhiều cảnh ngắn đang làm dịch vụ thật (tay, da, dụng cụ, kết quả).',
    hoi: [['Tiệm làm dịch vụ gì, có cảnh làm thật và ảnh trước sau không?', 'Nói loại dịch vụ, đưa thư mục cảnh quay, gửi bảng giá nếu muốn hiện thẻ giá.']],
    cho: CHO_NGAN, sua: ['Cảnh ở giây 10 chưa đúng dịch vụ đang nói', 'Thêm thẻ giá …', 'Cắt cảnh chậm lại'] },

  { id: 'k-spa', loc: ['dep'], nganh: 'Spa, nail, gội đầu dưỡng sinh, phun xăm, tiệm tóc', cmd: '/hieukenh-spa', name: 'Spa đi từng bước', img: 'bia-spa.jpg', vid: 'kieu-spa.mp4',
    lenh: '/hieukenh-spa ' + DUONG_DAN + ' dịch vụ TÊN-DỊCH-VỤ giá GIÁ',
    look: 'Cảnh làm dịch vụ cắt 3 giây một lần, tiêu đề kèm giá, tên từng bước gõ dần, địa chỉ cuối video, có nhạc. Không cần nói trước máy.',
    fit: 'Tiệm có cảnh quay làm dịch vụ đẹp, muốn quảng cáo giá và quy trình', notFit: 'Chủ tiệm muốn tự nói trước máy (dùng /hieukenh-dichvu)',
    quayVideo: 'Quay nhiều đoạn ngắn 5 đến 10 giây: mặt tiền, từng bước làm dịch vụ, không gian tiệm. Giữ máy chắc, đủ sáng, khách đồng ý lên hình.',
    hoi: [['Tên tiệm, địa chỉ, dịch vụ, giá?', 'Đưa đúng thông tin thật của tiệm.'], ['Có file nhạc hay giọng đọc không?', 'Có thì đưa đường dẫn, không thì nói không.']],
    cho: CHO_NGAN, sua: ['Tên bước ở giây 12 sai, sửa thành …', 'Đổi nhạc khác', 'Cắt cảnh nhanh hơn'] },

  { id: 'k-quangcao', loc: ['so','ai','coach'], nganh: 'Bán khoá học, app, phần mềm, tài liệu số, chương trình coaching', cmd: '/hieukenh-quangcao', name: 'Quảng cáo sản phẩm số', img: 'bia-quang-cao.jpg', vid: 'kieu-quang-cao.mp4',
    lenh: '/hieukenh-quangcao ' + DUONG_DAN + ' TÊN-SẢN-PHẨM',
    look: 'Đồ hoạ nền xanh navy chữ vàng cam giải thích từng ý, bạn chỉ hiện ở đầu và cuối, phụ đề chạy theo từng từ.',
    fit: 'Bán khoá học, app, tài liệu có link đăng ký', notFit: 'Chia sẻ kiến thức không bán hàng',
    quayVideo: 'Nói theo thứ tự: nỗi đau, sản phẩm giải quyết thế nào, vài điểm chính, "bấm đường link bên dưới".',
    hoi: [['Quảng cáo sản phẩm nào?', 'Nói tên sản phẩm và gửi link trang đăng ký.']],
    cho: 'Lâu hơn video thường, công cụ báo trước', sua: ['Cảnh ở giây 30 đổi hình khác', 'Chữ ở giây 8 sai, sửa thành …'] },

  { id: 'k-mypham1', loc: ['dep'], nganh: 'Cửa hàng mỹ phẩm, thợ trang điểm, người review skincare và makeup', cmd: '/hieukenh-mypham1', name: 'Review mỹ phẩm kiểu cổ điển', img: 'bia-my-pham-1.jpg', vid: 'kieu-my-pham-1.mp4',
    look: 'Tiêu đề cong vàng, chữ gõ, xé giấy, nhãn tên sản phẩm, chữ xoay quanh đầu, tiếng hiệu ứng.',
    fit: 'Review, hướng dẫn skincare và makeup', notFit: 'Video không cầm hay nhắc sản phẩm nào',
    quayVideo: 'Cầm từng sản phẩm lên sát mặt khi nhắc tên, quay liền một cú, ánh sáng đều.',
    hoi: [['Tên các sản phẩm theo thứ tự xuất hiện?', 'Gõ luôn sau đường dẫn video để nhãn đúng chính tả.']],
    cho: CHO_NGAN, sua: ['Tên sản phẩm ở giây 8 sai, sửa thành …', 'Bớt chữ xoay quanh đầu'] },

  { id: 'k-mypham2', loc: ['dep'], nganh: 'Mỹ phẩm, tiếp thị liên kết, review thời trang và phụ kiện', cmd: '/hieukenh-mypham2', name: 'Review mỹ phẩm kiểu hồng nhạt', img: 'bia-my-pham-2.jpg', vid: 'kieu-my-pham-2.mp4',
    look: 'Mở bằng số khổng lồ và chữ nghiêng, thẻ bảng sản phẩm trượt lên, chớp sáng, khung đen.',
    fit: '"3 món mình đang dùng", so sánh, xếp hạng sản phẩm', notFit: 'Hướng dẫn thoa từng bước dài (dùng kiểu cổ điển)',
    quayVideo: 'Nói dạng liệt kê "món thứ nhất…, món thứ hai…", cầm sản phẩm lên khi nhắc.',
    hoi: [['Tên các sản phẩm theo thứ tự xuất hiện?', 'Gõ luôn sau đường dẫn video.']],
    cho: CHO_NGAN, sua: ['Thẻ bảng sản phẩm hiện lâu quá', 'Đổi số mở đầu thành …'] },

  { id: 'k-thechu', loc: ['sk','coach','quan'], nganh: 'Sức khỏe, mẹ và bé, phát triển bản thân, tâm linh', cmd: '/hieukenh-textvideo', name: 'Video text trên video', img: 'bia-the-chu.jpg', vid: 'kieu-the-chu.mp4',
    lenh: '/hieukenh-textvideo thói quen giúp ngủ ngon',
    look: 'Chữ đặt ngay trên một video nền, không cần nói, chỉ có nhạc. Người xem dừng lại đọc và lưu.',
    fit: 'Mẹo, danh sách thói quen, thông điệp ngắn để lưu và bình luận từ khoá', notFit: 'Cần giảng giải dài',
    quayVideo: 'Không cần quay mình. Có clip nền thì quay cảnh bàn làm việc, quán, bếp; không có thì công cụ lấy trong kho.',
    hoi: [['Chủ đề là gì, có video nền không?', 'Trả lời chủ đề, đưa video nền nếu có.'], ['Tên kênh, từ khoá bình luận, dài mấy giây?', 'Mặc định 8 giây.'], ['Duyệt nội dung chữ', 'Sửa đến khi ưng rồi nói "dựng đi".']],
    cho: 'Nhanh, khoảng 1 đến 2 phút', sua: ['Dài thành 12 giây', 'Đổi ý số 4 thành …', 'Đổi cảnh nền'] },

  { id: 'k-bds1', loc: ['bds'], nganh: 'Môi giới nhà đất, chủ đầu tư, dự án căn hộ, biệt thự', cmd: '/hieukenh-batdongsan1', name: 'Bất động sản: chữ nhiều tầng', img: 'bia-bds-1.jpg', vid: 'kieu-bds-1.mp4',
    look: 'Chữ ý chính rải trái, giữa, phải, to nhỏ chênh nhau; số liệu lớn, flycam, thẻ ảnh dự án. Ảnh mẫu là khung chữ trên nền trơn.',
    fit: 'Dẫn đi xem nhà, giới thiệu dự án có diện tích, giá, ưu đãi', notFit: 'Kiến thức pháp lý theo bước (dùng /hieukenh-hocthuat)',
    quayVideo: 'Người dẫn đứng giới thiệu tại chỗ, đi chậm, chừa khoảng trống hai bên cho chữ. Chuẩn bị ảnh hoặc clip flycam.',
    hoi: [['Tên dự án và các con số cần hiện đúng chưa?', 'Đọc lại kỹ: diện tích, giá, ưu đãi.'], ['Có ảnh, clip flycam, phối cảnh không?', 'Đưa thư mục. Công cụ không tự bịa số, không lấy hình của người khác.']],
    cho: CHO_BDS, sua: ['Số ở giây 40 sai, đúng là …', 'Chữ che mặt ở giây 12, dời đi'] },

  { id: 'k-bds2', loc: ['bds','quan'], nganh: 'Bất động sản nghỉ dưỡng, resort, dự án ven biển, nhà mẫu', cmd: '/hieukenh-batdongsan2', name: 'Bất động sản: sáng và sang', img: 'bia-bds-2.jpg', vid: 'kieu-bds-2.mp4',
    look: 'Chữ hai tầng viết tay đỏ gạch, chữ lớn sau lưng người, bản đồ, ảnh dự án chen vào. Ảnh mẫu là khung chữ trên nền trơn.',
    fit: 'Dự án nghỉ dưỡng, ven biển, nhà mẫu; có flycam, vị trí', notFit: 'Ngồi một chỗ nói nhiều số liệu (dùng /hieukenh-batdongsan1)',
    quayVideo: 'Người dẫn đứng tại dự án, quay rộng, chừa khoảng trời phía trên đầu cho chữ lớn.',
    hoi: [['Tên dự án, con số, khoảng cách (km) thật?', 'Chỉ đưa số đã kiểm chứng.'], ['Có ảnh, clip flycam không?', 'Đưa đường dẫn thư mục.']],
    cho: CHO_BDS, sua: ['Chữ sau lưng bị che nhiều, đẩy lên', 'Bản đồ ở giây 50 đổi thành …'] },

  { id: 'k-vlog', loc: ['quan','coach'], nganh: 'Du lịch, đời thường, homestay, resort, xây kênh cá nhân', cmd: '/hieukenh-vlog', name: 'Vlog du lịch không cần nói', img: 'bia-vlog.jpg', vid: 'kieu-vlog.mp4',
    lenh: '/hieukenh-vlog ' + DUONG_DAN + ' địa điểm TÊN-NƠI-BẠN-ĐI',
    look: 'Chọn cảnh đẹp từ video quay dài, chữ trắng tinh tế, chữ nằm sau lưng người, chuyển cảnh theo nhịp nhạc.',
    fit: 'Có nhiều đoạn quay đi chơi, muốn một video 30 đến 45 giây', notFit: 'Muốn ngồi nói trước máy (dùng /hieukenh-quynh)',
    quayVideo: 'Quay dọc nhiều đoạn: đi bộ, xoay người, cười với máy, toàn cảnh. Mỗi đoạn giữ vài giây, máy chắc.',
    hoi: [['Đi đâu, muốn video dài bao lâu?', 'Nói tên nơi đó; không nói độ dài thì khoảng 45 giây.'], ['Bạn có bài nhạc muốn dùng không?', 'Có thì đưa file, không thì công cụ gợi ý vài bài cho bạn chọn.']],
    cho: 'Công cụ báo trước, khoảng 15 đến 20 phút', sua: ['Đổi cảnh ở giây 20', 'Đổi nhạc khác', 'Chữ ở cuối sửa thành …'] },

  { id: 'k-reviewfood', loc: ['quan'], nganh: 'Quán ăn, nhà hàng, quán cà phê, người review đồ ăn', cmd: '/hieukenh-reviewfood', name: 'Review đồ ăn, quán xá', img: 'bia-review-an.jpg', vid: 'kieu-review-an.mp4',
    lenh: '/hieukenh-reviewfood ' + DUONG_DAN + ' quán TÊN-QUÁN',
    look: 'Xếp lại cảnh cho đủ món, chữ hiệu ứng viết tay, nhãn địa điểm, giọng đọc khớp từng cảnh và nhạc nền.',
    fit: 'Có cảnh quay món ăn và không gian quán', notFit: 'Ngồi một chỗ kể chuyện (dùng /hieukenh-quynh)',
    quayVideo: 'Quay dọc: mặt tiền, không gian, từng món cận cảnh, gắp và ăn thử.',
    hoi: [['Tên quán, địa chỉ, giá?', 'Đưa đúng thông tin thật, không có giá thì bỏ.'], ['Giọng đọc và nhạc thế nào?', 'Chọn giọng bạn thích hoặc đưa file giọng đọc, file nhạc.']],
    cho: 'Công cụ báo trước thời gian chờ', sua: ['Tên món ở giây 12 sai, sửa thành …', 'Đổi giọng đọc', 'Nhạc nhỏ lại'] },

  { id: 'k-ghepvideo', loc: ['coach','so','sk','tc'], nganh: 'Phát triển bản thân, coach, chia sẻ quan điểm từ video của người khác', cmd: '/hieukenh-ghepvideo', name: 'Ghép video: mình mở đầu rồi nối video khác', img: 'bia-ghep-video.jpg',
    lenh: '/hieukenh-ghepvideo ' + DUONG_DAN + ' DÁN-VIDEO-CẦN-GHÉP',
    look: 'Bạn nói vài giây mở đầu, video được ghép nằm phía trên, bạn đứng phía trước, có hào quang cam và tiêu đề vàng.',
    fit: 'Muốn bình luận, tiếp lời một video hay', notFit: 'Chỉ dùng cảnh của mình (dùng /hieukenh-quynh)',
    quayVideo: 'Quay dọc đoạn mở đầu và đoạn kết của bạn, đầu và vai rõ.',
    hoi: [['Chữ ký kênh và tiêu đề là gì?', 'Đưa chữ ký của bạn; tiêu đề không có thì công cụ tự nghĩ.']],
    cho: 'Công cụ báo trước, khoảng 10 đến 20 phút', sua: ['Đổi tiêu đề thành …', 'Giảm hào quang', 'Đổi đoạn kết'],
    luuY: 'Video của người khác nên ghi nguồn khi đăng.' },

  { id: 'k-videongan', loc: ['coach','sk','tc','so'], nganh: 'Mọi ngành có người nói, video dưới 1 phút', cmd: '/hieukenh-videongan', name: 'Video ngắn cắt thật sát',
    look: 'Bỏ câu lặp, khoảng lặng, tiếng hít thở và chép miệng; có tiêu đề và chữ ý chính, không chèn minh họa.',
    fit: 'Video người nói xong dưới 1 phút', notFit: 'Video dài hơn 1 phút (dùng /hieukenh-quynh)',
    quayVideo: 'Quay dọc, mặt rõ, nói liền mạch. Vấp thì nói lại luôn câu đó.',
    hoi: [['Muốn tiêu đề hay gu nào?', 'Nói bằng lời, hoặc để công cụ tự đề xuất.']],
    cho: CHO_NGAN, sua: ['Chỗ giây 10 cắt cụt chữ, nới ra', 'Đổi tiêu đề thành …'] }
];

const lenhCua = k => k.lenh || (k.cmd + ' ' + DUONG_DAN);

// Thẻ ở mục "Video mẫu"
const theCua = k => ({ lesson: k.id, loc: k.loc.map(x => NHOM[x]), nganh: k.nganh, name: k.name, cmd: k.cmd, img: k.img, vid: k.vid, look: k.look, fit: k.fit, notFit: k.notFit });

// Bài làm từng bước của một kiểu
function baiCua(k) {
  const khongQuay = k.id === 'k-thechu';
  const steps = [
    (khongQuay ? 'Chuẩn bị nội dung: ' : 'Quay video: ') + k.quayVideo,
    khongQuay
      ? 'Mở thư mục công cụ trong Claude: thẻ Code, bấm dấu + cạnh tên thư mục công cụ.'
      : 'Chép video sang máy tính, rồi lấy đường dẫn: Mac giữ Option rồi chuột phải chọn "Copy as Pathname", Windows chuột phải chọn "Copy as path".',
    'Bấm Sao chép ở khung câu lệnh, dán vào Claude, ' + (khongQuay ? 'đổi chủ đề thành của bạn rồi Enter.' : 'thay phần chữ IN HOA bằng của bạn rồi Enter.')
  ].concat(k.hoi.map(h => 'Claude hỏi "' + h[0] + '": ' + h[1]))
    .concat([
      'Chờ công cụ dựng: ' + k.cho.charAt(0).toLowerCase() + k.cho.slice(1) + '. Máy yếu thì đóng Chrome và ứng dụng nặng.',
      'Xem lại hết video: chữ đúng chính tả, không che mặt, không cắt lẹm lời.',
      'Sửa bằng lời, ví dụ: ' + k.sua.map(s => '"' + s + '"').join(', ') + '. Ưng rồi thì nói "keep it".'
    ]);
  return {
    id: k.id, title: k.name, min: 10, video: '', demo: k.vid, poster: k.img, nganh: k.nganh, cmd: k.cmd,
    goal: 'Dựng được một video kiểu "' + k.name + '" bằng lệnh ' + k.cmd + '.',
    why: k.look + ' Hợp với: ' + k.fit + '. Không hợp: ' + k.notFit + '.',
    copy: { label: 'Câu lệnh dán vào Claude', text: lenhCua(k) },
    steps,
    check: ['Đã dựng được video bằng ' + k.cmd, 'Đã xem lại từ đầu đến cuối', 'Đã sửa bằng lời ít nhất một chỗ hoặc nói "keep it"'],
    note: k.luuY
  };
}

// Kịch bản để Quỳnh quay video hướng dẫn: mỗi bài = 1 video, mỗi bước = 1 cảnh. Chỉ trả cho số chủ khoá.
function kichBan(l) {
  const dong = ['VIDEO: ' + l.title, '', 'MỞ ĐẦU (nói trước máy): "Trong video này mình chỉ bạn từng bước: ' + l.title.toLowerCase() + '."'];
  if (l.demo || l.types) dong.push('', 'CHIẾU VIDEO MẪU, nói: "Làm xong bạn sẽ được video như thế này."');
  if (l.nganh) dong.push('', 'NÓI: "Kiểu này hợp với ngành: ' + l.nganh + '."');
  if (l.cmd) dong.push('', 'CHỮ TO TRÊN MÀN HÌNH: ' + l.cmd);
  l.steps.forEach((s, i) => dong.push('', 'CẢNH ' + (i + 1) + ' (quay màn hình đúng thao tác, vừa làm vừa nói):', s));
  if (l.note) dong.push('', 'NHẮC THÊM: ' + l.note);
  dong.push('', 'KẾT: "Bạn làm thử một video rồi gửi vào nhóm Zalo để mình xem nhé."');
  return dong.join('\n');
}

module.exports = { KIEU, NHOM, theCua, baiCua, kichBan };
