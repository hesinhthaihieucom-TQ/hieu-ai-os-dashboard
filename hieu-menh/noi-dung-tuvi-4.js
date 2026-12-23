/* Hiểu Mệnh — Cung phi Bát trạch chi tiết từ Gemini Deep Research (12/2026): ý nghĩa 8 hướng, ứng dụng theo từng không gian, vợ chồng khác nhóm, các chỗ còn tranh cãi. Bát trạch chỉ là một trường phái xem hướng, không phải số phận. */
(function () {
  var H = window.HM, V = {
    'Khảm': { vd: 'Ví dụ: người sinh 1990 là nam, cung Khảm. Ban công hướng Nam (Diên niên) rất dễ chịu. Ở văn phòng, xoay bàn nhìn về Đông Nam (Sinh khí) hoặc Đông (Thiên y). Đặt kho, nhà vệ sinh ở phía Tây Nam hoặc Đông Bắc.', ban: 'Đông Nam hoặc Đông', khu: 'Tây Nam, Đông Bắc' },
    'Ly': { vd: 'Ví dụ: nam sinh 2000, cung Ly. Nhà phố cửa chính hướng Đông (Sinh khí) đón nắng sớm. Giường chân hướng Nam (Phục vị) hoặc Bắc (Diên niên). Tránh ngồi cả ngày quay mặt vào tường Tây Bắc.', ban: 'Đông hoặc Đông Nam', khu: 'Tây Bắc, Tây' },
    'Chấn': { vd: 'Ví dụ: nam sinh 1988, cung Chấn. Căn hộ cửa hướng Tây khó đổi thì không cần đập sửa: kê bàn nhìn về Nam (Sinh khí) hoặc Đông Nam (Diên niên), bếp tọa ở phía xấu nhưng mặt bếp quay về Bắc hoặc Đông.', ban: 'Nam hoặc Đông Nam', khu: 'Tây, Tây Bắc' },
    'Tốn': { vd: 'Ví dụ: bé trai sinh 2014, cung Tốn. Phòng riêng của bé: bàn học cho bé ngồi nhìn về Bắc (Sinh khí) hoặc Đông Nam (Phục vị), đèn học đủ sáng, tránh quay mặt vào góc Đông Bắc và đừng để lưng ngồi quay ra cửa phòng.', ban: 'Bắc hoặc Đông Nam', khu: 'Đông Bắc, Tây Nam' },
    'Càn': { vd: 'Ví dụ: nữ sinh 2009, cung Càn. Phòng trọ hay studio: đặt bàn nhìn về Tây (Sinh khí, nhớ rèm chống nắng chiều) hoặc Đông Bắc (Thiên y). Kệ giày và nhà tắm ở góc Đông hoặc Nam là hợp lý.', ban: 'Tây hoặc Đông Bắc', khu: 'Nam, Đông' },
    'Đoài': { vd: 'Ví dụ: nam sinh 2002, cung Đoài. Phòng khách rộng: sofa tựa lưng vững, nhìn về Tây Bắc (Sinh khí) hoặc Đông Bắc (Diên niên). Phòng ngủ chọn phía Tây Nam (Thiên y) để nghỉ sâu.', ban: 'Tây Bắc hoặc Đông Bắc', khu: 'Đông, Nam' },
    'Cấn': { vd: 'Ví dụ: nữ sinh 1990, cung Cấn (số 5 của nữ quy về 8). Phòng làm việc tại nhà: quay ghế nhìn về Tây Nam (Sinh khí) hoặc Tây (Diên niên), khu giặt phơi và tủ kho đặt ở góc Đông Nam hoặc Bắc.', ban: 'Tây Nam hoặc Tây', khu: 'Đông Nam, Bắc' },
    'Khôn': { vd: 'Ví dụ: nam sinh 1995, cung Khôn (số 5 của nam quy về 2). Khi chọn nhà, hướng Đông Bắc (Sinh khí) hoặc Tây Bắc (Diên niên) rất thuận. Hướng Tây tốt về Bát trạch nhưng nắng chiều gắt ở Việt Nam, cần hiên sâu, lam chắn nắng hoặc kính cách nhiệt.', ban: 'Đông Bắc hoặc Tây Bắc', khu: 'Bắc, Đông Nam' }
  };
  Object.keys(V).forEach(function (k) { if (H.CUNG_PHI[k]) H.CUNG_PHI[k].vd = V[k].vd; if (H.CUNG_PHI[k]) { H.CUNG_PHI[k].banLamViec = V[k].ban; H.CUNG_PHI[k].khuPhu = V[k].khu; } });
  H.HUONG_Y = [
    ['Sinh khí', 'good', 'Năng lượng chủ động, tài lộc, thăng tiến. Hợp cửa chính, bàn làm việc, phòng khách.'],
    ['Thiên y', 'good', 'Phục hồi, sức khỏe, tinh thần thư thái. Hợp bếp, phòng người lớn tuổi hoặc người hay mệt.'],
    ['Diên niên', 'good', 'Gắn kết, hòa thuận, bền bỉ. Hợp phòng ngủ vợ chồng, phòng ăn gia đình.'],
    ['Phục vị', 'good', 'Ổn định, tĩnh tâm, dễ tập trung. Hợp góc học, phòng ngủ cá nhân, bàn đọc sách.'],
    ['Họa hại', 'bad', 'Hay vướng trở ngại vặt, dễ mất kiên nhẫn. Nên dành cho kho, lối đi phụ, khu giặt phơi.'],
    ['Lục sát', 'bad', 'Dễ xao nhãng, trắc trở giao tiếp. Hợp bố trí nhà vệ sinh, phòng kỹ thuật, tủ đồ.'],
    ['Ngũ quỷ', 'bad', 'Dễ nóng nảy, giấc ngủ xáo trộn. Tránh làm góc ngủ chính, có thể đặt kho, vệ sinh hoặc tọa bếp.'],
    ['Tuyệt mệnh', 'bad', 'Tên nghe nặng nhưng chỉ là nhãn tượng trưng cho hao tổn năng lượng. Nên ưu tiên làm khu phụ, kho, vệ sinh thay vì lo sợ.']
  ];
  H.UNG_DUNG_NHA = [
    ['🖥️ Bàn làm việc (dễ làm nhất)', 'Chỉ cần xoay bàn và ghế. Ngồi nhìn về hướng tốt của bạn: Sinh khí cho công việc sáng tạo, Phục vị cho sự tập trung. Lưng có tường hoặc kệ vững, nhìn thấy cửa phòng nhưng không ngồi chắn lối đi, tránh nắng lóa màn hình.'],
    ['🛏️ Giường ngủ', '"Nhất vị, nhị hướng": chỗ kê an toàn thoải mái quan trọng hơn hướng la bàn. Đầu giường tựa tường kín, không kê dưới dầm ngang, chân giường không chiếu thẳng ra cửa, không để gương lớn soi vào giường, tránh gió điều hòa thổi thẳng mặt. Xong mới tính hướng Thiên y, Diên niên hoặc Phục vị.'],
    ['🍳 Bếp nấu', '"Tọa hung hướng cát": bếp đặt ở góc kém thuận lợi, mặt bếp quay về hướng tốt. Quan trọng hơn la bàn là an toàn: cách bồn rửa và tủ lạnh khoảng 60 cm, không dưới dầm ngang, không đối thẳng cửa nhà vệ sinh, có máy hút mùi.'],
    ['🚪 Cửa chính', 'Lý tưởng là ở hướng tốt của gia chủ, nhưng hãy nhìn thực tế trước: cửa sáng sủa, không ẩm tối, không bị góc nhọn hay đường đâm thẳng vào. Ở chung cư, nếu cửa không hợp thì làm sảnh đệm gọn sáng, đừng treo gương bát quái chiếu sang cửa hàng xóm.'],
    ['🧒 Phòng con', 'Chọn phòng theo sự yên tĩnh, an toàn, đủ sáng, bàn học không ngược sáng và không đối mặt nhà vệ sinh. Sau đó mới xoay bàn theo cung phi của bé, ưu tiên Phục vị hoặc Sinh khí. Quả cầu pha lê hay tháp Văn Xương chỉ nên xem là đồ trang trí (ít nguồn).']
  ];
  H.VO_CHONG_KHAC_NHOM = [
    ['Cửa chính', 'Theo trụ cột kinh tế hoặc người đứng tên chính, không nhất thiết là chồng. Cả nhà chỉ có một cửa nên cần một trục rõ ràng.'],
    ['Bàn làm việc, ghế ngồi', 'Mỗi người xoay theo hướng tốt của riêng mình. Công bằng và hiệu quả nhất: mỗi người hưởng đủ 4 hướng tốt ở nơi mình ngồi nhiều giờ nhất.'],
    ['Bếp', 'Chọn theo gia chủ chính, hoặc tọa hướng xấu của người này, mặt bếp quay về hướng tốt của người kia. Công năng, hút mùi và an toàn đặt trên hết.'],
    ['Giường chung', 'Chọn hướng tốt cho người sức khỏe yếu hơn hoặc khó ngủ hơn. Giấc ngủ thoải mái là ưu tiên hàng đầu, đừng để một người hưởng hết mọi thứ tốt trong nhà.'],
    ['Màu sắc, ánh sáng', 'Nội thất trung tính, ánh sáng ấm, cây xanh hợp mắt cả hai. Hòa khí trong nhà mới là phong thủy tốt nhất.']
  ];
  H.CUNG_PHI_TRANH_CAI = [
    'Mốc đổi năm sinh: đa số nguồn chuyên sâu dùng tiết Lập Xuân (khoảng 4–5/2 dương lịch), một số trang phổ thông dùng Tết Nguyên đán. Sinh từ giữa tháng 1 đến đầu tháng 2 thì nên kiểm tra cả hai mốc.',
    'Hướng căn hộ chung cư: đa số chuyên gia hiện đại tính theo hướng ban công (nắng gió), trường phái cổ điển tính theo cửa chính. Nên xét cả hai, tránh Tây nắng gắt không che chắn.',
    'Hướng bếp: phổ biến nhất ở Việt Nam là hướng lưng người đứng nấu, một số trang tính theo mặt người nấu. Chọn một quy ước và đừng xoay bếp làm mất an toàn.',
    'Hướng giường: trang Việt thường tính theo hướng chân giường, nhiều trang tiếng Anh tính theo hướng đỉnh đầu. Hai cách đối nhau 180 độ, hãy thống nhất một quy ước trước khi đo.',
    'Hóa giải bằng vật phẩm hay màu sắc: nhiều trang thương mại khuyên, nhưng các nguồn thận trọng nói vật phẩm không thay được công năng, ánh sáng, thông gió. Gương bát quái không được mọi phái đồng thuận và dễ gây xích mích hàng xóm.',
    'Bát trạch chỉ xét tương quan tĩnh giữa năm sinh và hướng, không phải toàn bộ phong thủy. Hãy ưu tiên nắng gió, an toàn và giấc ngủ tốt trước, rồi mới tới la bàn.'
  ];
})();
