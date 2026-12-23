/* Hiểu Mệnh — Sao hạn Cửu Diệu và Thái Tuế chi tiết từ Gemini Deep Research (12/2026). Tháng kỵ, ngày cúng, giờ cúng theo bài thơ cổ Cửu Diệu và các trang lịch tiếng Việt; chỗ các nguồn mâu thuẫn đã ghi trong LUU_Y_SAO_HAN. Đây là quan niệm dân gian, không phải khoa học. */
(function () {
  var H = window.HM, D = {
    'La Hầu': { loai: 'Hung tinh, nam đặc biệt kỵ', viec: 'Dễ vướng khẩu thiệt, thị phi, giấy tờ kiện tụng. Hay gặp chuyện tai, mắt, máu huyết, đầu mặt. Tâm lý dễ buồn phiền.', thang: 'Kỵ tháng 1 và tháng 7 âm lịch.', cung: 'Mùng 8 hằng tháng, 21h–23h', lam: 'Đọc kỹ điều khoản trước khi ký hợp đồng, kiểm tra giấy tờ pháp lý, khám mắt và sức khỏe định kỳ, giữ lời nói chừng mực.' },
    'Thổ Tú': { loai: 'Trung tinh (có nguồn xếp xấu)', viec: 'Công việc trắc trở, tiểu nhân quấy phá, đi xa bất lợi, chăn nuôi khó. Gia đạo dễ bất hòa.', thang: 'Kỵ tháng 4 và tháng 8 âm lịch.', cung: 'Ngày 19 hằng tháng, 15h–17h hoặc 21h', lam: 'Không đứng ra bảo lãnh, kiểm tra kỹ người hợp tác, chậm lại với chuyến đi xa không cần thiết.' },
    'Thủy Diệu': { loai: 'Trung tinh (tốt cho nam, nữ cần lưu ý)', viec: 'Tài lộc, hỉ sự, đi làm ăn xa thuận lợi. Nhưng dễ thị phi, cãi vã (nhất là nữ) và cần phòng tai nạn sông nước.', thang: 'Kỵ tháng 4 và tháng 8 âm lịch.', cung: 'Ngày 21 hằng tháng, 21h–23h', lam: 'Hạn chế đi sông, biển, đò khi thời tiết xấu. Cân nhắc kỹ trước chuyến đi xa, tránh tranh cãi nóng nảy.' },
    'Thái Bạch': { loai: 'Hung tinh (xấu nhất trong 9 sao)', viec: 'Hao tài tốn của, trắc trở kinh doanh, rắc rối hợp đồng. Căng thẳng kéo dài, hay gặp bệnh hô hấp, nội tạng, xương khớp. Gia đình chịu áp lực tiền bạc.', thang: 'Bài thơ cổ chỉ nhắc tháng 5. Nhiều trang mới mở rộng thêm tháng 2 và 8.', cung: 'Ngày 15 (Rằm), 19h–21h', lam: 'Rà sổ chi tiêu từ đầu năm, giữ quỹ dự phòng và bảo hiểm, hoãn đầu tư rủi ro cao, không bảo lãnh vay mượn.' },
    'Thái Dương': { loai: 'Cát tinh, rất tốt cho nam', viec: 'Công danh sáng sủa, có quý nhân, tài lộc hưng vượng, đi xa gặp may. Nữ giới được nhiều nguồn nhắc giữ lời nói, phòng tai ách.', thang: 'Tốt tháng 6 và tháng 10 âm lịch. Một nguồn ghi nữ kỵ tháng 6 và 10 (ít nguồn).', cung: 'Ngày 27 hằng tháng, 11h–13h hoặc 21h–23h', lam: 'Tận dụng năm thuận để mở rộng quan hệ và học thêm, nhưng vẫn giữ kỷ luật tài chính.' },
    'Vân Hớn': { loai: 'Trung tinh (có nguồn xếp hung)', viec: 'Công việc trung bình, dễ bảo thủ và nóng nảy sinh khẩu thiệt, kiện tụng. Hay gặp bệnh vặt, mụn nhọt, cần phòng lửa. Nữ lưu ý thai sản. Gia đạo dễ xáo trộn.', thang: 'Kỵ tháng 2 và tháng 8 âm lịch (theo thơ cổ). Một trang ghi tháng 4 và 8, đó là chép nhầm.', cung: 'Ngày 29 hằng tháng, 9h–11h, 11h–13h hoặc 21h–23h', lam: 'Kiểm soát nóng nảy khi tranh luận, phòng cháy điện, lưu ý sức khỏe sinh sản với nữ, không để chuyện nhỏ thành kiện tụng.' },
    'Kế Đô': { loai: 'Hung tinh, nữ đặc biệt kỵ', viec: 'Buồn phiền, chán nản, hao tâm, ám muội, thị phi. Hao tài nhưng đi làm ăn xa lại có lộc. Tình cảm gia đạo lấn cấn.', thang: 'Kỵ tháng 3 và tháng 9 âm lịch.', cung: 'Ngày 18 hằng tháng, 13h–15h hoặc 21h–23h', lam: 'Ngủ đủ giấc, chơi một môn thể thao đều đặn, khám tổng quát mỗi năm, chia sẻ với bạn đời khi áp lực.' },
    'Thái Âm': { loai: 'Cát tinh, hợp nữ theo đa số nguồn mới', viec: 'Danh lợi, hỉ sự, tài lộc êm đềm, gia đạo vui vẻ. Một số nguồn cổ lại cảnh báo nữ hay đau ốm, khó sinh nở (mâu thuẫn).', thang: 'Tốt tháng 9. Kỵ tháng 11 theo thơ cổ, nhưng nhiều trang mới ghi tháng 10 (mâu thuẫn).', cung: 'Ngày 26 hằng tháng, 19h–21h hoặc 5h–7h', lam: 'Giữ nhịp ổn định, quan tâm sức khỏe phụ nữ trong nhà, không chủ quan chỉ vì là sao tốt.' },
    'Mộc Đức': { loai: 'Cát tinh, tốt cho cả nam và nữ', viec: 'An vui, hòa hợp, thuận lợi thi cử, cưới hỏi, sinh con, khai trương. Nam lưu ý sức khỏe mắt, nữ lưu ý máu huyết.', thang: 'Tốt tháng 10 và tháng Chạp (12). Tháng kỵ không thống nhất giữa các nguồn.', cung: 'Ngày 25 hằng tháng, 19h–21h hoặc 5h–7h', lam: 'Là năm thuận để bắt đầu việc dự định lâu, nhưng vẫn khám sức khỏe đầu năm.' }
  };
  Object.keys(D).forEach(function (k) { if (H.SAO_HAN[k]) H.SAO_HAN[k].ct = D[k]; });
  H.THAI_TUE_CT = {
    'Trực (trị)': 'Tuổi trùng địa chi của năm, chu kỳ 12 năm. Dân gian ví như "ngồi cùng ghế" với vị thần năm, hay có thay đổi về công việc, nơi ở, định hướng. Không mặc định là xấu.',
    'Xung': 'Tuổi đối diện chi của năm (Tý–Ngọ, Sửu–Mùi, Dần–Thân, Mão–Dậu, Thìn–Tuất, Tỵ–Hợi). Biến động mạnh, đối đầu trực tiếp, buộc phải điều chỉnh.',
    'Hình': 'Quan hệ tương hình hoặc tự hình giữa các chi. Dễ áp lực tâm lý, va chạm, rắc rối giấy tờ pháp lý.',
    'Hại': 'Quan hệ lục hại. Cản trở ngầm, hiểu lầm, thị phi trong giao tiếp và hợp tác.',
    'Phá': 'Quan hệ lục phá. Kế hoạch dễ xáo trộn, gián đoạn, hao hụt nhỏ.',
    'Hợp': 'Lục hợp hoặc tam hợp. Dễ chủ động và có người giúp trong năm.'
  };
  H.TUOI_PHAM_2027 = { 'Mùi': 'Trực', 'Sửu': 'Xung', 'Tuất': 'Hình, Phá', 'Tý': 'Hại' };
  H.DOI_THANH_VIEC = [
    ['Sao Thái Bạch (hao tài)', 'Kiểm soát dòng tiền, giữ quỹ dự phòng, tránh đầu tư cảm tính hoặc bảo lãnh vay mượn.'],
    ['Sao La Hầu (khẩu thiệt, kiện tụng, bệnh tai mắt)', 'Giữ giao tiếp chừng mực, đọc kỹ giấy tờ pháp lý, khám mắt và sức khỏe định kỳ.'],
    ['Sao Thủy Diệu (sông nước, thị phi)', 'Cẩn trọng khi đi sông biển và khi phát ngôn lúc nóng.'],
    ['Sao Kế Đô (buồn phiền, hao tâm)', 'Quản lý căng thẳng, ngủ đủ, chơi thể thao đều, khám tổng quát mỗi năm.'],
    ['Năm Trực hoặc Xung Thái Tuế', 'Giữ ổn định trước quyết định lớn, không vay nóng, ưu tiên sức khỏe và an toàn tài chính.'],
    ['Lo sao hạn cho trẻ dưới 10 tuổi mụ', 'Đừng gieo nỗi sợ cho trẻ. Bảng phổ thông bắt đầu từ 10 tuổi mụ. Hãy phòng tai nạn thật: đậy kín bể nước, chắn ban công và cầu thang, cất thuốc và pin cúc áo.']
  ];
  H.LUU_Y_SAO_HAN = [
    'Cách tính: tuổi mụ = năm xem − năm sinh âm lịch + 1, chia 9 lấy số dư (chia hết tính là 9). Bảng nam và nữ khác nhau. Ví dụ người sinh 1990 xem năm 2027: tuổi mụ 38, dư 2, nam gặp Thổ Tú, nữ gặp Vân Hớn.',
    'Đa số tập tục đổi sao từ Mùng 1 Tết. Một số trường phái lấy tiết Lập Xuân làm mốc. Năm 2027 Lập Xuân là 04/02 còn Mùng 1 Tết là 06/02, người sinh sát Tết nên đối chiếu kỹ lịch âm.',
    'Các nguồn mâu thuẫn nhau về phân nhóm tốt xấu: phổ biến nhất là 3 sao tốt, 3 trung tính, 3 xấu. Một bài trên Phật Giáo (2013) khắt khe hơn nhiều, chỉ coi Mộc Đức là tốt (ít nguồn).',
    'Tháng kỵ của Thái Âm mâu thuẫn giữa thơ cổ (tháng 11) và nhiều trang mới (tháng 10). Thái Bạch ở thơ cổ chỉ tháng 5, các trang mới thêm tháng 2 và 8. Một số trang chép sai thơ cổ về Vân Hớn và La Hầu.',
    'Giáo hội Phật giáo Việt Nam (công văn số 016) yêu cầu các chùa chỉ làm lễ cầu an lành mạnh, không dâng sao giải hạn mang tính mê tín hay thu tiền. Vật phẩm "trấn hạn" đắt tiền chưa có cơ sở chứng minh, đừng chi quá khả năng vì lo sợ.',
    'Thái Tuế gắn với chu kỳ khoảng 12 năm của sao Mộc, là vị thần cai quản vận khí của năm, không phải hung thần. Phạm Thái Tuế không phải bản án: với người đang trì trệ, biến động đôi khi mở ra cơ hội đổi mới.',
    'Quan niệm một số nguồn (ít nguồn) như nữ gặp Kế Đô hay Thái Bạch mà mang thai thì biến hung thành cát, mâu thuẫn với nguồn khuyên kiêng sinh con. Hãy xem là tham khảo.'
  ];
})();
